import KnotLab.Certificates
import KnotLab.SmoothingCheck
import KnotLab.FoxJson
import KnotLab.R3Check
import Lean.Data.Json

/-! # Bounded JSON runner for annular RII, bracket states and Fox certificates -/

open Lean KnotLab

private def sizedObject (j : Json) (size : Nat) : Except String Unit := do
  unless (← j.getObj?).size == size do throw "unexpected object fields"

private def parseBraid (j : Json) : Except String Braid.Diagram := do
  sizedObject j 2
  pure ⟨← (← j.getObjVal? "strands").getNat?, ← (← (← j.getObjVal? "word").getArr?).toList.mapM Json.getInt?⟩

private def parseBoundary (j : Json) : Except String Certificate.Boundary := do
  sizedObject j 3
  pure ⟨← (← j.getObjVal? "inner").getNat?, ← (← j.getObjVal? "outer").getNat?,
    ← (← j.getObjVal? "orientation").getStr?⟩

private def parseMove (j : Json) : Except String Certificate.Move := do
  sizedObject j 4
  pure ⟨← (← j.getObjVal? "kind").getStr?, ← (← j.getObjVal? "offset").getNat?,
    ← (← j.getObjVal? "generator").getInt?, ← parseBoundary (← j.getObjVal? "boundary")⟩

private def parseCertificate (j : Json) : Except String Certificate.Certificate := do
  sizedObject j 4
  pure ⟨← (← j.getObjVal? "version").getNat?, ← parseBraid (← j.getObjVal? "before"),
    ← parseBraid (← j.getObjVal? "after"), ← parseMove (← j.getObjVal? "move")⟩

private def parseCrossing (j : Json) : Except String SmoothingCheck.Crossing := do
  sizedObject j 2
  pure ⟨← (← j.getObjVal? "over").getNat?,
    ← (← (← j.getObjVal? "incoming").getArr?).toList.mapM Json.getBool?⟩

private def parseArc (j : Json) : Except String (Nat × Nat) := do
  sizedObject j 2
  pure (← (← j.getObjVal? "from").getNat?, ← (← j.getObjVal? "to").getNat?)

private def parsePortDiagram (j : Json) : Except String SmoothingCheck.Diagram := do
  sizedObject j 3
  pure ⟨← (← (← j.getObjVal? "crossings").getArr?).toList.mapM parseCrossing,
    ← (← (← j.getObjVal? "arcs").getArr?).toList.mapM parseArc,
    ← (← j.getObjVal? "isolatedCircles").getNat?⟩

private def parseChoice (j : Json) : Except String PortDiagram.Smoothing := do
  match ← j.getStr? with
  | "A" => pure .a
  | "B" => pure .b
  | _ => throw "each smoothing choice must be A or B"

private def parseTerm (j : Json) : Except String SmoothingWeight.Term := do
  let values ← j.getArr?
  unless values.size == 2 do throw "each term needs an exponent and a coefficient"
  let exponent ← values[0]!.getInt?
  let text ← values[1]!.getStr?
  let some coefficient := text.toInt? | throw "the coefficient must be a decimal integer string"
  unless toString coefficient == text do throw "the coefficient must use canonical decimal notation"
  pure (exponent, coefficient)

private def parseSmoothing (j : Json) : Except String SmoothingCheck.Claim := do
  sizedObject j 7
  pure ⟨← (← j.getObjVal? "version").getNat?, ← parseBraid (← j.getObjVal? "braid"),
    ← parsePortDiagram (← j.getObjVal? "diagram"),
    ← (← (← j.getObjVal? "choices").getArr?).toList.mapM parseChoice,
    ← (← j.getObjVal? "circles").getNat?,
    ← (← (← j.getObjVal? "contribution").getArr?).toList.mapM parseTerm⟩

private def parseR3Move (j : Json) : Except String R3Check.Move := do
  sizedObject j 6
  pure ⟨← (← j.getObjVal? "offset").getNat?, ← (← j.getObjVal? "heightType").getNat?,
    ← (← j.getObjVal? "reverse").getBool?,
    ← (← (← j.getObjVal? "heights").getArr?).toList.mapM Json.getNat?,
    ← (← (← j.getObjVal? "strandIds").getArr?).toList.mapM Json.getNat?,
    ← (← j.getObjVal? "orientation").getStr?⟩

private def parseR3 (j : Json) : Except String R3Check.Claim := do
  sizedObject j 9
  let intent ← (← j.getObjVal? "intent").getStr?
  unless intent.utf8ByteSize > 0 && intent.utf8ByteSize ≤ 128 do throw "invalid RIII input intent"
  pure ⟨← (← j.getObjVal? "version").getNat?, ← parseBraid (← j.getObjVal? "before"),
    ← parseBraid (← j.getObjVal? "after"), ← parseR3Move (← j.getObjVal? "move"),
    ← parseSmoothing (← j.getObjVal? "beforeState"), ← parseSmoothing (← j.getObjVal? "afterState")⟩

private def verify (j : Json) : Except String Json := do
  if (j.getObjVal? "kind" >>= Json.getStr?).toOption == some "fox.alexander" then
    FoxJson.verify j
  else if (j.getObjVal? "kind" >>= Json.getStr?).toOption == some "braid.r3" then
    let inputKey ← (← j.getObjVal? "inputKey").getStr?
    unless inputKey.utf8ByteSize > 0 && inputKey.utf8ByteSize ≤ 8192 do
      throw "invalid RIII input identity"
    let claim ← parseR3 j
    if R3Check.check claim then
      pure (Json.mkObj [("accepted", toJson true), ("theorem", toJson "KnotLab.R3Check.check_sound"),
        ("inputKey", toJson inputKey), ("strands", toJson claim.before.strands),
        ("heightType", toJson claim.move.heightType)])
    else throw "the Lean checker rejected the RIII window, exterior, heights or state ledger"
  else if (j.getObjVal? "kind" >>= Json.getStr?).toOption == some "bracket.state" then
    let claim ← parseSmoothing j
    if SmoothingCheck.check claim then
      pure (Json.mkObj [("accepted", toJson true), ("theorem", toJson "KnotLab.SmoothingCheck.check_sound"),
        ("circles", toJson claim.circles)])
    else throw "the Lean checker rejected the diagram or smoothing state"
  else
    let certificate ← parseCertificate j
    if Certificate.check certificate then
      pure (Json.mkObj [("accepted", toJson true), ("theorem", toJson "KnotLab.Certificate.check_sound"),
        ("strands", toJson certificate.before.strands)])
    else throw "the Lean checker rejected the braid rewrite"

private def readLimited (input : IO.FS.Stream) : IO (Except String String) := do
  let mut buffer := ByteArray.empty
  repeat
    let chunk ← input.read 1024
    if chunk.size == 0 then break
    if buffer.size + chunk.size > 262144 then return .error "request too large"
    buffer := buffer ++ chunk
  return match String.fromUTF8? buffer with
  | some text => .ok text
  | none => .error "invalid UTF-8"

/-- Decode only data from stdin and report the decision of the compiled Lean checker. -/
def main : IO Unit := do
  let raw ← readLimited (← IO.getStdin)
  let decision := raw >>= fun text => do
    let j ← Json.parse text
    if text.utf8ByteSize > 16384 &&
      (j.getObjVal? "kind" >>= Json.getStr?).toOption != some "fox.alexander" then
      throw "request too large"
    verify j
  let output := match decision with
    | .ok result => result
    | .error reason => Json.mkObj [("accepted", toJson false), ("reason", toJson reason)]
  IO.println output.compress
