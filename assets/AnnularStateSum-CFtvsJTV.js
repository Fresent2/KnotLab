var e=`import KnotLab.AnnularBraid
import KnotLab.StateWiring

/-! # From geometric smoothing choices to Laurent evaluation
Each state maps to the basis vector of its exterior matching with the monomial
for its smoothing choices and one delta factor per detached circle. Multiplying
these vectors agrees with gluing the smoothed states before closing the annulus.
-/

namespace KnotLab.AnnularBraid

open Gluing

local notation "δ" => TwoStrand.delta

/-- Interpret an ordinary smoothing state as a single weighted basis vector. -/
noncomputable def stateTerm {n : Nat} (s : MatchingStates.State n) : MatchingAlgebra δ n :=
  (TL.weight s.exponent * δ ^ s.geometry.circles) • MatchingAlgebra.basis δ s.geometry.matching

private theorem stateTerm_identity (n : Nat) : stateTerm (MatchingStates.identity n) = 1 := by
  simp only [stateTerm, MatchingStates.identity, TL.weight, LaurentPolynomial.T_zero, pow_zero,
    mul_one, one_smul, MatchingAlgebra.one_eq_basis]

/-- Stacking smoothed layers multiplies their monomials and accounts for exactly the new circles. -/
theorem stateTerm_stack {n : Nat} (p q : MatchingStates.State n) :
    stateTerm (p.stack q) = stateTerm p * stateTerm q := by
  simp only [stateTerm, MatchingStates.State.stack, LoopMatching.stack, smul_mul_smul_comm,
    MatchingAlgebra.basis_mul_basis, smul_smul, TL.weight, LaurentPolynomial.T_add, pow_add]
  congr 1
  ring

/-- Closing a single basis term gives the direct normalized weight of the same closed state. -/
theorem closure_stateTerm {n : Nat} (nonempty : 0 < n) (s : MatchingStates.State n) :
    closure n nonempty (stateTerm s) = MatchingStates.closeState nonempty s := by
  rw [stateTerm, map_smul, closure_basis nonempty, MatchingStates.closeState_eq_factor, smul_eq_mul]

private theorem generatorTerms_eq_stateTerms {n : Nat} (g : MatchingStates.SignedCrossing n) :
    (stateTerm (MatchingStates.through g), stateTerm (MatchingStates.turnback g)) =
      BraidState.generatorTerms (TL.weight 1) (TL.weight (-1)) (operators n).turnback g.val := by
  have turn : (operators n).turnback g.val.natAbs = MatchingAlgebra.basis δ (MatchingStates.turnbackMatching g) := by
    have valid : 0 < g.val.natAbs ∧ g.val.natAbs < n := g.property
    simp only [operators, turnback, dif_pos valid, MatchingStates.turnbackMatching]
  have nonzero : g.val ≠ 0 := fun h => by simpa only [h, Int.natAbs_zero, Nat.lt_irrefl] using g.property.1
  rcases lt_or_gt_of_ne nonzero with neg | pos
  · have notPos : ¬ 0 < g.val := not_lt_of_ge neg.le
    simp only [MatchingStates.turnback, MatchingStates.through, stateTerm, BraidState.generatorTerms,
      notPos, neg, if_true, if_false, pow_zero, mul_one, neg_neg, turn, MatchingAlgebra.one_eq_basis]
  · simp only [MatchingStates.turnback, MatchingStates.through, stateTerm, BraidState.generatorTerms,
      pos, if_true, pow_zero, mul_one, turn, MatchingAlgebra.one_eq_basis]

/-- Multiplying the finite matching expansions and closing gives exactly the sum over all
concrete through/turnback choices, with their actual closed component counts. -/
theorem bracket_eq_stateSum (d : Braid.Diagram) (nonempty : 0 < d.strands)
    (valid : ∀ g ∈ d.word, Braid.GeneratorValid d.strands g) :
    bracket d nonempty = MatchingStates.closedBracket nonempty (MatchingStates.checkedWord d.word valid) := by
  let w := MatchingStates.checkedWord d.word valid
  let weightLayer := BraidState.generatorTerms (TL.weight 1) (TL.weight (-1)) (operators d.strands).turnback
  have layers : w.map (fun g => (stateTerm (MatchingStates.through g), stateTerm (MatchingStates.turnback g))) =
      d.word.map weightLayer := by
    simp_rw [generatorTerms_eq_stateTerms]
    change w.map (weightLayer ∘ Subtype.val) = _
    rw [← List.map_map, MatchingStates.checkedWord_values]
  have states := MatchingStates.map_smoothings stateTerm (stateTerm_identity d.strands) stateTerm_stack w
  rw [layers] at states
  rw [bracket, BraidState.closedBracket_eq_stateSum, ← states, List.map_map, MatchingStates.closedBracket]
  change ((MatchingStates.smoothings w).map (closure d.strands nonempty ∘ stateTerm)).sum =
    ((MatchingStates.smoothings w).map (MatchingStates.closeState nonempty)).sum
  simp only [Function.comp_def, closure_stateTerm]

/-- The finite Laurent expansion computes the state sum of the entire annular wiring graph,
with every smoothed layer and seam present before taking connected components. -/
theorem bracket_eq_wiredBracket (d : Braid.Diagram) (nonempty : 0 < d.strands)
    (valid : ∀ g ∈ d.word, Braid.GeneratorValid d.strands g) :
    bracket d nonempty = StateWiring.wiredBracket nonempty (MatchingStates.checkedWord d.word valid) :=
  (bracket_eq_stateSum d nonempty valid).trans (StateWiring.wiredBracket_eq nonempty _).symm

/-- Accepted certificates also preserve the explicitly enumerated geometric state sum. -/
theorem stateSum_of_check {c : Certificate.Certificate} (accepted : Certificate.check c = true) :
    let valid := Certificate.check_diagrams_valid accepted
    let hd := MatchingStates.positiveWidth_of_diagramValid valid.1
    let he := MatchingStates.positiveWidth_of_diagramValid valid.2
    MatchingStates.closedBracket hd (MatchingStates.checkedWord c.before.word
        (MatchingStates.validWord_of_diagramValid valid.1)) =
      MatchingStates.closedBracket he (MatchingStates.checkedWord c.after.word
        (MatchingStates.validWord_of_diagramValid valid.2)) := by
  dsimp only
  have valid := Certificate.check_diagrams_valid accepted
  rw [← bracket_eq_stateSum c.before (MatchingStates.positiveWidth_of_diagramValid valid.1)
    (MatchingStates.validWord_of_diagramValid valid.1),
    ← bracket_eq_stateSum c.after (MatchingStates.positiveWidth_of_diagramValid valid.2)
    (MatchingStates.validWord_of_diagramValid valid.2)]
  exact (invariants_of_check accepted).1

/-- The same checker guarantees equality when the two brackets are computed directly from
all vertices and edges of their closed smoothing graphs. -/
theorem wiredBracket_of_check {c : Certificate.Certificate} (accepted : Certificate.check c = true) :
    let valid := Certificate.check_diagrams_valid accepted
    let hd := MatchingStates.positiveWidth_of_diagramValid valid.1
    let he := MatchingStates.positiveWidth_of_diagramValid valid.2
    StateWiring.wiredBracket hd (MatchingStates.checkedWord c.before.word
        (MatchingStates.validWord_of_diagramValid valid.1)) =
      StateWiring.wiredBracket he (MatchingStates.checkedWord c.after.word
        (MatchingStates.validWord_of_diagramValid valid.2)) := by
  simpa only [StateWiring.wiredBracket_eq] using stateSum_of_check accepted

end KnotLab.AnnularBraid
`;export{e as default};