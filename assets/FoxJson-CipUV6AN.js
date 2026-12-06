var e=`import KnotLab.FoxCheck
import Lean.Data.Json

/-! # Bounded JSON adapter for Fox certificates

The adapter binds the exact request key to all stored geometric coordinates,
directions, crossing choices and directed Diagram. It compares data, rather than
proving that floating-point coordinates realize that Diagram; the HTTP adapter
also reruns the geometric extraction. Only \`FoxCheck.check_sound\` supplies the
algebraic theorem named by an accepted receipt.
-/
namespace KnotLab.FoxJson
open Lean FoxAlgebra

private def sizedObject (j : Json) (size : Nat) : Except String Unit := do
  unless (← j.getObj?).size == size do throw "unexpected Fox object fields"

private def list (j : Json) (limit : Nat) (f : Json → Except String α) : Except String (List α) := do
  let values ← j.getArr?
  unless values.size ≤ limit do throw "Fox array exceeds bounded checker budget"
  values.toList.mapM f

private def nat (j : Json) (limit : Nat := 640) : Except String Nat := do
  let x ← j.getNat?
  unless x ≤ limit do throw "Fox index exceeds bounded checker budget"
  pure x

private def integer (j : Json) : Except String Int := do
  let x ← j.getInt?
  unless x.natAbs ≤ 64 do throw "Fox exponent exceeds bounded checker budget"
  pure x

private def optionalNat (j : Json) : Except String (Option Nat) :=
  if j == Json.null then pure none else some <$> nat j

private def poly (j : Json) : Except String Poly := do
  let terms ← list j 128 fun term => do
    let xs ← term.getArr?
    unless xs.size == 2 do throw "a Laurent term needs exponent and coefficient"
    let e ← integer xs[0]!
    let raw ← xs[1]!.getStr?
    unless raw.length ≤ 200 do throw "Laurent coefficient exceeds bounded checker budget"
    let some c := raw.toInt? | throw "Laurent coefficient is not an integer"
    unless toString c == raw && c != 0 do throw "Laurent coefficients must be canonical nonzero decimal strings"
    pure (e,c)
  unless decide (terms.Pairwise fun a b => a.1 < b.1) do
    throw "Laurent terms must have strictly increasing exponents"
  pure terms

private def matrix (j : Json) : Except String (List (List Poly)) :=
  list j 6 fun row => list row 6 poly

private def crossing (j : Json) : Except String FoxDiagram.Crossing := do
  sizedObject j 2
  pure ⟨← nat (← j.getObjVal? "over") 1,
    ← list (← j.getObjVal? "incoming") 4 Json.getBool?⟩

private def arc (j : Json) : Except String (Nat × Nat) := do
  sizedObject j 2
  pure (← nat (← j.getObjVal? "from") 23, ← nat (← j.getObjVal? "to") 23)

private def diagram (j : Json) : Except String FoxDiagram.Diagram := do
  sizedObject j 3
  pure ⟨← list (← j.getObjVal? "crossings") 6 crossing,
    ← list (← j.getObjVal? "arcs") 12 arc, ← nat (← j.getObjVal? "isolatedCircles") 1⟩

private def letter (j : Json) : Except String (FoxDerivative.Letter Nat) := do
  sizedObject j 2
  let g ← nat (← j.getObjVal? "generator") 5
  let e ← (← j.getObjVal? "exponent").getInt?
  unless e == 1 || e == -1 do throw "a free letter has exponent +1 or -1"
  pure (g,e == 1)

private def generator (j : Json) : Except String FoxDiagram.Generator := do
  sizedObject j 6
  pure ⟨← nat (← j.getObjVal? "index") 5, ← (← j.getObjVal? "id").getStr?,
    ← list (← j.getObjVal? "arcIndices") 12 (fun x => nat x 11),
    ← list (← j.getObjVal? "ports") 24 (fun x => nat x 23),
    ← optionalNat (← j.getObjVal? "startCrossing"), ← optionalNat (← j.getObjVal? "endCrossing")⟩

private def relation (j : Json) : Except String FoxDiagram.Relation := do
  sizedObject j 6
  pure ⟨← nat (← j.getObjVal? "crossing") 5,
    ← nat (← j.getObjVal? "over") 5, ← nat (← j.getObjVal? "underIn") 5,
    ← nat (← j.getObjVal? "underOut") 5, ← integer (← j.getObjVal? "exponent"),
    ← list (← j.getObjVal? "word") 4 letter⟩

private def presentation (j : Json) : Except String FoxDiagram.Presentation := do
  sizedObject j 4
  pure ⟨← list (← j.getObjVal? "generators") 6 generator,
    ← list (← j.getObjVal? "relations") 6 relation,
    ← list (← j.getObjVal? "generatorOfArc") 12 (fun x => nat x 5),
    ← list (← j.getObjVal? "generatorOfPort") 24 (fun x => nat x 5)⟩

private def step (j : Json) : Except String FoxCheck.Step := do
  sizedObject j 6
  pure ⟨← nat (← j.getObjVal? "position") 3, ← nat (← j.getObjVal? "generator") 5,
    ← integer (← j.getObjVal? "letterExponent"), ← integer (← j.getObjVal? "prefixExponent"),
    ← integer (← j.getObjVal? "nextPrefixExponent"), ← poly (← j.getObjVal? "contribution")⟩

private def rowTrace (j : Json) : Except String FoxCheck.RowTrace := do
  sizedObject j 3
  pure ⟨← list (← j.getObjVal? "derivatives") 6 poly,
    ← list (← j.getObjVal? "steps") 4 step, ← integer (← j.getObjVal? "exponentSum")⟩

private def claim (j : Json) : Except String FoxCheck.Claim := do
  sizedObject j 14
  unless (← (← j.getObjVal? "kind").getStr?) == "fox.alexander" do throw "unsupported Fox kind"
  let fox ← j.getObjVal? "fox"
  sizedObject fox 2
  let unit ← j.getObjVal? "unit"
  sizedObject unit 2
  pure ⟨← nat (← j.getObjVal? "version") 1,
    ← diagram (← j.getObjVal? "diagram"), ← presentation (← j.getObjVal? "presentation"),
    ← list (← fox.getObjVal? "derivatives") 6 rowTrace,
    ← list (← fox.getObjVal? "rowSums") 6 poly,
    ← matrix (← j.getObjVal? "matrix"),
    ← optionalNat (← j.getObjVal? "deletedRow"), ← nat (← j.getObjVal? "deletedColumn") 5,
    ← matrix (← j.getObjVal? "minor"), ← poly (← j.getObjVal? "raw"),
    ← integer (← unit.getObjVal? "shift"), ← integer (← unit.getObjVal? "sign"),
    ← poly (← j.getObjVal? "normalized")⟩

private def binding (j : Json) (d : FoxDiagram.Diagram) : Except String String := do
  let key ← (← j.getObjVal? "inputKey").getStr?
  unless key.utf8ByteSize ≤ 131072 do throw "Fox input key too large"
  let parts ← (← Json.parse key).getArr?
  unless parts.size == 5 do throw "invalid complete drawing input key"
  let drawing ← j.getObjVal? "drawing"
  sizedObject drawing 5
  unless (← (← drawing.getObjVal? "format").getStr?) == "knotlab-drawing" &&
    (← (← drawing.getObjVal? "version").getNat?) == 1 do throw "unsupported drawing format"
  unless (← (← drawing.getObjVal? "name").getStr?).length ≤ 160 do throw "drawing name too long"
  let components ← list (← drawing.getObjVal? "components") 1 fun c => do
    sizedObject c 3
    let id ← (← c.getObjVal? "id").getStr?
    let closed ← (← c.getObjVal? "closed").getBool?
    unless closed do throw "Fox drawing component is not closed"
    let points ← list (← c.getObjVal? "points") 640 fun p => do
      sizedObject p 3
      let id ← (← p.getObjVal? "id").getStr?
      let x ← p.getObjVal? "x"
      let y ← p.getObjVal? "y"
      let _ ← x.getNum?
      let _ ← y.getNum?
      pure (Json.arr #[toJson id,x,y])
    unless points.length ≥ 3 do throw "closed drawing requires at least three control points"
    pure (Json.arr #[toJson id,toJson closed,Json.arr points.toArray])
  unless components.length == 1 && parts[0]! == Json.arr components.toArray do
    throw "input key does not bind drawing coordinates and direction"
  let choices ← drawing.getObjVal? "choices"
  let choiceObject ← choices.getObj?
  let pairs ← parts[1]!.getArr?
  unless pairs.size == choiceObject.size && pairs.size == d.crossings.length do
    throw "input key does not bind all crossing choices"
  let keys ← pairs.toList.mapM fun pair => do
    let xs ← pair.getArr?
    unless xs.size == 2 do throw "invalid crossing choice key"
    let k ← xs[0]!.getStr?
    let v ← xs[1]!.getStr?
    unless (← choices.getObjVal? k) == toJson v do throw "crossing choice differs from input key"
    pure k
  unless decide keys.Nodup do throw "duplicated crossing choice in input key"
  let cs := d.crossings.map fun c => Json.arr #[toJson c.over, toJson c.incoming]
  let arcs := d.arcs.map fun (a,b) => Json.arr #[toJson a,toJson b]
  unless parts[2]! == Json.arr cs.toArray && parts[3]! == Json.arr arcs.toArray &&
    parts[4]! == toJson d.isolatedCircles do throw "input key does not bind complete oriented Diagram"
  pure key

/-- The real CLI returns this only after binding and exact Lean recomputation. -/
def verify (j : Json) : Except String Json := do
  let c ← claim j
  let key ← binding j c.diagram
  unless FoxCheck.check c do throw "Lean rejected the directed diagram, Fox trace, matrix, minor or normalization"
  pure (Json.mkObj [("accepted",toJson true),("theorem",toJson "KnotLab.FoxCheck.check_sound"),
    ("inputKey",toJson key),("dimension",toJson (FoxCheck.dimension c))])

end KnotLab.FoxJson
`;export{e as default};