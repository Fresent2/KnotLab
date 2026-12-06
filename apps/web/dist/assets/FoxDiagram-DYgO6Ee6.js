var e=`import KnotLab.FoxAlgebra
import KnotLab.FoxCoverage

/-! # Directed diagram and Wirtinger receipt checks

These are executable finite structural checks. Their scope is distinct from the
proved Fox-algebra soundness theorem: they do not certify floating-point geometry,
planar realization, the Wirtinger topological theorem or an Alexander module.
-/
namespace KnotLab.FoxDiagram

structure Crossing where
  over : Nat
  incoming : List Bool
  deriving BEq, DecidableEq, Repr

structure Diagram where
  crossings : List Crossing
  arcs : List (Nat × Nat)
  isolatedCircles : Nat
  deriving BEq, DecidableEq, Repr

structure Generator where
  index : Nat
  id : String
  arcIndices : List Nat
  ports : List Nat
  startCrossing : Option Nat
  endCrossing : Option Nat
  deriving BEq, DecidableEq, Repr

structure Relation where
  crossing : Nat
  over : Nat
  underIn : Nat
  underOut : Nat
  exponent : Int
  word : List (FoxDerivative.Letter Nat)
  deriving BEq, DecidableEq, Repr

structure Presentation where
  generators : List Generator
  relations : List Relation
  generatorOfArc : List Nat
  generatorOfPort : List Nat
  deriving BEq, DecidableEq, Repr

private def incomingAt (d : Diagram) (p : Nat) : Bool :=
  ((d.crossings[p / 4]?).map fun c => c.incoming[p % 4]?.getD false).getD false

/-- Opposite ports are on the same oriented strand. -/
def opposite (p : Nat) : Nat := 4 * (p / 4) + (p % 4 + 2) % 4

/-- Validate directed incidences before following any arcs. -/
def valid (d : Diagram) : Bool :=
  let n := d.crossings.length
  n ≤ 6 &&
  d.crossings.all (fun c => c.over < 2 && c.incoming.length == 4 &&
    c.incoming[0]? != c.incoming[2]? && c.incoming[1]? != c.incoming[3]?) &&
  d.arcs.length == 2*n &&
  d.arcs.all (fun (a,b) => a < 4*n && b < 4*n && !incomingAt d a && incomingAt d b) &&
  decide ((d.arcs.map Prod.fst).Nodup ∧ (d.arcs.map Prod.snd).Nodup) &&
  if n == 0 then d.isolatedCircles == 1 else d.isolatedCircles == 0

private def trace (d : Diagram) : Nat → Nat → Option (List Nat × List Nat × Nat)
  | 0, _ => none
  | fuel+1, port => do
    let index ← (List.range d.arcs.length).find? fun i => (d.arcs[i]?).map Prod.fst == some port
    let arc ← d.arcs[index]?
    let crossing := arc.2 / 4
    let c ← d.crossings[crossing]?
    if arc.2 % 2 != c.over then
      pure ([index], [port,arc.2], crossing)
    else
      let (indices, ports, last) ← trace d fuel (opposite arc.2)
      pure (index :: indices, port :: arc.2 :: ports, last)

private def generator (d : Diagram) (i : Nat) : Option Generator := do
  let c ← d.crossings[i]?
  let under := 1-c.over
  let localPort := if c.incoming[under]?.getD false then under+2 else under
  let (indices, ports, last) ← trace d (d.arcs.length+1) (4*i+localPort)
  pure ⟨i, "x_{" ++ toString (i+1) ++ "}", indices, ports, some i, some last⟩

private def orbit (next : Nat → Nat) : Nat → Nat → List Nat
  | 0, _ => []
  | n+1, i => i :: orbit next n (next i)

private def owner (gs : List Generator) (port : Bool) (i : Nat) : Option Nat :=
  ((List.range gs.length).find? fun g =>
    ((gs[g]?).map fun x => if port then x.ports.contains i else x.arcIndices.contains i).getD false)

private def reconstruct? (d : Diagram) : Option Presentation := do
  guard (valid d)
  let n := d.crossings.length
  if n == 0 then
    pure ⟨[⟨0,"x_{1}",[],[],none,none⟩], [], [], []⟩
  else
    let gs ← (List.range n).mapM (generator d)
    let arcs ← (List.range d.arcs.length).mapM (owner gs false)
    let ports ← (List.range (4*n)).mapM (owner gs true)
    let next := fun i => ((gs[i]?).bind Generator.endCrossing).getD n
    let cycle := orbit next n 0
    guard (decide cycle.Nodup && (cycle.all fun i => i < n) && next (cycle.getLast?.getD n) == 0)
    let relations ← (List.range n).mapM fun i => do
      let c ← d.crossings[i]?
      let under := 1-c.over
      let input := if c.incoming[under]?.getD false then under else under+2
      let output := (input+2)%4
      let o ← ports[4*i+c.over]?
      guard (ports[4*i+c.over+2]? == some o)
      let u ← ports[4*i+input]?
      let v ← ports[4*i+output]?
      let positive := (c.over == 0) == (c.incoming[0]? == c.incoming[1]?)
      let e : Int := if positive then 1 else -1
      pure (⟨i,o,u,v,e,[(o,positive),(u,true),(o,!positive),(v,false)]⟩ : Relation)
    pure ⟨gs,relations,arcs,ports⟩

/-- Actual directed arc indices, tagged by their submitted generator labels. -/
def arcAssignments (p : Presentation) : List (Nat × Nat) :=
  p.generators.flatMap fun g => g.arcIndices.map fun a => (a,g.index)

/-- Actual global port indices, tagged by their submitted generator labels. -/
def portAssignments (p : Presentation) : List (Nat × Nat) :=
  p.generators.flatMap fun g => g.ports.map fun a => (a,g.index)

/-- The proved finite coverage checker is part of the executable acceptance path. -/
def coverageCheck (d : Diagram) (p : Presentation) : Bool :=
  FoxCoverage.check d.arcs.length (arcAssignments p) &&
  FoxCoverage.check (4*d.crossings.length) (portAssignments p)

/-- Independently reconstruct maximal underpass-to-underpass generators and the
four-letter signed Wirtinger words, then require exact arc and port partitions. -/
def presentation? (d : Diagram) : Option Presentation :=
  match reconstruct? d with
  | none => none
  | some p => if coverageCheck d p then some p else none

/-- A successful reconstruction really passed the proved finite partition test. -/
theorem presentation_coverage (d : Diagram) (p : Presentation)
    (h : presentation? d = some p) : coverageCheck d p = true := by
  cases hr : reconstruct? d with
  | none => simp [presentation?, hr] at h
  | some q =>
    cases hc : coverageCheck d q with
    | false => simp [presentation?, hr, hc] at h
    | true =>
      have hq : q = p := by simpa [presentation?, hr, hc] using h
      simpa only [hq] using hc

/-- Every actual arc is assigned to exactly one generator in an accepted
reconstruction. This finite assertion does not identify a complement group. -/
theorem presentation_arc_owner (d : Diagram) (p : Presentation)
    (h : presentation? d = some p) (a : Nat) (ha : a < d.arcs.length) :
    ∃! g : Nat, (a,g) ∈ arcAssignments p :=
  FoxCoverage.unique_owner _ _ (Bool.and_eq_true_iff.mp (presentation_coverage d p h)).1 a ha

/-- Every crossing port is assigned to exactly one generator. -/
theorem presentation_port_owner (d : Diagram) (p : Presentation)
    (h : presentation? d = some p) (a : Nat) (ha : a < 4*d.crossings.length) :
    ∃! g : Nat, (a,g) ∈ portAssignments p :=
  FoxCoverage.unique_owner _ _ (Bool.and_eq_true_iff.mp (presentation_coverage d p h)).2 a ha

end KnotLab.FoxDiagram
`;export{e as default};