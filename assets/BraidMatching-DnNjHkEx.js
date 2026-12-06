var e=`import KnotLab.Tangle

/-! # Planar matchings of braid layers

The first half of the boundary follows the top from left to right. The second half
follows the bottom in reverse order. A vertical strand therefore pairs an endpoint
with its reversal. A turnback replaces two neighboring vertical strands by a cap
and cup, leaving the remaining strands fixed.
-/

namespace KnotLab.BraidMatching

open Tangle

private theorem rev_ne_self {n : Nat} (i : Fin (2 * n)) : i.rev ≠ i := by
  intro equal
  have h := congrArg Fin.val equal
  simp only [Fin.val_rev] at h
  omega

/-- The crossingless vertical strands of an \`n\`-strand braid. -/
def identity (n : Nat) : BoundaryMatching (2 * n) where
  partner := Fin.rev
  involutive := Fin.rev_rev
  fixedPointFree := rev_ne_self
  noncrossing := by
    intro i j k l hij _ hkl hik hjl
    have h := Fin.rev_lt_rev.mpr hij
    rw [hik, hjl] at h
    exact (not_lt_of_ge hkl.le) h

private def leftEnd (n k : Nat) (bound : k + 1 < n) : Fin (2 * n) := ⟨k, by omega⟩

private def rightEnd (n k : Nat) (bound : k + 1 < n) : Fin (2 * n) := ⟨k + 1, by omega⟩

private theorem ends_distinct {n k : Nat} (bound : k + 1 < n) :
    let l := leftEnd n k bound
    let r := rightEnd n k bound
    l ≠ r ∧ l ≠ r.rev ∧ r ≠ l.rev ∧ l.rev ≠ r.rev := by
  dsimp only
  refine ⟨?_, ?_, ?_, ?_⟩ <;> intro equal <;>
    have h := congrArg Fin.val equal <;>
    simp only [Fin.val_rev, leftEnd, rightEnd] at h <;> omega

private def turnPartner {n k : Nat} (bound : k + 1 < n) (i : Fin (2 * n)) : Fin (2 * n) :=
  let l := leftEnd n k bound
  let r := rightEnd n k bound
  let exchange := Equiv.swap r l.rev
  exchange (exchange i).rev

private theorem turnPartner_involutive {n k : Nat} (bound : k + 1 < n) :
    Function.Involutive (turnPartner bound) := by
  intro i
  simp [turnPartner]

private theorem turnPartner_fixedPointFree {n k : Nat} (bound : k + 1 < n)
    (i : Fin (2 * n)) : turnPartner bound i ≠ i := by
  intro equal
  let exchange := Equiv.swap (rightEnd n k bound) (leftEnd n k bound).rev
  have h := congrArg exchange equal
  change exchange (exchange (exchange i).rev) = exchange i at h
  exact rev_ne_self (exchange i) (by simpa only [exchange, Equiv.swap_apply_self] using h)

private theorem turnPartner_left {n k : Nat} (bound : k + 1 < n) :
    turnPartner bound (leftEnd n k bound) = rightEnd n k bound := by
  rcases ends_distinct bound with ⟨hlr, _, _, _⟩
  simp [turnPartner, Equiv.swap_apply_of_ne_of_ne hlr (Ne.symm (rev_ne_self _))]

private theorem turnPartner_right_rev {n k : Nat} (bound : k + 1 < n) :
    turnPartner bound (rightEnd n k bound).rev = (leftEnd n k bound).rev := by
  rcases ends_distinct bound with ⟨_, _, _, hrev⟩
  simp [turnPartner, Equiv.swap_apply_of_ne_of_ne (rev_ne_self _) hrev.symm]

private theorem turnPartner_else {n k : Nat} (bound : k + 1 < n) (i : Fin (2 * n))
    (hl : i ≠ leftEnd n k bound) (hr : i ≠ rightEnd n k bound)
    (hl' : i ≠ (leftEnd n k bound).rev) (hr' : i ≠ (rightEnd n k bound).rev) :
    turnPartner bound i = i.rev := by
  have hrev_r : i.rev ≠ rightEnd n k bound := by
    intro equal
    exact hr' (by simpa using congrArg Fin.rev equal)
  have hrev_l : i.rev ≠ (leftEnd n k bound).rev := by
    simpa using hl
  rw [turnPartner, Equiv.swap_apply_of_ne_of_ne hr hl', Equiv.swap_apply_of_ne_of_ne hrev_r hrev_l]

private theorem turnPartner_right {n k : Nat} (bound : k + 1 < n) :
    turnPartner bound (rightEnd n k bound) = leftEnd n k bound :=
  turnPartner_left bound ▸ turnPartner_involutive bound (leftEnd n k bound)

private theorem turnPartner_left_rev {n k : Nat} (bound : k + 1 < n) :
    turnPartner bound (leftEnd n k bound).rev = (rightEnd n k bound).rev :=
  turnPartner_right_rev bound ▸ turnPartner_involutive bound (rightEnd n k bound).rev

private theorem turnPartner_cases {n k : Nat} (bound : k + 1 < n) (i : Fin (2 * n)) :
    turnPartner bound i = i.rev ∨ (turnPartner bound i).val + 1 = i.val ∨
    i.val + 1 = (turnPartner bound i).val := by
  have left := turnPartner_left bound
  have rightRev := turnPartner_right_rev bound
  have right := turnPartner_right bound
  have leftRev := turnPartner_left_rev bound
  by_cases hl : i = leftEnd n k bound
  · subst i
    exact Or.inr (Or.inr (by rw [left]; rfl))
  by_cases hr : i = rightEnd n k bound
  · subst i
    exact Or.inr (Or.inl (by rw [right]; rfl))
  by_cases hl' : i = (leftEnd n k bound).rev
  · subst i
    refine Or.inr (Or.inl ?_)
    rw [leftRev]
    simp only [Fin.val_rev, leftEnd, rightEnd]
    omega
  by_cases hr' : i = (rightEnd n k bound).rev
  · subst i
    refine Or.inr (Or.inr ?_)
    rw [rightRev]
    simp only [Fin.val_rev, leftEnd, rightEnd]
    omega
  exact Or.inl (turnPartner_else bound i hl hr hl' hr')

/-- Put a cap and cup on the adjacent columns \`k\`, \`k+1\` of \`n\` strands. -/
def turnback (n k : Nat) (bound : k + 1 < n) : BoundaryMatching (2 * n) where
  partner := turnPartner bound
  involutive := turnPartner_involutive bound
  fixedPointFree := turnPartner_fixedPointFree bound
  noncrossing := by
    intro i j a b hij hja hab hia hjb
    rcases turnPartner_cases bound i with hri | hi | hi
    · rcases turnPartner_cases bound j with hrj | hj | hj
      · exact (identity n).noncrossing i j a b hij hja hab (hri.symm.trans hia) (hrj.symm.trans hjb)
      · rw [hjb] at hj
        omega
      · rw [hjb] at hj
        omega
    · rw [hia] at hi
      omega
    · rw [hia] at hi
      omega

/-- The upper representative of a braid column in the cyclic boundary. -/
def topEndpoint {n : Nat} (i : Fin n) : Fin (2 * n) := ⟨i.val, by omega⟩

/-- The top cap of a turnback connects exactly the selected two columns. -/
theorem turnback_top_left (n k : Nat) (bound : k + 1 < n) :
    (turnback n k bound).partner (topEndpoint (⟨k, by omega⟩ : Fin n)) =
      topEndpoint (⟨k + 1, bound⟩ : Fin n) := turnPartner_left bound

/-- The bottom cup connects the reversed endpoints of the selected two columns. -/
theorem turnback_bottom_right (n k : Nat) (bound : k + 1 < n) :
    (turnback n k bound).partner (topEndpoint (⟨k + 1, bound⟩ : Fin n)).rev =
      (topEndpoint (⟨k, by omega⟩ : Fin n)).rev := turnPartner_right_rev bound

/-- The column of either the top or bottom endpoint of an annular strand. -/
def column {n : Nat} (i : Fin (2 * n)) : Fin n :=
  ⟨min i.val i.rev.val, by have := i.isLt; simp only [Fin.val_rev]; omega⟩

@[simp] theorem column_rev {n : Nat} (i : Fin (2 * n)) : column i.rev = column i := by
  apply Fin.ext
  simp [column, min_comm]

@[simp] theorem column_topEndpoint {n : Nat} (i : Fin n) : column (topEndpoint i) = i := by
  apply Fin.ext
  have := i.isLt
  simp only [column, topEndpoint, Fin.val_rev]
  omega

private theorem endpoint_or_rev {n : Nat} (i : Fin (2 * n)) :
    i = topEndpoint (column i) ∨ i.rev = topEndpoint (column i) := by
  by_cases h : i.val ≤ i.rev.val
  · left
    exact Fin.ext (min_eq_left h).symm
  · right
    exact Fin.ext (min_eq_right (Nat.le_of_not_ge h)).symm

private theorem connected_to_top {n : Nat} (matching : BoundaryMatching (2 * n)) (i : Fin (2 * n)) :
    Connected matching (identity n) i (topEndpoint (column i)) := by
  rcases endpoint_or_rev i with equal | reverse
  · rw [← equal]
    exact .refl i
  · exact .rel i _ (Or.inr reverse)

private theorem labels_eq_of_connected {n : Nat} {α : Type} {inside outside : BoundaryMatching n}
    (label : Fin n → α) (labelInside : ∀ i, label (inside.partner i) = label i)
    (labelOutside : ∀ i, label (outside.partner i) = label i) {i j : Fin n}
    (path : Connected inside outside i j) : label i = label j := by
  induction path with
  | rel i j edge =>
    rcases edge with edge | edge
    · exact (labelInside i).symm.trans (congrArg label edge)
    · exact (labelOutside i).symm.trans (congrArg label edge)
  | refl i => rfl
  | symm i j _ ih => exact ih.symm
  | trans i j k _ _ ih₁ ih₂ => exact ih₁.trans ih₂

/-- The annular closure of \`n\` vertical strands has \`n\` circles. -/
theorem loopCount_identity (n : Nat) : loopCount (identity n) (identity n) = n := by
  apply loopCount_of_colors (identity n) (identity n) column
  · exact fun i => ⟨topEndpoint i, column_topEndpoint i⟩
  · intro i j
    constructor
    · exact labels_eq_of_connected column column_rev column_rev
    · intro equal
      have hi := connected_to_top (identity n) i
      have hj := connected_to_top (identity n) j
      rw [equal] at hi
      exact .trans _ _ _ hi (.symm _ _ hj)

private def mergeColumns {n k : Nat} (bound : k + 1 < n) (i : Fin n) : Fin (n - 1) :=
  ⟨if i.val ≤ k then i.val else i.val - 1, by have := i.isLt; split <;> omega⟩

private theorem mergeColumns_onto {n k : Nat} (bound : k + 1 < n) :
    Function.Surjective (mergeColumns bound) := by
  intro i
  have hi := i.isLt
  by_cases h : i.val ≤ k
  · refine ⟨⟨i.val, by omega⟩, Fin.ext ?_⟩
    exact if_pos h
  · refine ⟨⟨i.val + 1, by omega⟩, Fin.ext ?_⟩
    change (if i.val + 1 ≤ k then i.val + 1 else i.val + 1 - 1) = i.val
    rw [if_neg (by omega), Nat.add_sub_cancel]

private theorem mergeColumns_fibers {n k : Nat} (bound : k + 1 < n) (i j : Fin n) :
    mergeColumns bound i = mergeColumns bound j ↔
      i = j ∨ (i.val = k ∧ j.val = k + 1) ∨ (i.val = k + 1 ∧ j.val = k) := by
  rw [← Fin.val_inj (a := mergeColumns bound i), ← Fin.val_inj (a := i)]
  change ((if i.val ≤ k then i.val else i.val - 1) = (if j.val ≤ k then j.val else j.val - 1)) ↔ _
  split_ifs <;> omega

private theorem column_leftEnd {n k : Nat} (bound : k + 1 < n) :
    (column (leftEnd n k bound)).val = k := by
  exact congrArg Fin.val (column_topEndpoint (⟨k, by omega⟩ : Fin n))

private theorem column_rightEnd {n k : Nat} (bound : k + 1 < n) :
    (column (rightEnd n k bound)).val = k + 1 := by
  exact congrArg Fin.val (column_topEndpoint (⟨k + 1, bound⟩ : Fin n))

private theorem mergeColumns_turnback {n k : Nat} (bound : k + 1 < n) (i : Fin (2 * n)) :
    mergeColumns bound (column (turnPartner bound i)) = mergeColumns bound (column i) := by
  have equal : mergeColumns bound (column (leftEnd n k bound)) =
      mergeColumns bound (column (rightEnd n k bound)) :=
    (mergeColumns_fibers bound _ _).mpr (.inr (.inl ⟨column_leftEnd bound, column_rightEnd bound⟩))
  by_cases hl : i = leftEnd n k bound
  · subst i
    rwa [turnPartner_left, eq_comm]
  by_cases hr : i = rightEnd n k bound
  · subst i
    rwa [turnPartner_right]
  by_cases hl' : i = (leftEnd n k bound).rev
  · subst i
    rwa [turnPartner_left_rev, column_rev, column_rev, eq_comm]
  by_cases hr' : i = (rightEnd n k bound).rev
  · subst i
    rwa [turnPartner_right_rev, column_rev, column_rev]
  rw [turnPartner_else bound i hl hr hl' hr', column_rev]

private theorem connected_top_merged {n k : Nat} (bound : k + 1 < n) (i j : Fin n)
    (equal : mergeColumns bound i = mergeColumns bound j) :
    Connected (turnback n k bound) (identity n) (topEndpoint i) (topEndpoint j) := by
  rcases (mergeColumns_fibers bound i j).mp equal with equal | ⟨hi, hj⟩ | ⟨hi, hj⟩
  · subst j
    exact .refl _
  · rw [show topEndpoint i = leftEnd n k bound from Fin.ext hi,
      show topEndpoint j = rightEnd n k bound from Fin.ext hj]
    exact .rel _ _ (Or.inl (turnPartner_left bound))
  · rw [show topEndpoint i = rightEnd n k bound from Fin.ext hi,
      show topEndpoint j = leftEnd n k bound from Fin.ext hj]
    exact .rel _ _ (Or.inl (turnPartner_right bound))

/-- A turnback joins exactly the two adjacent circles of the vertical closure. -/
theorem loopCount_turnback (n k : Nat) (bound : k + 1 < n) :
    loopCount (turnback n k bound) (identity n) = n - 1 := by
  apply loopCount_of_colors (turnback n k bound) (identity n) (fun i => mergeColumns bound (column i))
  · intro i
    obtain ⟨j, hj⟩ := mergeColumns_onto bound i
    refine ⟨topEndpoint j, ?_⟩
    change mergeColumns bound (column (topEndpoint j)) = i
    rwa [column_topEndpoint]
  · intro i j
    constructor
    · exact labels_eq_of_connected (inside := turnback n k bound) (outside := identity n)
        (fun i => mergeColumns bound (column i)) (mergeColumns_turnback bound)
        (fun i => congrArg (mergeColumns bound) (column_rev i))
    · intro equal
      exact .trans _ _ _ (connected_to_top (turnback n k bound) i)
        (.trans _ _ _ (connected_top_merged bound _ _ equal) (.symm _ _ (connected_to_top (turnback n k bound) j)))

/-- The normalized bracket of the vertical closure on \`n + 1\` strands. -/
theorem closeBasis_identity {R : Type} [CommRing R] (δ : R) (n : Nat) :
    closeBasis δ (identity (n + 1)) (identity (n + 1)) = δ ^ n := by
  rw [closeBasis, loopCount_identity, Nat.add_sub_cancel]

/-- The normalized annular closure weight of a single turnback on \`n + 1\` strands. -/
theorem closeBasis_turnback {R : Type} [CommRing R] (δ : R) (n k : Nat) (bound : k + 1 < n + 1) :
    closeBasis δ (turnback (n + 1) k bound) (identity (n + 1)) = δ ^ (n - 1) := by
  rw [closeBasis, loopCount_turnback, Nat.add_sub_cancel]

example : identity 2 = Tangle.through := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> rfl

example : turnback 2 0 (by decide) = Tangle.turn := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> decide

end KnotLab.BraidMatching
`;export{e as default};