var e=`import KnotLab.GluingIdentity
import KnotLab.VerticalStack

/-! # Identity layers for vertical composition
The lower identity follows from the upper identity by reflecting the stack:
reversing each disk order and swapping layers sends every seam column to itself.
-/

namespace KnotLab.Gluing

open Tangle

private theorem double_width (n : Nat) : 2 * n = n + n := by omega

/-- The crossingless layer, indexed for a stack with top and bottom widths both \`n\`. -/
def identityMatching (n : Nat) : BoundaryMatching (n + n) :=
  cast (congrArg BoundaryMatching (double_width n)) (BraidMatching.identity n)

private theorem cast_vertical {a b : Nat} (h : a = b) (p : BoundaryMatching a)
    (vertical : p.partner = Fin.rev) : (cast (congrArg BoundaryMatching h) p).partner = Fin.rev := by
  subst b
  exact vertical

/-- Traversing an identity strand reverses its boundary index. -/
@[simp] theorem identityMatching_partner (n : Nat) (i : Fin (n + n)) :
    (identityMatching n).partner i = i.rev :=
  congrFun (cast_vertical (double_width n) (BraidMatching.identity n) rfl) i

private theorem loopCount_cast {a b : Nat} (h : a = b) (p q : BoundaryMatching a) :
    loopCount (cast (congrArg BoundaryMatching h) p) (cast (congrArg BoundaryMatching h) q) = loopCount p q := by
  subst b
  rfl

/-- Annular closure of \`n\` identity strands gives \`n\` circles. -/
theorem identityMatching_loopCount (n : Nat) : loopCount (identityMatching n) (identityMatching n) = n := by
  exact (loopCount_cast (double_width n) (BraidMatching.identity n) (BraidMatching.identity n)).trans
    (BraidMatching.loopCount_identity n)

private def flipEnds (m n : Nat) : Fin (m + n) ≃ Fin (n + m) :=
  Fin.revPerm.trans (Fin.castOrderIso (Nat.add_comm m n)).toEquiv

private theorem flipEnds_apply (m n : Nat) (i : Fin (m + n)) :
    flipEnds m n i = i.rev.cast (Nat.add_comm m n) := rfl

private theorem flipEnds_symm_apply (m n : Nat) (i : Fin (n + m)) :
    (flipEnds m n).symm i = flipEnds n m i := by
  change (i.cast (Nat.add_comm m n).symm).rev = i.rev.cast (Nat.add_comm n m)
  rw [Fin.cast_rev]

private theorem flipEnds_castAdd (m n : Nat) (i : Fin m) :
    flipEnds m n (Fin.castAdd n i) = Fin.natAdd n i.rev := by
  apply Fin.ext
  simp only [flipEnds_apply, Fin.coe_cast, Fin.val_rev]
  change m + n - (i.val + 1) = n + (m - (i.val + 1))
  have := i.isLt
  omega

private theorem flipEnds_natAdd (m n : Nat) (i : Fin n) :
    flipEnds m n (Fin.natAdd m i) = Fin.castAdd m i.rev := by
  apply Fin.ext
  simp only [flipEnds_apply, Fin.coe_cast, Fin.val_rev]
  change m + n - (m + i.val + 1) = n - (i.val + 1)
  omega

private theorem flipEnds_lt (m n : Nat) {i j : Fin (m + n)} (h : i < j) :
    flipEnds m n j < flipEnds m n i := by
  rw [flipEnds_apply, flipEnds_apply]
  exact Fin.rev_lt_rev.mpr h

private def flipMatching {m n : Nat} (p : BoundaryMatching (m + n)) : BoundaryMatching (n + m) where
  partner i := flipEnds m n (p.partner ((flipEnds m n).symm i))
  involutive i := by
    dsimp only
    rw [Equiv.symm_apply_apply, p.involutive _, Equiv.apply_symm_apply]
  fixedPointFree i h := p.fixedPointFree _ (by simpa using congrArg (flipEnds m n).symm h)
  noncrossing i j k l ij jk kl ik jl := by
    have lk' : (flipEnds m n).symm l < (flipEnds m n).symm k := by
      simpa only [flipEnds_symm_apply] using flipEnds_lt n m kl
    have kj' : (flipEnds m n).symm k < (flipEnds m n).symm j := by
      simpa only [flipEnds_symm_apply] using flipEnds_lt n m jk
    have ji' : (flipEnds m n).symm j < (flipEnds m n).symm i := by
      simpa only [flipEnds_symm_apply] using flipEnds_lt n m ij
    have ki' := congrArg p.partner (show p.partner ((flipEnds m n).symm i) = (flipEnds m n).symm k by
      simpa using congrArg (flipEnds m n).symm ik)
    have lj' := congrArg p.partner (show p.partner ((flipEnds m n).symm j) = (flipEnds m n).symm l by
      simpa using congrArg (flipEnds m n).symm jl)
    rw [p.involutive _] at lj' ki'
    exact p.noncrossing _ _ _ _ lk' kj' ji' lj'.symm ki'.symm

private theorem flipMatching_partner {m n : Nat} (p : BoundaryMatching (m + n)) (i : Fin (m + n)) :
    (flipMatching p).partner (flipEnds m n i) = flipEnds m n (p.partner i) := by
  simp only [flipMatching, Equiv.symm_apply_apply]

private theorem flipMatching_identity (n : Nat) : flipMatching (identityMatching n) = identityMatching n := by
  apply BoundaryMatching.ext
  funext i
  obtain ⟨j, rfl⟩ := (flipEnds n n).surjective i
  rw [flipMatching_partner, identityMatching_partner, identityMatching_partner, flipEnds_apply, flipEnds_apply,
    Fin.cast_rev]

private def flipStack (m n k : Nat) : StackVertex m n k ≃ StackVertex k n m :=
  (Equiv.sumComm _ _).trans (Equiv.sumCongr (flipEnds n k) (flipEnds m n))

private theorem flipStack_upper {m n k : Nat} (i : Fin n) :
    flipStack m n k (seamUpper i) = seamLower (m := k) (k := m) i := by
  change Sum.inr (flipEnds m n (Fin.natAdd m i.rev)) = Sum.inr (Fin.castAdd m i)
  rw [flipEnds_natAdd, Fin.rev_rev]

private theorem flipStack_lower {m n k : Nat} (i : Fin n) :
    flipStack m n k (seamLower i) = seamUpper (m := k) (k := m) i := by
  change Sum.inl (flipEnds n k (Fin.castAdd k i)) = Sum.inl (Fin.natAdd k i.rev)
  rw [flipEnds_castAdd]

private theorem flipStack_exposed {m n k : Nat} (i : Fin (m + k)) :
    flipStack m n k (outer i) = outer (n := n) (flipEnds m k i) := by
  refine Fin.addCases (fun a => ?_) (fun b => ?_) i
  · simp only [outer, Fin.addCases_left, flipEnds_castAdd, Fin.addCases_right]
    change Sum.inr (flipEnds m n (Fin.castAdd n a)) = Sum.inr (Fin.natAdd n a.rev)
    rw [flipEnds_castAdd]
  · simp only [outer, Fin.addCases_right, flipEnds_natAdd, Fin.addCases_left]
    change Sum.inl (flipEnds n k (Fin.natAdd n b)) = Sum.inl (Fin.castAdd n b.rev)
    rw [flipEnds_natAdd]

private theorem flipStack_partner {m n k : Nat} (p : BoundaryMatching (m + n))
    (q : BoundaryMatching (n + k)) (v : StackVertex m n k) :
    stackPartner (flipMatching q) (flipMatching p) (flipStack m n k v) = flipStack m n k (stackPartner p q v) := by
  cases v with
  | inl i => exact congrArg Sum.inr (flipMatching_partner p i)
  | inr i => exact congrArg Sum.inl (flipMatching_partner q i)

private theorem flipStack_seam {m n k : Nat} (v w : StackVertex m n k) :
    seamMate v = some w ↔ seamMate (flipStack m n k v) = some (flipStack m n k w) := by
  rw [seamMate_some_iff, seamMate_some_iff]
  constructor
  · rintro ⟨i, ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩⟩
    · exact ⟨i, .inr ⟨flipStack_upper i, flipStack_lower i⟩⟩
    · exact ⟨i, .inl ⟨flipStack_lower i, flipStack_upper i⟩⟩
  · rintro ⟨i, ⟨h, g⟩ | ⟨h, g⟩⟩
    · exact ⟨i, .inr ⟨(flipStack m n k).injective (h.trans (flipStack_lower i).symm),
        (flipStack m n k).injective (g.trans (flipStack_upper i).symm)⟩⟩
    · exact ⟨i, .inl ⟨(flipStack m n k).injective (h.trans (flipStack_upper i).symm),
        (flipStack m n k).injective (g.trans (flipStack_lower i).symm)⟩⟩

private theorem eqvGen_congrEquiv {V W : Type} (e : V ≃ W) (r : V → V → Prop) (s : W → W → Prop)
    (edges : ∀ v w, r v w ↔ s (e v) (e w)) (v w : V) :
    Relation.EqvGen r v w ↔ Relation.EqvGen s (e v) (e w) := by
  have forward {X Y : Type} (f : X → Y) (p : X → X → Prop) (q : Y → Y → Prop)
      (mapEdge : ∀ x y, p x y → q (f x) (f y)) {x y : X} (connected : Relation.EqvGen p x y) :
      Relation.EqvGen q (f x) (f y) := by
    induction connected with
    | rel x y h => exact .rel _ _ (mapEdge x y h)
    | refl x => exact .refl _
    | symm _ _ _ h => exact .symm _ _ h
    | trans _ _ _ _ _ h k => exact .trans _ _ _ h k
  refine ⟨forward e r s (fun v w => (edges v w).mp), ?_⟩
  intro connected
  have inverseEdges (x y : W) (h : s x y) : r (e.symm x) (e.symm y) :=
    (edges _ _).mpr (by simpa only [Equiv.apply_symm_apply] using h)
  simpa only [Equiv.symm_apply_apply] using forward e.symm s r inverseEdges connected

private theorem flipStack_connected {m n k : Nat} (p : BoundaryMatching (m + n))
    (q : BoundaryMatching (n + k)) (v w : StackVertex m n k) :
    (stackSetoid p q).r v w ↔ (stackSetoid (flipMatching q) (flipMatching p)).r
      (flipStack m n k v) (flipStack m n k w) := by
  apply eqvGen_congrEquiv (flipStack m n k)
  intro a b
  rw [flipStack_partner]
  exact Iff.or (flipStack m n k).injective.eq_iff.symm (flipStack_seam a b)

/-- An identity above a matching leaves all its exposed pairs unchanged. -/
@[simp] theorem verticalMatching_identity_left {n k : Nat} (lower : BoundaryMatching (n + k)) :
    verticalMatching (identityMatching n) lower = lower :=
  sameBoundary _ _ _ (verticalMatching_represents _ _)
    (identityAbove_represents (identityMatching n) lower (funext (identityMatching_partner n)))

/-- An upper identity forms no circles. -/
@[simp] theorem verticalCircles_identity_left {n k : Nat} (lower : BoundaryMatching (n + k)) :
    verticalCircles (identityMatching n) lower = 0 := by
  letI := identityAbove_noInternal (identityMatching n) lower (funext (identityMatching_partner n))
  exact Nat.card_of_isEmpty

private theorem identityBelow_represents {m n : Nat} (upper : BoundaryMatching (m + n)) :
    RepresentsBoundary (boundarySetoid upper (identityMatching n)) upper := by
  intro i j
  change (stackSetoid upper (identityMatching n)).r (outer i) (outer j) ↔ i = j ∨ upper.partner i = j
  rw [flipStack_connected, flipMatching_identity, flipStack_exposed, flipStack_exposed]
  have equivalence := identityAbove_represents (identityMatching n) (flipMatching upper)
    (funext (identityMatching_partner n)) (flipEnds m n i) (flipEnds m n j)
  change (stackSetoid (identityMatching n) (flipMatching upper)).r (outer _) (outer _) ↔ _ at equivalence
  rwa [flipMatching_partner, (flipEnds m n).injective.eq_iff, (flipEnds m n).injective.eq_iff] at equivalence

/-- An identity below a matching leaves all its exposed pairs unchanged. -/
@[simp] theorem verticalMatching_identity_right {m n : Nat} (upper : BoundaryMatching (m + n)) :
    verticalMatching upper (identityMatching n) = upper :=
  sameBoundary _ _ _ (verticalMatching_represents _ _) (identityBelow_represents upper)

/-- A lower identity forms no circles. -/
@[simp] theorem verticalCircles_identity_right {m n : Nat} (upper : BoundaryMatching (m + n)) :
    verticalCircles upper (identityMatching n) = 0 := by
  let s := stackSetoid upper (identityMatching n)
  let reflected := stackSetoid (identityMatching n) (flipMatching upper)
  have noCircle := identityAbove_noInternal (identityMatching n) (flipMatching upper)
    (funext (identityMatching_partner n))
  have empty : IsEmpty (InternalComponents s outer) := by
    refine ⟨fun inner => inner.property ?_⟩
    obtain ⟨v, hv⟩ := Quotient.exists_rep inner.val
    have hit : Quotient.mk reflected (flipStack m n n v) ∈
        Set.range (fun i => Quotient.mk reflected (outer i)) := by
      by_contra misses
      exact noCircle.false ⟨_, misses⟩
    obtain ⟨i, hi⟩ := hit
    refine ⟨(flipEnds m n).symm i, ?_⟩
    rw [← hv]
    apply Quotient.sound
    apply (flipStack_connected upper (identityMatching n) _ _).mpr
    rw [flipStack_exposed, Equiv.apply_symm_apply, flipMatching_identity]
    exact Quotient.exact hi
  letI := empty
  exact Nat.card_of_isEmpty

end KnotLab.Gluing
`;export{e as default};