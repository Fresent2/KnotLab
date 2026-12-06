var e=`import KnotLab.SixPort
import KnotLab.PortDiagram
import KnotLab.AnnularStateSum
import Mathlib.Tactic.DeriveFintype

/-! # Signed crossing layers for the concrete six-port RIII relation

Every local layer below is built from \`PortDiagram.localState\`, the same actual
A/B matching whose four-port partners and exponents were previously proved.
The six cases are exactly the strict height orders of three distinct strands:
the alternating sign triples \`+ - +\` and \`- + -\` are excluded.

This is a theorem about three-strand combinatorial layers and real finite
exterior matchings, not a parser for arbitrary geometric RIII disks and not a
new current-input certificate checker.
-/

namespace KnotLab.SixPortLayers

open SixPort MatchingStates PortDiagram

/-- The four actual valid signed crossings at the two adjacent slots. -/
def leftPositive : SignedCrossing 3 := ⟨1, by decide⟩
def leftNegative : SignedCrossing 3 := ⟨-1, by decide⟩
def rightPositive : SignedCrossing 3 := ⟨2, by decide⟩
def rightNegative : SignedCrossing 3 := ⟨-2, by decide⟩

variable {R : Type} [CommRing R]

/-- A and B weights applied to the actual local A/B matching layers. -/
noncomputable def portLayer (a b : R) (g : SignedCrossing 3) :
    MatchingAlgebra (TL.loopValue a b) 3 :=
  a • MatchingAlgebra.basis _ (localState g .a).geometry.matching +
    b • MatchingAlgebra.basis _ (localState g .b).geometry.matching

private theorem localState_circles (g : SignedCrossing 3) (s : Smoothing) :
    (localState g s).geometry.circles = 0 := by
  unfold localState
  split <;> rfl

/-- Positive left-slot A is through and B is the concrete E turnback. -/
theorem portLayer_left_positive (a b : R) :
    portLayer a b leftPositive = LocalSkein.crossing a b (leftElement (TL.loopValue a b)) := rfl

/-- Negative left-slot A is E and B is through, so the two coefficients swap. -/
theorem portLayer_left_negative (a b : R) :
    portLayer a b leftNegative = LocalSkein.crossing b a (leftElement (TL.loopValue a b)) := by
  change a • leftElement _ + b • (1 : MatchingAlgebra (TL.loopValue a b) 3) =
    b • 1 + a • leftElement _
  exact add_comm _ _

/-- Positive right-slot A is through and B is the concrete F turnback. -/
theorem portLayer_right_positive (a b : R) :
    portLayer a b rightPositive = LocalSkein.crossing a b (rightElement (TL.loopValue a b)) := rfl

/-- Negative right-slot A is F and B is through. -/
theorem portLayer_right_negative (a b : R) :
    portLayer a b rightNegative = LocalSkein.crossing b a (rightElement (TL.loopValue a b)) := by
  change a • rightElement _ + b • (1 : MatchingAlgebra (TL.loopValue a b) 3) =
    b • 1 + a • rightElement _
  exact add_comm _ _

/-- The Laurent specialization agrees with the actual state exponent and detached-circle interpretation. -/
theorem portLayer_eq_stateTerms (g : SignedCrossing 3) :
    portLayer (TL.weight 1) (TL.weight (-1)) g =
      AnnularBraid.stateTerm (localState g .a) + AnnularBraid.stateTerm (localState g .b) := by
  simp only [portLayer, AnnularBraid.stateTerm, localSmoothing_exponent,
    localState_circles, pow_zero, mul_one]
  rfl

private theorem portLayer_eq_through_turnback (g : SignedCrossing 3) :
    portLayer (TL.weight 1) (TL.weight (-1)) g =
      AnnularBraid.stateTerm (MatchingStates.through g) +
        AnnularBraid.stateTerm (MatchingStates.turnback g) := by
  rw [portLayer_eq_stateTerms]
  by_cases positive : 0 < g.val
  · have a : localState g .a = MatchingStates.through g := by
      change (if decide (0 < g.val) then _ else _) = _
      simp only [positive, decide_true, ite_true]
    have b : localState g .b = MatchingStates.turnback g := by
      change (if !decide (0 < g.val) then _ else _) = _
      simp only [positive, decide_true, Bool.not_true, Bool.false_eq_true, ite_false]
    rw [a, b]
  · have a : localState g .a = MatchingStates.turnback g := by
      change (if decide (0 < g.val) then _ else _) = _
      simp only [positive, decide_false, Bool.false_eq_true, ite_false]
    have b : localState g .b = MatchingStates.through g := by
      change (if !decide (0 < g.val) then _ else _) = _
      simp only [positive, decide_false, Bool.not_false, ite_true]
    rw [a, b, add_comm]

/-- Exactly the six noncyclic height patterns of a local Reidemeister-III disk. -/
inductive MoveKind where
  | positive | mirror | ppn | npp | pnn | nnp
  deriving DecidableEq, Fintype

/-- Rank 2 is the highest strand; ranks are attached to the three incoming strands. -/
def heightRank : MoveKind → Fin 3 → Fin 3
  | .positive => ![2, 1, 0]
  | .mirror => ![0, 1, 2]
  | .ppn => ![2, 0, 1]
  | .npp => ![1, 2, 0]
  | .pnn => ![1, 0, 2]
  | .nnp => ![0, 2, 1]

/-- The three participating arcs have genuinely distinct heights in every case. -/
theorem heightRank_injective (kind : MoveKind) : Function.Injective (heightRank kind) := by
  intro i j h
  cases kind <;> fin_cases i <;> fin_cases j <;> first | rfl | contradiction

/-- Conversely all strict rankings of the three incoming strands occur. -/
theorem heightRank_complete : ∀ h : Fin 3 → Fin 3,
    (∀ i j, h i = h j → i = j) → ∃ kind, heightRank kind = h := by
  decide

/-- Left side uses slots 1,2,1; the sign patterns are listed rather than accepting arbitrary triples. -/
def leftWord : MoveKind → List (SignedCrossing 3)
  | .positive => [leftPositive, rightPositive, leftPositive]
  | .mirror => [leftNegative, rightNegative, leftNegative]
  | .ppn => [leftPositive, rightPositive, leftNegative]
  | .npp => [leftNegative, rightPositive, leftPositive]
  | .pnn => [leftPositive, rightNegative, leftNegative]
  | .nnp => [leftNegative, rightNegative, leftPositive]

/-- Right side uses slots 2,1,2, comparing the same three strand pairs in reverse order. -/
def rightWord : MoveKind → List (SignedCrossing 3)
  | .positive => [rightPositive, leftPositive, rightPositive]
  | .mirror => [rightNegative, leftNegative, rightNegative]
  | .ppn => [rightNegative, leftPositive, rightPositive]
  | .npp => [rightPositive, leftPositive, rightNegative]
  | .pnn => [rightNegative, leftNegative, rightPositive]
  | .nnp => [rightPositive, leftNegative, rightNegative]

private def heightSign (index : Int) (a b : Fin 3) : Int := if b < a then index else -index

/-- Each listed sign is the actual over/under comparison of its two strands on the left. -/
theorem leftWord_height_signs (kind : MoveKind) :
    (leftWord kind).map Subtype.val =
      [heightSign 1 (heightRank kind 0) (heightRank kind 1),
       heightSign 2 (heightRank kind 0) (heightRank kind 2),
       heightSign 1 (heightRank kind 1) (heightRank kind 2)] := by
  cases kind <;> decide

/-- The right-hand signs compare the same pairs after the alternate adjacent transpositions. -/
theorem rightWord_height_signs (kind : MoveKind) :
    (rightWord kind).map Subtype.val =
      [heightSign 2 (heightRank kind 1) (heightRank kind 2),
       heightSign 1 (heightRank kind 0) (heightRank kind 2),
       heightSign 2 (heightRank kind 0) (heightRank kind 1)] := by
  cases kind <;> decide

/-- Multiplication of actual local matching expansions uses the real seam-and-circle algebra. -/
noncomputable def portExpansion (a b : R) (word : List (SignedCrossing 3)) :
    MatchingAlgebra (TL.loopValue a b) 3 := (word.map (portLayer a b)).prod

/-- Concatenated crossing lists are composed by the same real matching multiplication. -/
theorem portExpansion_append (a b : R) (left right : List (SignedCrossing 3)) :
    portExpansion a b (left ++ right) = portExpansion a b left * portExpansion a b right := by
  simp only [portExpansion, List.map_append, List.prod_append]

/-- The port-layer product is the sum of every actual smoothing state, including its internal circles. -/
theorem portExpansion_eq_stateSum (word : List (SignedCrossing 3)) :
    portExpansion (TL.weight 1) (TL.weight (-1)) word =
      ((MatchingStates.smoothings word).map AnnularBraid.stateTerm).sum := by
  have empty : AnnularBraid.stateTerm (MatchingStates.identity 3) = 1 := by
    simp only [AnnularBraid.stateTerm, MatchingStates.identity, TL.weight,
      LaurentPolynomial.T_zero, pow_zero, mul_one, one_smul, MatchingAlgebra.one_eq_basis]
  have states := MatchingStates.map_smoothings AnnularBraid.stateTerm empty
    AnnularBraid.stateTerm_stack word
  calc
    _ = (word.map fun g => AnnularBraid.stateTerm (MatchingStates.through g) +
        AnnularBraid.stateTerm (MatchingStates.turnback g)).prod := by
      unfold portExpansion
      apply congrArg List.prod
      apply List.map_congr_left
      intro g _
      exact portLayer_eq_through_turnback g
    _ = (BraidState.stateProducts (word.map fun g =>
        (AnnularBraid.stateTerm (MatchingStates.through g),
         AnnularBraid.stateTerm (MatchingStates.turnback g)))).sum := by
      rw [BraidState.sum_stateProducts, List.map_map]
      rfl
    _ = _ := (congrArg List.sum states).symm

private noncomputable def crossingUnit (a b : R) (ab : a * b = 1)
    (e : MatchingAlgebra (TL.loopValue a b) 3)
    (square : e * e = TL.loopValue a b • e) :
    (MatchingAlgebra (TL.loopValue a b) 3)ˣ where
  val := LocalSkein.crossing a b e
  inv := LocalSkein.crossing b a e
  val_inv := LocalSkein.inverse_crossing a b ab e square
  inv_val := by
    apply LocalSkein.inverse_crossing b a (by simpa only [mul_comm b a] using ab) e
    simpa only [TL.loopValue, add_comm] using square

private theorem mixed_relations {G : Type*} [Group G] (x y : G)
    (braid : x * y * x = y * x * y) :
    (x * y * x⁻¹ = y⁻¹ * x * y) ∧
    (x⁻¹ * y * x = y * x * y⁻¹) ∧
    (x * y⁻¹ * x⁻¹ = y⁻¹ * x⁻¹ * y) ∧
    (x⁻¹ * y⁻¹ * x = y * x⁻¹ * y⁻¹) := by
  have first := congrArg (fun z => y⁻¹ * z * x⁻¹) braid
  have second := congrArg (fun z => x⁻¹ * z * y⁻¹) braid
  simp only [mul_assoc, mul_inv_cancel, inv_mul_cancel_left, mul_one] at first second
  simp only [← mul_assoc] at first second
  have third := congrArg (fun z : G => z⁻¹) first
  have fourth := congrArg (fun z : G => z⁻¹) second
  simp only [mul_inv_rev, inv_inv, ← mul_assoc] at third fourth
  exact ⟨first.symm, second.symm, third.symm, fourth.symm⟩

/-- All six legitimate height orders preserve the expansion of the actual A/B port layers. -/
theorem portExpansion_r3 (a b : R) (ab : a * b = 1) (kind : MoveKind) :
    portExpansion a b (leftWord kind) = portExpansion a b (rightWord kind) := by
  let x := crossingUnit a b ab (leftElement _) (left_square _)
  let y := crossingUnit a b ab (rightElement _) (right_square _)
  have braid : x * y * x = y * x * y := Units.ext (positive_braid a b ab)
  have mixed := mixed_relations x y braid
  cases kind <;>
    simp only [portExpansion, leftWord, rightWord, List.map_cons, List.map_nil,
      List.prod_cons, List.prod_nil, mul_one, portLayer_left_positive,
      portLayer_left_negative, portLayer_right_positive, portLayer_right_negative, ← mul_assoc]
  · exact positive_braid a b ab
  · exact mirror_braid a b ab
  · exact congrArg Units.val mixed.1
  · exact congrArg Units.val mixed.2.1
  · exact congrArg Units.val mixed.2.2.1
  · exact congrArg Units.val mixed.2.2.2

/-- The six supported moves can be substituted in any fixed three-strand signed word. -/
theorem portExpansion_context_r3 (a b : R) (ab : a * b = 1) (kind : MoveKind)
    (before after : List (SignedCrossing 3)) :
    portExpansion a b (before ++ leftWord kind ++ after) =
      portExpansion a b (before ++ rightWord kind ++ after) := by
  simp only [portExpansion_append, portExpansion_r3 a b ab kind]

/-- The same contextual move preserves the full normalized loop-count state sum. -/
theorem stateSum_context_r3 (kind : MoveKind) (before after : List (SignedCrossing 3)) :
    MatchingStates.closedBracket (by decide : 0 < 3) (before ++ leftWord kind ++ after) =
      MatchingStates.closedBracket (by decide : 0 < 3) (before ++ rightWord kind ++ after) := by
  have equal := congrArg (AnnularBraid.closure 3 (by decide))
    (portExpansion_context_r3 (TL.weight 1) (TL.weight (-1)) TL.weight_inverse kind before after)
  simpa only [portExpansion_eq_stateSum, map_list_sum, List.map_map, Function.comp_def,
    AnnularBraid.closure_stateTerm, MatchingStates.closedBracket] using equal

/-- Actual whole-wiring connected-component state sums agree, with every seam vertex retained. -/
theorem wiredBracket_context_r3 (kind : MoveKind) (before after : List (SignedCrossing 3)) :
    StateWiring.wiredBracket (by decide : 0 < 3) (before ++ leftWord kind ++ after) =
      StateWiring.wiredBracket (by decide : 0 < 3) (before ++ rightWord kind ++ after) := by
  simpa only [StateWiring.wiredBracket_eq] using stateSum_context_r3 kind before after

/-- Each supported signed move survives arbitrary fixed matching contexts and a real finite exterior. -/
theorem close_portExpansion_r3 (a b : R) (ab : a * b = 1) (kind : MoveKind)
    (outside : Tangle.Expansion R 6)
    (left right : MatchingAlgebra (TL.loopValue a b) 3) :
    Tangle.closeAgainst (TL.loopValue a b) outside (MatchingAlgebra.coefficients _ 3
      (left * portExpansion a b (leftWord kind) * right)) =
    Tangle.closeAgainst (TL.loopValue a b) outside (MatchingAlgebra.coefficients _ 3
      (left * portExpansion a b (rightWord kind) * right)) := by
  rw [portExpansion_r3 a b ab kind]

end KnotLab.SixPortLayers
`;export{e as default};