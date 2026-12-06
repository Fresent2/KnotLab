var e=`import KnotLab.Gluing

/-! # Compressing a matched boundary across one new seam
Identifying two endpoints merges their two existing classes. On the retained
endpoints this is either a new partner pair or the removal of a closed circle.
-/

namespace KnotLab.Gluing

open Tangle

/-- Add a single edge between \`a\` and \`b\` to an existing partition. Its class is the union
of the old classes of \`a\` and \`b\`. All other classes are unchanged. -/
theorem addPair_iff {V : Type} (s : Setoid V) (a b i j : V) :
    Relation.EqvGen (fun v w => s.r v w ∨ (v = a ∧ w = b)) i j ↔
      s.r i j ∨ ((s.r i a ∨ s.r i b) ∧ (s.r j a ∨ s.r j b)) := by
  constructor
  · intro h
    induction h with
    | rel v w h =>
      rcases h with h | ⟨rfl, rfl⟩
      · exact .inl h
      · exact .inr ⟨.inl (s.refl _), .inr (s.refl _)⟩
    | refl v => exact .inl (s.refl v)
    | symm v w _ ih => exact ih.elim (fun h => .inl (s.symm h)) (fun h => .inr h.symm)
    | trans v w z _ _ ih₁ ih₂ =>
      rcases ih₁ with h | ⟨hv, hw⟩ <;> rcases ih₂ with g | ⟨hw', hz⟩
      · exact .inl (s.trans h g)
      · exact .inr ⟨hw'.imp (s.trans h) (s.trans h), hz⟩
      · exact .inr ⟨hv, hw.imp (s.trans (s.symm g)) (s.trans (s.symm g))⟩
      · exact .inr ⟨hv, hz⟩
  · intro h
    let r := fun v w => s.r v w ∨ (v = a ∧ w = b)
    have old {v w} (h : s.r v w) : Relation.EqvGen r v w := .rel _ _ (.inl h)
    have newEdge : Relation.EqvGen r a b := .rel _ _ (.inr ⟨rfl, rfl⟩)
    rcases h with h | ⟨hi, hj⟩
    · exact old h
    · have toA {v} (h : s.r v a ∨ s.r v b) : Relation.EqvGen r v a :=
        h.elim old fun hb => .trans _ _ _ (old hb) (.symm _ _ newEdge)
      exact .trans _ _ _ (toA hi) (.symm _ _ (toA hj))

/-- The equivalence relation for paths using a single matching consists of its pairs. -/
def matchingSetoid {n : Nat} (p : BoundaryMatching n) : Setoid (Fin n) where
  r i j := i = j ∨ p.partner i = j
  iseqv := by
    refine ⟨fun _ => .inl rfl, ?_, ?_⟩
    · rintro i j (rfl | h)
      · exact .inl rfl
      · exact .inr (by rw [← h, p.involutive])
    · rintro i j k (rfl | rfl) (rfl | h)
      · exact .inl rfl
      · exact .inr h
      · exact .inr rfl
      · exact .inl (h ▸ (p.involutive i).symm)

/-- On the retained endpoints, a new seam can only join the old partners of its ends. -/
theorem addPair_matching_iff {n : Nat} (p : BoundaryMatching n) (a b i j : Fin n)
    (hia : i ≠ a) (hib : i ≠ b) (hja : j ≠ a) (hjb : j ≠ b) :
    Relation.EqvGen (fun v w => (matchingSetoid p).r v w ∨ (v = a ∧ w = b)) i j ↔
      i = j ∨ p.partner i = j ∨ (p.partner i = a ∧ p.partner j = b) ∨
        (p.partner i = b ∧ p.partner j = a) := by
  rw [addPair_iff]
  simp only [matchingSetoid, hia, hib, hja, hjb, false_or]
  constructor
  · rintro (h | ⟨hi | hi, hj | hj⟩)
    · exact h.elim Or.inl (fun h => .inr (.inl h))
    · exact .inl (p.involutive.injective (hi.trans hj.symm))
    · exact .inr (.inr (.inl ⟨hi, hj⟩))
    · exact .inr (.inr (.inr ⟨hi, hj⟩))
    · exact .inl (p.involutive.injective (hi.trans hj.symm))
  · rintro (h | h | h | h)
    · exact .inl (.inl h)
    · exact .inl (.inr h)
    · exact .inr ⟨.inl h.1, .inr h.2⟩
    · exact .inr ⟨.inr h.1, .inl h.2⟩

end KnotLab.Gluing
`;export{e as default};