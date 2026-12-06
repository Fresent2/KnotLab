var e=`import KnotLab.BraidState
import KnotLab.MatchingAlgebra

/-! # Annular bracket of a closed braid
Use the actual crossingless matching algebra, then connect matching endpoints
in equal columns. The closure remains linear, but strand connections and circle
weights are fixed by the planar matching model.
-/

namespace KnotLab.AnnularBraid

open Gluing

local notation "L" => LaurentPolynomial ℤ
local notation "δ" => TwoStrand.delta

/-- Value of one turnback generator in the matching algebra. Invalid indices are zero. -/
noncomputable def turnback (n i : Nat) : MatchingAlgebra δ n :=
  if h : 0 < i ∧ i < n then
    MatchingAlgebra.basis δ (BraidGluing.turnbackLayer n (i - 1) (by omega))
  else 0

/-- The concrete adjacent turnback satisfies the quadratic law by counting its internal circle. -/
noncomputable def operators (n : Nat) : BraidState.LocalOperators L (MatchingAlgebra δ n) δ n where
  turnback := turnback n
  turnback_square i positive bound := by
    simp only [turnback, dif_pos (And.intro positive bound)]
    exact MatchingAlgebra.basis_turnback_square δ n (i - 1) (by omega)

/-- The map from the universal quadratic algebra to planar matches sends each generator to
its cap and cup with all other strands continuing straight across the layer. -/
noncomputable def realize (n : Nat) : BraidState.TurnbackAlgebra n →ₐ[L] MatchingAlgebra δ n :=
  BraidState.realize (operators n)

private theorem realize_operator (n i : Nat) :
    realize n ((BraidState.universalOperators n).turnback i) = (operators n).turnback i := by
  by_cases h : 0 < i ∧ i < n
  · exact BraidState.realize_turnback (operators n) ⟨i, h⟩
  · have universal : (BraidState.universalOperators n).turnback i = 0 := by
      simp only [BraidState.universalOperators, dif_neg h]
    rw [universal, map_zero]
    simp only [operators, turnback, dif_neg h]

/-- Realizing a universal word expansion gives its actual weighted matching expansion. -/
theorem realize_expansion (n : Nat) (word : List Int) :
    realize n (BraidState.expand (TL.weight 1) (TL.weight (-1)) (BraidState.universalOperators n).turnback word) =
      BraidState.expand (TL.weight 1) (TL.weight (-1)) (operators n).turnback word := by
  rw [BraidState.expand_eq_prod, BraidState.expand_eq_prod, map_list_prod, List.map_map]
  congr 1
  apply List.map_congr_left
  intro g _
  simp only [Function.comp_def, BraidState.generatorTerms]
  split
  · simp only [map_add, map_smul, map_one, realize_operator]
  · split
    · simp only [map_add, map_smul, map_one, realize_operator]
    · simp only [map_add, map_one, map_zero]

/-- Close each basis matching against the through matching on the same nonempty boundary. -/
noncomputable def closure (n : Nat) (nonempty : 0 < n) : MatchingAlgebra δ n →ₗ[L] L :=
  match n with
  | 0 => (Nat.not_lt_zero _ nonempty).elim
  | k + 1 => (Tangle.close δ (identityMatching (k + 1))).comp (MatchingAlgebra.coefficients δ (k + 1)).toLinearMap

/-- The closure weight of a basis vector is the actual number of annular circles, normalized once. -/
theorem closure_basis {n : Nat} (nonempty : 0 < n) (p : Tangle.BoundaryMatching (n + n)) :
    closure n nonempty (MatchingAlgebra.basis δ p) = δ ^ (Tangle.loopCount p (identityMatching n) - 1) := by
  cases n with
  | zero => omega
  | succ k =>
    change Tangle.close δ (identityMatching (k + 1))
      (MatchingAlgebra.coefficients δ (k + 1) (MatchingAlgebra.basis δ p)) = _
    rw [MatchingAlgebra.coefficients_basis, Tangle.close_single, Tangle.closeBasis, one_mul]

/-- Annular bracket of the signed word of a nonempty closed braid in the matching model. -/
noncomputable def bracket (d : Braid.Diagram) (nonempty : 0 < d.strands) : L :=
  BraidState.closedBracket (operators d.strands).turnback (closure d.strands nonempty) d.word

/-- The annular closure of the empty word on \`n\` strands is the \`n\`-component unlink. -/
theorem bracket_empty (n : Nat) (nonempty : 0 < n) : bracket ⟨n, []⟩ nonempty = δ ^ (n - 1) := by
  rw [bracket, BraidState.closedBracket, BraidState.expand_eq_prod]
  change closure n nonempty 1 = _
  rw [MatchingAlgebra.one_eq_basis, closure_basis nonempty, identityMatching_loopCount]

/-- In the one positive-crossing word the through state closes to \`n\` circles and the
turnback state closes to \`n - 1\`, including crossings at the rightmost position. -/
theorem bracket_single_positive (n k : Nat) (valid : k + 1 < n) :
    bracket ⟨n, [Int.ofNat (k + 1)]⟩ ((Nat.succ_pos k).trans valid) =
      TL.weight 1 * δ ^ (n - 1) + TL.weight (-1) * δ ^ (n - 1 - 1) := by
  have pos : (0 : Int) < Int.ofNat (k + 1) := Int.natCast_pos.mpr (Nat.succ_pos k)
  have adjacent : 0 < k + 1 ∧ k + 1 < n := ⟨by omega, valid⟩
  have e : (operators n).turnback (Int.ofNat (k + 1)).natAbs =
      MatchingAlgebra.basis δ (BraidGluing.turnbackLayer n k valid) := by
    change turnback n (k + 1) = _
    simp only [turnback, dif_pos adjacent, Nat.add_sub_cancel]
  rw [bracket, BraidState.closedBracket, BraidState.expand_eq_prod]
  simp only [List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one]
  simp only [BraidState.generatorTerms, if_pos pos, e, MatchingAlgebra.one_eq_basis,
    map_add, map_smul, closure_basis, smul_eq_mul, identityMatching_loopCount]
  rw [BraidGluing.turnbackLayer_loopCount n k valid (identityMatching n) (identityMatching_partner n)]

/-- Writhe-normalized Jones polynomial of the same closed-braid matching model. -/
noncomputable def jones (d : Braid.Diagram) (nonempty : 0 < d.strands) : L :=
  TwoStrand.normalization (TwoStrand.writhe d.word) * bracket d nonempty

/-- The same concrete annular bracket is preserved by both directions of a valid local RII step. -/
theorem bracket_of_step {d e : Braid.Diagram} (step : Braid.ReidemeisterStep d e)
    (hd : 0 < d.strands) (he : 0 < e.strands) : bracket d hd = bracket e he := by
  cases step with
  | insert n left right g valid =>
    exact BraidState.closedBracket_of_step (operators n) (closure n hd) (.insert n left right g valid)
  | remove n left right g valid =>
    exact BraidState.closedBracket_of_step (operators n) (closure n hd) (.remove n left right g valid)

/-- The initial diagram of a supported RII step has positive strand count. -/
theorem strands_pos_of_step {d e : Braid.Diagram} (step : Braid.ReidemeisterStep d e) : 0 < d.strands := by
  cases step with
  | insert _ _ _ _ valid | remove _ _ _ _ valid => exact valid.1.trans valid.2

/-- Accepted certificates preserve the annular matching bracket and normalized Jones at all
supported widths. The statement refers to the Lean matching model for the two words. -/
theorem invariants_of_check {c : Certificate.Certificate} (accepted : Certificate.check c = true) :
    let step := Certificate.check_sound accepted
    let hd := strands_pos_of_step step
    let he := strands_pos_of_step step.reverse
    bracket c.before hd = bracket c.after he ∧ jones c.before hd = jones c.after he := by
  dsimp only
  have step := Certificate.check_sound accepted
  have same := bracket_of_step step (strands_pos_of_step step) (strands_pos_of_step step.reverse)
  exact ⟨same, by simp only [jones, same, TwoStrand.writhe_of_step step]⟩

end KnotLab.AnnularBraid
`;export{e as default};