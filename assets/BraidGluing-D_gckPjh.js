var e=`import KnotLab.BraidMatching
import KnotLab.GluingClosure

/-! # Adjacent turnbacks under vertical gluing

Two copies of the turnback on the same adjacent columns retain their outer cap
and cup and all spectator strands. Their two touching bent arcs and two seam
edges form one internal circle.
-/

namespace KnotLab.BraidGluing

open Tangle Gluing

private def doubleCast (n : Nat) : Fin (n + n) ≃ Fin (2 * n) :=
  finCongr (by omega)

/-- The adjacent turnback in the sum-indexed boundary convention of vertical gluing. -/
def turnbackLayer (n k : Nat) (bound : k + 1 < n) : BoundaryMatching (n + n) where
  partner i := (doubleCast n).symm ((BraidMatching.turnback n k bound).partner (doubleCast n i))
  involutive i := by
    dsimp only
    rw [Equiv.apply_symm_apply, (BraidMatching.turnback n k bound).involutive, Equiv.symm_apply_apply]
  fixedPointFree i := by
    intro h
    exact (BraidMatching.turnback n k bound).fixedPointFree (doubleCast n i)
      (by simpa only [Equiv.apply_symm_apply] using congrArg (doubleCast n) h)
  noncrossing := by
    intro i j a b hij hja hab hia hjb
    apply (BraidMatching.turnback n k bound).noncrossing
      (doubleCast n i) (doubleCast n j) (doubleCast n a) (doubleCast n b) hij hja hab
    · simpa only [Equiv.apply_symm_apply] using congrArg (doubleCast n) hia
    · simpa only [Equiv.apply_symm_apply] using congrArg (doubleCast n) hjb

/-- Closing an adjacent turnback against the through matching joins exactly two of the strands. -/
theorem turnbackLayer_loopCount (n k : Nat) (bound : k + 1 < n) (outside : BoundaryMatching (n + n))
    (through : ∀ i, outside.partner i = i.rev) : loopCount (turnbackLayer n k bound) outside = n - 1 := by
  rw [loopCount_of_equiv (doubleCast n) _ _ (BraidMatching.turnback n k bound) (BraidMatching.identity n)]
  · exact BraidMatching.loopCount_turnback n k bound
  · intro i
    simp only [turnbackLayer, Equiv.apply_symm_apply]
  · intro i
    rw [through]
    apply Fin.ext
    simp only [BraidMatching.identity, Fin.val_rev]
    change n + n - (i.val + 1) = 2 * n - (i.val + 1)
    omega

private abbrev leftCol {n k : Nat} (bound : k + 1 < n) : Fin n := ⟨k, by omega⟩
private abbrev rightCol {n k : Nat} (bound : k + 1 < n) : Fin n := ⟨k + 1, bound⟩

private abbrev top {n : Nat} (i : Fin n) : Fin (n + n) := Fin.castAdd n i
private abbrev bottom {n : Nat} (i : Fin n) : Fin (n + n) := Fin.natAdd n i.rev

private theorem cast_top {n : Nat} (i : Fin n) :
    doubleCast n (top i) = BraidMatching.topEndpoint i := rfl

private theorem cast_bottom {n : Nat} (i : Fin n) :
    doubleCast n (bottom i) = (BraidMatching.topEndpoint i).rev := by
  apply Fin.ext
  have := i.isLt
  change n + (n - (i.val + 1)) = 2 * n - (i.val + 1)
  omega

private theorem top_left {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (top (leftCol h)) = top (rightCol h) := by
  apply (doubleCast n).injective
  simp only [turnbackLayer, Equiv.apply_symm_apply, cast_top]
  exact BraidMatching.turnback_top_left n k h

private theorem top_right {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (top (rightCol h)) = top (leftCol h) :=
  top_left h ▸ (turnbackLayer n k h).involutive (top (leftCol h))

private theorem bottom_right {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (bottom (rightCol h)) = bottom (leftCol h) := by
  apply (doubleCast n).injective
  simp only [turnbackLayer, Equiv.apply_symm_apply, cast_bottom]
  exact BraidMatching.turnback_bottom_right n k h

private theorem bottom_left {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (bottom (leftCol h)) = bottom (rightCol h) :=
  bottom_right h ▸ (turnbackLayer n k h).involutive (bottom (rightCol h))

/-- The cap of the adjacent turnback joins the two selected input columns. -/
theorem turnbackLayer_inputs {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (Fin.castAdd n (⟨k, by omega⟩ : Fin n)) =
      Fin.castAdd n (⟨k + 1, h⟩ : Fin n) :=
  top_left h

/-- The cup of the adjacent turnback joins the two selected output columns. -/
theorem turnbackLayer_outputs {n k : Nat} (h : k + 1 < n) :
    (turnbackLayer n k h).partner (Fin.natAdd n (⟨k + 1, h⟩ : Fin n).rev) =
      Fin.natAdd n (⟨k, by omega⟩ : Fin n).rev :=
  bottom_right h

private theorem topEndpoint_injective {n : Nat} : Function.Injective (@BraidMatching.topEndpoint n) :=
  fun _ _ h => Fin.ext (congrArg (fun i : Fin (2 * n) => i.val) h)

private theorem topEndpoint_ne_rev {n : Nat} (i j : Fin n) :
    BraidMatching.topEndpoint i ≠ (BraidMatching.topEndpoint j).rev := by
  intro h
  have hi := i.isLt
  have hj := j.isLt
  have vals := congrArg Fin.val h
  simp only [BraidMatching.topEndpoint, Fin.val_rev] at vals
  omega

private theorem top_spectator {n k : Nat} (h : k + 1 < n) (i : Fin n)
    (notLeft : i ≠ leftCol h) (notRight : i ≠ rightCol h) :
    (turnbackLayer n k h).partner (top i) = bottom i := by
  apply (doubleCast n).injective
  simp only [turnbackLayer, Equiv.apply_symm_apply, cast_top, cast_bottom]
  let p := BraidMatching.topEndpoint i
  let a := BraidMatching.topEndpoint (rightCol h)
  let b := (BraidMatching.topEndpoint (leftCol h)).rev
  change Equiv.swap a b (Equiv.swap a b p).rev = p.rev
  have hpa : p ≠ a := fun eq => notRight (topEndpoint_injective eq)
  have hpb : p ≠ b := topEndpoint_ne_rev i (leftCol h)
  have hpra : p.rev ≠ a := (topEndpoint_ne_rev (rightCol h) i).symm
  have hprb : p.rev ≠ b := fun eq => notLeft (topEndpoint_injective (Fin.rev_injective eq))
  rw [Equiv.swap_apply_of_ne_of_ne hpa hpb, Equiv.swap_apply_of_ne_of_ne hpra hprb]

private theorem bottom_spectator {n k : Nat} (h : k + 1 < n) (i : Fin n)
    (notLeft : i ≠ leftCol h) (notRight : i ≠ rightCol h) :
    (turnbackLayer n k h).partner (bottom i) = top i :=
  top_spectator h i notLeft notRight ▸ (turnbackLayer n k h).involutive (top i)

/-- Every column outside the adjacent turnback is connected straight through. -/
theorem turnbackLayer_throughOutside {n k : Nat} (h : k + 1 < n) (i : Fin n)
    (notLeft : i.val ≠ k) (notRight : i.val ≠ k + 1) :
    (turnbackLayer n k h).partner (Fin.castAdd n i) = Fin.natAdd n i.rev :=
  top_spectator h i (fun equal => notLeft (congrArg Fin.val equal))
    (fun equal => notRight (congrArg Fin.val equal))

private abbrev turnStack {n k : Nat} (h : k + 1 < n) : Setoid (StackVertex n n n) :=
  stackSetoid (turnbackLayer n k h) (turnbackLayer n k h)

private abbrev upperEnd {n : Nat} (i : Fin n) : StackVertex n n n := outer (top i)
private abbrev lowerEnd {n : Nat} (i : Fin n) : StackVertex n n n := outer (bottom i)

private theorem upperEnd_eq {n : Nat} (i : Fin n) :
    upperEnd i = .inl (top i) := by simp only [upperEnd, outer, top, Fin.addCases_left]

private theorem lowerEnd_eq {n : Nat} (i : Fin n) :
    lowerEnd i = .inr (bottom i) := by simp only [lowerEnd, outer, bottom, Fin.addCases_right]

private theorem stackCases {n : Nat} {P : StackVertex n n n → Prop}
    (upper : ∀ i, P (upperEnd i)) (innerUpper : ∀ i, P (seamUpper i))
    (innerLower : ∀ i, P (seamLower i)) (lower : ∀ i, P (lowerEnd i)) : ∀ v, P v := by
  intro v
  cases v with
  | inl i =>
    refine Fin.addCases (fun j => ?_) (fun j => ?_) i
    · simpa only [upperEnd_eq] using upper j
    · simpa [seamUpper] using innerUpper j.rev
  | inr i =>
    refine Fin.addCases (fun j => ?_) (fun j => ?_) i
    · exact innerLower j
    · simpa only [lowerEnd_eq, bottom, Fin.rev_rev] using lower j.rev

private def seamImage {n k : Nat} (h : k + 1 < n) (i : Fin n) : Option (Fin (n + n)) :=
  if i = leftCol h ∨ i = rightCol h then none else some (top i)

private def collapse {n k : Nat} (h : k + 1 < n) : StackVertex n n n → Option (Fin (n + n))
  | .inl i => Fin.addCases (fun j => some (top j)) (fun j => seamImage h j.rev) i
  | .inr i => Fin.addCases (seamImage h) (fun j => some (Fin.natAdd n j)) i

@[simp] private theorem collapse_upperEnd {n k : Nat} (h : k + 1 < n) (i : Fin n) :
    collapse h (upperEnd i) = some (top i) := by simp [collapse, upperEnd, outer]

@[simp] private theorem collapse_lowerEnd {n k : Nat} (h : k + 1 < n) (i : Fin n) :
    collapse h (lowerEnd i) = some (bottom i) := by
  simp only [collapse, lowerEnd, bottom, outer, Fin.addCases_right]

@[simp] private theorem collapse_seamUpper {n k : Nat} (h : k + 1 < n) (i : Fin n) :
    collapse h (seamUpper i) = seamImage h i := by
  simp only [collapse, seamUpper, Fin.addCases_right, Fin.rev_rev]

@[simp] private theorem collapse_seamLower {n k : Nat} (h : k + 1 < n) (i : Fin n) :
    collapse h (seamLower i) = seamImage h i := by simp [collapse, seamLower]

@[simp] private theorem collapse_outer {n k : Nat} (h : k + 1 < n) (i : Fin (n + n)) :
    collapse h (outer i) = some i := by
  refine Fin.addCases (fun j => collapse_upperEnd h j) (fun j => ?_) i
  simpa only [lowerEnd, bottom, Fin.rev_rev] using collapse_lowerEnd h j.rev

private def pairRelation {n : Nat} (p : BoundaryMatching n) :
    Option (Fin n) → Option (Fin n) → Prop
  | some i, some j => i = j ∨ p.partner i = j
  | none, none => True
  | _, _ => False

private def pairSetoid {n : Nat} (p : BoundaryMatching n) : Setoid (Option (Fin n)) where
  r := pairRelation p
  iseqv := by
    refine ⟨?_, ?_, ?_⟩
    · intro a
      cases a
      · trivial
      · exact Or.inl rfl
    · intro a b hab
      cases a with
      | none => cases b <;> exact hab
      | some a =>
        cases b with
        | none => exact hab
        | some b =>
          rcases hab with rfl | partner
          · exact Or.inl rfl
          · exact Or.inr (partner ▸ p.involutive a)
    · intro a b c hab hbc
      cases a <;> cases b <;> cases c <;> try first | contradiction | trivial
      rename_i a b c
      rcases hab with rfl | hab
      · exact hbc
      · rcases hbc with rfl | hbc
        · exact Or.inr hab
        · exact Or.inl (by rw [← hbc, ← hab, p.involutive a])

private theorem preservesPartner {n k : Nat} (h : k + 1 < n) (v : StackVertex n n n) :
    (pairSetoid (turnbackLayer n k h)).r (collapse h v)
      (collapse h (stackPartner (turnbackLayer n k h) (turnbackLayer n k h) v)) := by
  refine stackCases (P := fun x => (pairSetoid (turnbackLayer n k h)).r (collapse h x)
    (collapse h (stackPartner (turnbackLayer n k h) (turnbackLayer n k h) x)))
    (fun i => ?_) (fun i => ?_) (fun i => ?_) (fun i => ?_) v
  · simp only [collapse_upperEnd]
    by_cases hl : i = leftCol h
    · subst i
      rw [show stackPartner _ _ (upperEnd (leftCol h)) = upperEnd (rightCol h) by
        simp only [upperEnd_eq, stackPartner, top_left], collapse_upperEnd]
      exact Or.inr (top_left h)
    by_cases hr : i = rightCol h
    · subst i
      rw [show stackPartner _ _ (upperEnd (rightCol h)) = upperEnd (leftCol h) by
        simp only [upperEnd_eq, stackPartner, top_right], collapse_upperEnd]
      exact Or.inr (top_right h)
    rw [show stackPartner _ _ (upperEnd i) = seamUpper i by
      simp only [upperEnd_eq, stackPartner, top_spectator h i hl hr, seamUpper]]
    rw [collapse_seamUpper, seamImage, if_neg (by simp [hl, hr])]
  · simp only [collapse_seamUpper]
    by_cases hl : i = leftCol h
    · subst i
      rw [show stackPartner _ _ (seamUpper (leftCol h)) = seamUpper (rightCol h) by
        simp only [stackPartner, seamUpper, bottom_left]]
      simp [seamImage, pairSetoid, pairRelation]
    by_cases hr : i = rightCol h
    · subst i
      rw [show stackPartner _ _ (seamUpper (rightCol h)) = seamUpper (leftCol h) by
        simp only [stackPartner, seamUpper, bottom_right]]
      simp [seamImage, pairSetoid, pairRelation]
    rw [show stackPartner _ _ (seamUpper i) = upperEnd i by
      simp only [upperEnd_eq, stackPartner, seamUpper, bottom_spectator h i hl hr]]
    rw [collapse_upperEnd, seamImage, if_neg (by simp [hl, hr])]
  · simp only [collapse_seamLower]
    by_cases hl : i = leftCol h
    · subst i
      rw [show stackPartner _ _ (seamLower (leftCol h)) = seamLower (rightCol h) by
        simp only [stackPartner, seamLower, top_left]]
      simp [seamImage, pairSetoid, pairRelation]
    by_cases hr : i = rightCol h
    · subst i
      rw [show stackPartner _ _ (seamLower (rightCol h)) = seamLower (leftCol h) by
        simp only [stackPartner, seamLower, top_right]]
      simp [seamImage, pairSetoid, pairRelation]
    rw [show stackPartner _ _ (seamLower i) = lowerEnd i by
      simp only [lowerEnd_eq, stackPartner, seamLower, top_spectator h i hl hr]]
    rw [collapse_lowerEnd, seamImage, if_neg (by simp [hl, hr])]
    exact Or.inr (top_spectator h i hl hr)
  · simp only [collapse_lowerEnd]
    by_cases hl : i = leftCol h
    · subst i
      rw [show stackPartner _ _ (lowerEnd (leftCol h)) = lowerEnd (rightCol h) by
        simp only [lowerEnd_eq, stackPartner, bottom_left], collapse_lowerEnd]
      exact Or.inr (bottom_left h)
    by_cases hr : i = rightCol h
    · subst i
      rw [show stackPartner _ _ (lowerEnd (rightCol h)) = lowerEnd (leftCol h) by
        simp only [lowerEnd_eq, stackPartner, bottom_right], collapse_lowerEnd]
      exact Or.inr (bottom_right h)
    rw [show stackPartner _ _ (lowerEnd i) = seamLower i by
      simp only [lowerEnd_eq, stackPartner, seamLower, bottom_spectator h i hl hr]]
    rw [collapse_seamLower, seamImage, if_neg (by simp [hl, hr])]
    exact Or.inr (bottom_spectator h i hl hr)

private theorem preservesSeam {n k : Nat} (h : k + 1 < n) (v w : StackVertex n n n)
    (mate : seamMate v = some w) : collapse h v = collapse h w := by
  refine stackCases (P := fun x => seamMate x = some w → collapse h x = collapse h w)
    (fun i hm => ?_) (fun i hm => ?_) (fun i hm => ?_) (fun i hm => ?_) v mate
  · simp only [upperEnd_eq, seamMate, top, Fin.addCases_left, reduceCtorEq] at hm
  · have equal : seamLower i = w := by simpa only [seamMate_seamUpper, Option.some.injEq] using hm
    simp [← equal]
  · have equal : seamUpper i = w := by simpa only [seamMate_seamLower, Option.some.injEq] using hm
    simp [← equal]
  · simp only [lowerEnd_eq, seamMate, bottom, Fin.addCases_right, reduceCtorEq] at hm

private theorem collapse_related {n k : Nat} (h : k + 1 < n) {v w : StackVertex n n n}
    (same : (turnStack h).r v w) :
    (pairSetoid (turnbackLayer n k h)).r (collapse h v) (collapse h w) := by
  induction same with
  | rel v w step =>
    rcases step with rfl | step
    · exact preservesPartner h v
    · rw [preservesSeam h v w step]
  | refl v => exact (pairSetoid _).refl _
  | symm v w _ ih => exact (pairSetoid _).symm ih
  | trans v w z _ _ ihv ihw => exact (pairSetoid _).trans ihv ihw

private theorem followingPartner {n k : Nat} (h : k + 1 < n) (v : StackVertex n n n) :
    (turnStack h).r v (stackPartner (turnbackLayer n k h) (turnbackLayer n k h) v) :=
  .rel _ _ (.inl rfl)

private theorem followingSeam {n k : Nat} (h : k + 1 < n) (i : Fin n) :
    (turnStack h).r (seamUpper i) (seamLower i) :=
  .rel _ _ (.inr (seamMate_seamUpper i))

private theorem spectatorToTop {n k : Nat} (h : k + 1 < n) (i : Fin n)
    (hl : i ≠ leftCol h) (hr : i ≠ rightCol h) :
    (turnStack h).r (seamUpper i) (upperEnd i) := by
  simpa only [stackPartner, seamUpper, upperEnd_eq, bottom_spectator h i hl hr]
    using followingPartner h (seamUpper i)

private theorem spectatorToBottom {n k : Nat} (h : k + 1 < n) (i : Fin n)
    (hl : i ≠ leftCol h) (hr : i ≠ rightCol h) :
    (turnStack h).r (seamLower i) (lowerEnd i) := by
  simpa only [stackPartner, seamLower, lowerEnd_eq, top_spectator h i hl hr]
    using followingPartner h (seamLower i)

private theorem rightSeamToLeft {n k : Nat} (h : k + 1 < n) :
    (turnStack h).r (seamUpper (rightCol h)) (seamUpper (leftCol h)) := by
  simpa only [stackPartner, seamUpper, bottom_right] using followingPartner h (seamUpper (rightCol h))

private theorem connectsRepresentative {n k : Nat} (h : k + 1 < n) (v : StackVertex n n n) :
    (turnStack h).r v ((collapse h v).elim (seamUpper (leftCol h)) outer) := by
  refine stackCases (P := fun x => (turnStack h).r x ((collapse h x).elim (seamUpper (leftCol h)) outer))
    (fun i => ?_) (fun i => ?_) (fun i => ?_) (fun i => ?_) v
  · simp only [collapse_upperEnd, Option.elim]
    exact (turnStack h).refl _
  · simp only [collapse_seamUpper]
    by_cases hl : i = leftCol h
    · subst i
      simp only [seamImage, true_or, if_true, Option.elim]
      exact (turnStack h).refl _
    by_cases hr : i = rightCol h
    · subst i
      simpa [seamImage] using rightSeamToLeft h
    · simpa [seamImage, hl, hr] using spectatorToTop h i hl hr
  · simp only [collapse_seamLower]
    by_cases hl : i = leftCol h
    · subst i
      simpa [seamImage] using (turnStack h).symm (followingSeam h (leftCol h))
    by_cases hr : i = rightCol h
    · subst i
      simpa [seamImage] using
        (turnStack h).trans ((turnStack h).symm (followingSeam h (rightCol h))) (rightSeamToLeft h)
    · simpa [seamImage, hl, hr] using
        (turnStack h).trans ((turnStack h).symm (followingSeam h i)) (spectatorToTop h i hl hr)
  · simp only [collapse_lowerEnd, Option.elim]
    exact (turnStack h).refl _

private theorem connectsOuterPartner {n k : Nat} (h : k + 1 < n) (i : Fin (n + n)) :
    (turnStack h).r (outer i) (outer ((turnbackLayer n k h).partner i)) := by
  have across (j : Fin n) (hl : j ≠ leftCol h) (hr : j ≠ rightCol h) :
      (turnStack h).r (upperEnd j) (lowerEnd j) :=
    (turnStack h).trans ((turnStack h).symm (spectatorToTop h j hl hr))
      ((turnStack h).trans (followingSeam h j) (spectatorToBottom h j hl hr))
  refine Fin.addCases (fun j => ?_) (fun j => ?_) i
  · by_cases hl : j = leftCol h
    · subst j
      rw [top_left h]
      simpa only [upperEnd_eq, stackPartner, top_left] using followingPartner h (upperEnd (leftCol h))
    by_cases hr : j = rightCol h
    · subst j
      rw [top_right h]
      simpa only [upperEnd_eq, stackPartner, top_right] using followingPartner h (upperEnd (rightCol h))
    · rw [top_spectator h j hl hr]
      exact across j hl hr
  · have equal : Fin.natAdd n j = bottom j.rev := by simp
    rw [equal]
    generalize j.rev = j'
    by_cases hl : j' = leftCol h
    · subst j'
      rw [bottom_left h]
      simpa only [lowerEnd_eq, stackPartner, bottom_left] using
        followingPartner h (lowerEnd (leftCol h))
    by_cases hr : j' = rightCol h
    · subst j'
      rw [bottom_right h]
      simpa only [lowerEnd_eq, stackPartner, bottom_right] using
        followingPartner h (lowerEnd (rightCol h))
    · rw [bottom_spectator h j' hl hr]
      exact (turnStack h).symm (across j' hl hr)

/-- Stacking two copies of a turnback leaves one copy on the entire exposed boundary. -/
theorem turnbackStack_represents (n k : Nat) (bound : k + 1 < n) :
    RepresentsBoundary
      (boundarySetoid (turnbackLayer n k bound) (turnbackLayer n k bound)) (turnbackLayer n k bound) := by
  intro i j
  change (turnStack bound).r (outer i) (outer j) ↔ i = j ∨ (turnbackLayer n k bound).partner i = j
  constructor
  · intro connected
    simpa using collapse_related bound connected
  · rintro (rfl | partner)
    · exact (turnStack bound).refl _
    · rw [← partner]
      exact connectsOuterPartner bound i

private theorem seamLeft_isInternal {n k : Nat} (h : k + 1 < n) :
    Quotient.mk (turnStack h) (seamUpper (leftCol h)) ∉
      Set.range (fun i => Quotient.mk (turnStack h) (outer i)) := by
  rintro ⟨i, equal⟩
  have impossible := collapse_related h (Quotient.exact equal)
  simp [seamImage, pairSetoid, pairRelation] at impossible

/-- The common cap and cup create precisely one internal circle, independently of the width. -/
theorem turnbackStack_internalCount (n k : Nat) (bound : k + 1 < n) :
    Nat.card (InternalComponents (stackSetoid (turnbackLayer n k bound) (turnbackLayer n k bound))
      outer) = 1 := by
  let loop : InternalComponents (turnStack bound) outer :=
    ⟨Quotient.mk _ (seamUpper (leftCol bound)), seamLeft_isInternal bound⟩
  have unique (inner : InternalComponents (turnStack bound) outer) : inner = loop := by
    obtain ⟨v, hv⟩ := Quotient.exists_rep inner.val
    have connected := connectsRepresentative bound v
    apply Subtype.ext
    change inner.val = Quotient.mk _ (seamUpper (leftCol bound))
    rw [← hv]
    cases h : collapse bound v with
    | none =>
      exact Quotient.sound (by simpa only [h, Option.elim] using connected)
    | some i =>
      have same : (turnStack bound).r v (outer i) := by simpa only [h, Option.elim] using connected
      exact (inner.property ⟨i, (Quotient.sound ((turnStack bound).symm same)).trans hv⟩).elim
  letI : Nonempty (InternalComponents (turnStack bound) outer) := ⟨loop⟩
  letI : Subsingleton (InternalComponents (turnStack bound) outer) :=
    ⟨fun a b => (unique a).trans (unique b).symm⟩
  exact Nat.card_unique

/-- In any compatible exterior, the doubled turnback has one extra factor of \`δ\`. -/
theorem turnbackStack_closedWeight {R : Type} [Monoid R] (δ : R) (n k : Nat)
    (bound : k + 1 < n) (outside : BoundaryMatching (n + n)) :
    δ ^ (Nat.card (Quotient (closeSetoid
      (stackSetoid (turnbackLayer n k bound) (turnbackLayer n k bound)) outer
      (fun i j => outside.partner i = j))) - 1) =
      δ * δ ^ (loopCount (turnbackLayer n k bound) outside - 1) := by
  rw [stackClosedWeight_eq δ _ _ _ outside (by omega) (turnbackStack_represents n k bound),
    turnbackStack_internalCount, pow_one]

end KnotLab.BraidGluing
`;export{e as default};