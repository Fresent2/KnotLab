var e=`import KnotLab.BraidState
import KnotLab.VerticalUnit

/-! # Geometric states of a closed braid

A smoothing state has an integer Laurent exponent, a planar boundary matching,
and a count of detached circles. The two resolutions of each signed crossing
are enumerated using the actual through and turnback matchings. No linear
algebra of matching expansions is needed to define these states.
-/

namespace KnotLab.MatchingStates

open Gluing

/-- A signed generator together with its nonzero index and adjacent-strand bounds. -/
abbrev SignedCrossing (n : Nat) := {g : Int // Braid.GeneratorValid n g}

/-- Give every generator in a word its individual adjacency witness. -/
def checkedWord {n : Nat} (word : List Int) (valid : ∀ g ∈ word, Braid.GeneratorValid n g) :
    List (SignedCrossing n) :=
  word.attachWith _ valid

/-- Attaching the validity witnesses leaves the signed word unchanged. -/
@[simp] theorem checkedWord_values {n : Nat} (word : List Int)
    (valid : ∀ g ∈ word, Braid.GeneratorValid n g) : (checkedWord word valid).map Subtype.val = word :=
  List.attachWith_map_subtype_val valid

/-- A diagram accepted by the input validator supplies a witness for each signed crossing. -/
theorem validWord_of_diagramValid {d : Braid.Diagram} (valid : d.valid = true) :
    ∀ g ∈ d.word, Braid.GeneratorValid d.strands g := by
  unfold Braid.Diagram.valid at valid
  have all := (Bool.and_eq_true_iff.mp valid).2
  exact fun g mem => of_decide_eq_true (List.all_eq_true.mp all g mem)

/-- A diagram accepted by the input validator has a nonempty annular closure. -/
theorem positiveWidth_of_diagramValid {d : Braid.Diagram} (valid : d.valid = true) : 0 < d.strands := by
  unfold Braid.Diagram.valid at valid
  have bounds : 1 ≤ d.strands ∧ d.strands ≤ 6 ∧ d.word.length ≤ 12 :=
    of_decide_eq_true (Bool.and_eq_true_iff.mp valid).1
  exact bounds.1

/-- The actual adjacent turnback for a valid one-based signed generator. -/
def turnbackMatching {n : Nat} (g : SignedCrossing n) : Tangle.BoundaryMatching (n + n) :=
  BraidGluing.turnbackLayer n (g.val.natAbs - 1) (by
    have lower := g.property.1
    have upper := g.property.2
    omega)

/-- A smoothing term before annular closure, with crossing weights recorded as an exponent. -/
@[ext] structure State (n : Nat) where
  exponent : Int
  geometry : LoopMatching n n

/-- A word with no crossings contributes the through matching and coefficient one. -/
def identity (n : Nat) : State n := ⟨0, ⟨identityMatching n, 0⟩⟩

/-- Through smoothing receives \`A\` at a positive generator and \`A⁻¹\` at a negative one. -/
def through {n : Nat} (g : SignedCrossing n) : State n :=
  ⟨if 0 < g.val then 1 else -1, ⟨identityMatching n, 0⟩⟩

/-- The turnback smoothing uses the opposite Laurent weight, with no initial circles. -/
def turnback {n : Nat} (g : SignedCrossing n) : State n :=
  ⟨-(through g).exponent, ⟨turnbackMatching g, 0⟩⟩

/-- Glue two smoothed layers and add their exponent contributions. -/
noncomputable def State.stack {n : Nat} (left right : State n) : State n :=
  ⟨left.exponent + right.exponent, left.geometry.stack right.geometry⟩

/-- The geometry and Laurent exponent of a state do not depend on the grouping of its layers. -/
theorem State.stack_assoc {n : Nat} (left middle right : State n) :
    (left.stack middle).stack right = left.stack (middle.stack right) := by
  apply State.ext
  · exact Int.add_assoc _ _ _
  · exact LoopMatching.stack_assoc _ _ _

/-- Enumerate all through/turnback choices, retaining multiplicity when states coincide. -/
noncomputable def smoothings {n : Nat} : List (SignedCrossing n) → List (State n)
  | [] => [identity n]
  | g :: rest =>
    let tail := smoothings rest
    tail.map ((through g).stack ·) ++ tail.map ((turnback g).stack ·)

/-- A list of \`k\` valid crossings has exactly \`2^k\` smoothing states. -/
theorem length_smoothings {n : Nat} (word : List (SignedCrossing n)) :
    (smoothings word).length = 2 ^ word.length := by
  induction word with
  | nil => simp [smoothings]
  | cons g rest ih =>
    simp only [smoothings, List.length_append, List.length_map, ih, List.length_cons, pow_succ, mul_two]

/-- Every multiplicative realization of the smoothed geometry transports the same state list. -/
theorem map_smoothings {n : Nat} {S : Type*} [Monoid S] (f : State n → S)
    (empty : f (identity n) = 1) (stack : ∀ p q, f (p.stack q) = f p * f q)
    (word : List (SignedCrossing n)) :
    (smoothings word).map f =
      BraidState.stateProducts (word.map fun g => (f (through g), f (turnback g))) := by
  induction word with
  | nil => simp [smoothings, BraidState.stateProducts, empty]
  | cons g rest ih =>
    simp only [smoothings, List.map_append, List.map_cons, BraidState.stateProducts, ← ih, List.map_map]
    congr 1 <;> apply List.map_congr_left <;> intro p _ <;> exact stack _ p

/-- Close the remaining open paths by identifying corresponding strand positions. -/
noncomputable def closedCircles {n : Nat} (state : State n) : Nat :=
  state.geometry.circles + Tangle.loopCount state.geometry.matching (identityMatching n)

private theorem boundaryCircles_pos {k : Nat} (positive : 0 < k) (p q : Tangle.BoundaryMatching k) :
    0 < Tangle.loopCount p q := by
  cases k with
  | zero => omega
  | succ k => exact Tangle.loopCount_pos p q

/-- A positive strand count leaves at least one circle after annular closure. -/
theorem closedCircles_pos {n : Nat} (positive : 0 < n) (state : State n) :
    0 < closedCircles state := by
  have bound := boundaryCircles_pos (by omega) state.geometry.matching (identityMatching n)
  unfold closedCircles
  omega

/-- A closed state of positive strand count contributes its monomial times the normalized loop weight. -/
noncomputable def closeState {n : Nat} (_positive : 0 < n) (state : State n) : LaurentPolynomial ℤ :=
  TL.weight state.exponent * TwoStrand.delta ^ (closedCircles state - 1)

/-- Separate the circles already formed in the rectangle from those formed at closure. -/
theorem closeState_eq_factor {n : Nat} (positive : 0 < n) (state : State n) :
    closeState positive state =
      (TL.weight state.exponent * TwoStrand.delta ^ state.geometry.circles) *
        TwoStrand.delta ^ (Tangle.loopCount state.geometry.matching (identityMatching n) - 1) := by
  have bound := boundaryCircles_pos (by omega) state.geometry.matching (identityMatching n)
  have split : state.geometry.circles + Tangle.loopCount state.geometry.matching (identityMatching n) - 1 =
      state.geometry.circles + (Tangle.loopCount state.geometry.matching (identityMatching n) - 1) := by omega
  rw [closeState, closedCircles, split, pow_add, mul_assoc]

/-- Evaluate the annular bracket by enumerating actual closed smoothing states. -/
noncomputable def closedBracket {n : Nat} (positive : 0 < n) (word : List (SignedCrossing n)) :
    LaurentPolynomial ℤ :=
  ((smoothings word).map (closeState positive)).sum

/-- Closing a positive number of untouched strands gives the corresponding unlink. -/
theorem closedBracket_nil {n : Nat} (positive : 0 < n) :
    closedBracket positive [] = TwoStrand.delta ^ (n - 1) := by
  simp [closedBracket, smoothings, closeState, closedCircles, identity, identityMatching_loopCount,
    TL.weight, LaurentPolynomial.T_zero]

/-- In a one-crossing closure the through state has \`n\` circles and the turnback state has \`n - 1\`. -/
theorem closedBracket_single {n : Nat} (positive : 0 < n) (g : SignedCrossing n) :
    closedBracket positive [g] = TL.weight (through g).exponent * TwoStrand.delta ^ (n - 1) +
      TL.weight (turnback g).exponent * TwoStrand.delta ^ (n - 1 - 1) := by
  have count : Tangle.loopCount (turnbackMatching g) (identityMatching n) = n - 1 :=
    BraidGluing.turnbackLayer_loopCount n (g.val.natAbs - 1) _ _ (identityMatching_partner n)
  simp [closedBracket, smoothings, closeState, closedCircles, State.stack, LoopMatching.stack,
    identity, through, turnback, identityMatching_loopCount, count]

end KnotLab.MatchingStates
`;export{e as default};