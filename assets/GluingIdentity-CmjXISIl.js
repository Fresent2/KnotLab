var e=`import KnotLab.GluingClosure

/-! # Compressing an identity layer
The upper matching is an arbitrary-width bundle of straight strands. Each of
its endpoints can be projected to a lower endpoint along a through-and-seam path.
This realizes the lower matching on the exposed boundary of the stack.
-/

namespace KnotLab.Gluing

open Tangle

private def collapseIdentity {n k : Nat} : StackVertex n n k → Fin (n + k)
  | .inr j => j
  | .inl i => Fin.addCases (fun j => Fin.castAdd k j) (fun j => Fin.castAdd k j.rev) i

private theorem collapse_outer {n k : Nat} (i : Fin (n + k)) :
    collapseIdentity (outer (m := n) (n := n) (k := k) i) = i := by
  refine Fin.addCases (fun j => ?_) (fun j => ?_) i
  · simp [outer, collapseIdentity]
  · simp [outer, collapseIdentity, Fin.addCases_right]

private theorem reverse_top {n : Nat} (i : Fin n) :
    (Fin.castAdd n i).rev = Fin.natAdd n i.rev := by
  rw [Fin.rev_castAdd]
  exact Fin.ext (Nat.add_comm _ _)

private theorem reverse_bottom {n : Nat} (i : Fin n) :
    (Fin.natAdd n i).rev = Fin.castAdd n i.rev := by
  have equal := congrArg Fin.rev (reverse_top i.rev)
  simpa only [Fin.rev_rev] using equal.symm

private theorem collapse_reverse {n k : Nat} (i : Fin (n + n)) :
    collapseIdentity (k := k) (.inl i.rev) = collapseIdentity (.inl i) := by
  refine Fin.addCases (fun j => ?_) (fun j => ?_) i
  · rw [reverse_top]
    simp only [collapseIdentity, Fin.addCases_left, Fin.addCases_right, Fin.rev_rev]
  · rw [reverse_bottom]
    simp only [collapseIdentity, Fin.addCases_left, Fin.addCases_right]

private theorem collapse_seam {n k : Nat} (v w : StackVertex n n k) (h : seamMate v = some w) :
    collapseIdentity v = collapseIdentity w := by
  cases v with
  | inl i =>
    refine Fin.addCases (fun j hj => ?_) (fun j hj => ?_) i h
    · simp [seamMate] at hj
    · have same : seamLower (m := n) (k := k) j.rev = w := by
        simpa only [seamMate, Fin.addCases_right, Option.some.injEq] using hj
      rw [← same]
      simp only [collapseIdentity, seamLower, Fin.addCases_right]
  | inr i =>
    refine Fin.addCases (fun j hj => ?_) (fun j hj => ?_) i h
    · have same : seamUpper (m := n) (k := k) j = w := by simpa [seamMate] using hj
      rw [← same]
      simp only [collapseIdentity, seamUpper, Fin.addCases_right, Fin.rev_rev]
    · simp [seamMate, Fin.addCases_right] at hj

private theorem connects_collapse {n k : Nat} (upper : BoundaryMatching (n + n))
    (lower : BoundaryMatching (n + k)) (vertical : upper.partner = Fin.rev) (v : StackVertex n n k) :
    (stackSetoid upper lower).r v (.inr (collapseIdentity v)) := by
  cases v with
  | inr i => exact (stackSetoid upper lower).refl _
  | inl i =>
    refine Fin.addCases (fun j => ?_) (fun j => ?_) i
    · have crossing : (stackSetoid upper lower).r (.inl (Fin.castAdd n j)) (seamUpper j) := by
        exact .rel _ _ (.inl (by simp [stackPartner, seamUpper, vertical, reverse_top]))
      exact (stackSetoid upper lower).trans crossing (.rel _ _ (.inr (by
        simp only [collapseIdentity, Fin.addCases_left]
        exact seamMate_seamUpper (m := n) (k := k) j)))
    · exact .rel _ _ (.inr (by simp only [seamMate, collapseIdentity, seamLower, Fin.addCases_right]))

private def pairSetoid {n : Nat} (p : BoundaryMatching n) : Setoid (Fin n) where
  r a b := a = b ∨ p.partner a = b
  iseqv := by
    refine ⟨fun a => .inl rfl, ?_, ?_⟩
    · intro a b h
      rcases h with rfl | h
      · exact .inl rfl
      · exact .inr (h ▸ p.involutive a)
    · intro a b c hab hbc
      rcases hab with rfl | hab
      · exact hbc
      · rcases hbc with rfl | hbc
        · exact .inr hab
        · exact .inl (by rw [← hbc, ← hab, p.involutive a])

private theorem identityAbove_connected_iff {n k : Nat} (upper : BoundaryMatching (n + n))
    (lower : BoundaryMatching (n + k)) (vertical : upper.partner = Fin.rev) (v w : StackVertex n n k) :
    (stackSetoid upper lower).r v w ↔ (pairSetoid lower).r (collapseIdentity v) (collapseIdentity w) := by
  constructor
  · intro h
    change Relation.EqvGen (fun a b => stackPartner upper lower a = b ∨ seamMate a = some b) v w at h
    induction h with
    | rel a b h =>
      rcases h with rfl | seam
      · cases a with
        | inl i => exact .inl (by simpa [stackPartner, vertical] using (collapse_reverse (k := k) i).symm)
        | inr i => exact .inr rfl
      · exact .inl (collapse_seam a b seam)
    | refl a => exact (pairSetoid lower).refl _
    | symm a b _ ih => exact (pairSetoid lower).symm ih
    | trans a b c _ _ hab hbc => exact (pairSetoid lower).trans hab hbc
  · intro h
    have across : (stackSetoid upper lower).r (.inr (collapseIdentity v)) (.inr (collapseIdentity w)) := by
      rcases h with same | partner
      · rw [same]
      · exact .rel _ _ (.inl (congrArg Sum.inr partner))
    exact (stackSetoid upper lower).trans (connects_collapse upper lower vertical v)
      ((stackSetoid upper lower).trans across ((stackSetoid upper lower).symm (connects_collapse upper lower vertical w)))

/-- Stacking vertical strands above a matching leaves that matching on the exposed boundary. -/
theorem identityAbove_represents {n k : Nat} (upper : BoundaryMatching (n + n))
    (lower : BoundaryMatching (n + k)) (vertical : upper.partner = Fin.rev) :
    RepresentsBoundary (boundarySetoid upper lower) lower := by
  intro i j
  change (stackSetoid upper lower).r (outer i) (outer j) ↔ _
  simp only [identityAbove_connected_iff upper lower vertical, collapse_outer, pairSetoid]

/-- A vertical identity layer creates no components disjoint from the exposed boundary. -/
theorem identityAbove_noInternal {n k : Nat} (upper : BoundaryMatching (n + n))
    (lower : BoundaryMatching (n + k)) (vertical : upper.partner = Fin.rev) :
    IsEmpty (InternalComponents (stackSetoid upper lower) outer) := by
  refine ⟨fun inner => inner.property ?_⟩
  obtain ⟨v, hv⟩ := Quotient.exists_rep inner.val
  refine ⟨collapseIdentity v, ?_⟩
  rw [← hv]
  exact Quotient.sound ((identityAbove_connected_iff upper lower vertical _ _).mpr (.inl (collapse_outer _)))

/-- In an arbitrary-width closed stack, an upper identity layer leaves the loop weight unchanged. -/
theorem identityAbove_closedWeight {R : Type} [Monoid R] {n k : Nat} (δ : R)
    (upper : BoundaryMatching (n + n)) (lower outside : BoundaryMatching (n + k))
    (vertical : upper.partner = Fin.rev) (nonempty : 0 < n + k) :
    δ ^ (Nat.card (Quotient (closeSetoid (stackSetoid upper lower) outer
      (fun i j => outside.partner i = j))) - 1) = δ ^ (loopCount lower outside - 1) := by
  letI := identityAbove_noInternal upper lower vertical
  rw [stackClosedWeight_eq δ upper lower lower outside nonempty (identityAbove_represents upper lower vertical),
    Nat.card_of_isEmpty, pow_zero, one_mul]

end KnotLab.Gluing
`;export{e as default};