var e=`import KnotLab.Tangle
import Mathlib.SetTheory.Cardinal.Finite

/-! # Vertical seam gluing and component decomposition
Keep upper and lower endpoints distinct and use an edge for each glued seam pair.
An interior component of the open stack survives every exterior gluing unchanged.
The other components can be counted entirely on the exterior boundary, by retaining
the connection relation induced by the open stack before adding the exterior edges.
-/

namespace KnotLab.Gluing

open Tangle

private def generated {V : Type} (edges : V → V → Prop) : Setoid V where
  r := Relation.EqvGen edges
  iseqv := ⟨Relation.EqvGen.refl, fun h => Relation.EqvGen.symm _ _ h,
    fun h g => Relation.EqvGen.trans _ _ _ h g⟩

/-- Transport edges on the exterior to the vertices to which their endpoints attach. -/
def attached {B V : Type} (outer : B → V) (outside : B → B → Prop) (v w : V) : Prop :=
  ∃ i j, outer i = v ∧ outer j = w ∧ outside i j

/-- Add exterior connections to existing (open) connectivity. -/
def closeSetoid {B V : Type} (openStack : Setoid V) (outer : B → V)
    (outside : B → B → Prop) : Setoid V :=
  generated fun v w => openStack.r v w ∨ attached outer outside v w

/-- Partition the boundary by open connectivity, then add the exterior edges. -/
def closedBoundarySetoid {B V : Type} (openStack : Setoid V) (outer : B → V)
    (outside : B → B → Prop) : Setoid B :=
  generated fun i j => openStack.r (outer i) (outer j) ∨ outside i j

/-- Components that never meet the boundary survive the closure unchanged. -/
def InternalComponents {B V : Type} (openStack : Setoid V) (outer : B → V) :=
  { c : Quotient openStack // c ∉ Set.range (fun i => Quotient.mk openStack (outer i)) }

private def openClass {B V : Type} (s : Setoid V) (outer : B → V) (i : B) : Quotient s :=
  Quotient.mk s (outer i)

private def mergedSetoid {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) : Setoid (Quotient s) := generated (attached (openClass s outer) outside)

private def mergeEquiv {B V : Type} (s : Setoid V) (outer : B → V) (outside : B → B → Prop) :
    Quotient (closeSetoid s outer outside) ≃ Quotient (mergedSetoid s outer outside) := by
  let q : V → Quotient (mergedSetoid s outer outside) := fun v => Quotient.mk _ (Quotient.mk s v)
  let cut : Quotient s → Quotient (closeSetoid s outer outside) :=
    Quotient.lift (fun v => Quotient.mk _ v) (fun v w h => Quotient.sound (.rel v w (.inl h)))
  let forward : Quotient (closeSetoid s outer outside) → Quotient (mergedSetoid s outer outside) :=
    Quotient.lift q (by
      intro v w h
      change Relation.EqvGen (fun v w => s.r v w ∨ attached outer outside v w) v w at h
      induction h with
      | rel v w h =>
        rcases h with h | ⟨i, j, rfl, rfl, hij⟩
        · exact congrArg (Quotient.mk (mergedSetoid s outer outside)) (Quotient.sound h)
        · exact Quotient.sound (.rel _ _ ⟨i, j, rfl, rfl, hij⟩)
      | refl v => rfl
      | symm v w _ ih => exact ih.symm
      | trans v w z _ _ hvw hwz => exact hvw.trans hwz)
  let backward : Quotient (mergedSetoid s outer outside) → Quotient (closeSetoid s outer outside) :=
    Quotient.lift cut (by
      intro v w h
      change Relation.EqvGen (attached (openClass s outer) outside) v w at h
      induction h with
      | rel v w h =>
        obtain ⟨i, j, rfl, rfl, hij⟩ := h
        exact Quotient.sound (.rel _ _ (.inr ⟨i, j, rfl, rfl, hij⟩))
      | refl v => rfl
      | symm v w _ ih => exact ih.symm
      | trans v w z _ _ hvw hwz => exact hvw.trans hwz)
  refine ⟨forward, backward, ?_, ?_⟩
  · intro q
    induction q using Quotient.inductionOn
    rfl
  · intro q
    induction q using Quotient.inductionOn with
    | _ v =>
      induction v using Quotient.inductionOn
      rfl

private noncomputable def classify {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) (v : Quotient s) :
    InternalComponents s outer ⊕ Quotient (closedBoundarySetoid s outer outside) := by
  classical
  exact if h : v ∈ Set.range (openClass s outer) then
    .inr (Quotient.mk _ (Classical.choose h)) else .inl ⟨v, h⟩

private theorem classify_outer {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) (i : B) :
    classify s outer outside (openClass s outer i) = .inr (Quotient.mk _ i) := by
  classical
  have h : openClass s outer i ∈ Set.range (openClass s outer) := ⟨i, rfl⟩
  unfold classify
  rw [dif_pos h]
  apply congrArg Sum.inr
  apply Quotient.sound
  exact .rel _ _ (.inl (Quotient.exact (Classical.choose_spec h)))

private theorem classify_inner {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) (v : InternalComponents s outer) :
    classify s outer outside v.1 = .inl v := by
  classical
  have h : v.1 ∉ Set.range (openClass s outer) := v.2
  unfold classify
  rw [dif_neg h]
  cases v
  rfl

/-- Adding edges supported on the boundary commutes with restricting connectivity to it. -/
theorem closeSetoid_boundary_iff {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) (i j : B) :
    (closeSetoid s outer outside).r (outer i) (outer j) ↔
      (closedBoundarySetoid s outer outside).r i j := by
  constructor
  · intro connected
    have invariant : ∀ {v w}, (closeSetoid s outer outside).r v w →
        classify s outer outside (Quotient.mk s v) = classify s outer outside (Quotient.mk s w) := by
      intro v w h
      change Relation.EqvGen (fun v w => s.r v w ∨ attached outer outside v w) v w at h
      induction h with
      | rel v w h =>
        rcases h with h | ⟨a, b, rfl, rfl, hab⟩
        · exact congrArg (classify s outer outside) (Quotient.sound h)
        · change classify s outer outside (openClass s outer a) =
            classify s outer outside (openClass s outer b)
          rw [classify_outer, classify_outer]
          exact congrArg Sum.inr (Quotient.sound (.rel _ _ (.inr hab)))
      | refl => rfl
      | symm _ _ _ ih => exact ih.symm
      | trans _ _ _ _ _ ih₁ ih₂ => exact ih₁.trans ih₂
    have eq := invariant connected
    change classify s outer outside (openClass s outer i) =
      classify s outer outside (openClass s outer j) at eq
    rw [classify_outer, classify_outer] at eq
    exact Quotient.exact (Sum.inr.inj eq)
  · intro connected
    change Relation.EqvGen (fun i j => s.r (outer i) (outer j) ∨ outside i j) i j at connected
    induction connected with
    | rel a b h =>
      exact .rel _ _ (h.elim Or.inl fun hab => .inr ⟨a, b, rfl, rfl, hab⟩)
    | refl => exact .refl _
    | symm _ _ _ ih => exact .symm _ _ ih
    | trans _ _ _ _ _ ih₁ ih₂ => exact .trans _ _ _ ih₁ ih₂

private noncomputable def classifyEquiv {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) : Quotient (mergedSetoid s outer outside) ≃
      InternalComponents s outer ⊕ Quotient (closedBoundarySetoid s outer outside) := by
  let fromBoundary : Quotient (closedBoundarySetoid s outer outside) → Quotient (mergedSetoid s outer outside) :=
    Quotient.lift (fun i => Quotient.mk _ (openClass s outer i)) (by
      intro i j h
      change Relation.EqvGen (fun i j => s.r (outer i) (outer j) ∨ outside i j) i j at h
      induction h with
      | rel i j h =>
        rcases h with h | h
        · exact congrArg (Quotient.mk _) (Quotient.sound h)
        · exact Quotient.sound (.rel _ _ ⟨i, j, rfl, rfl, h⟩)
      | refl i => rfl
      | symm i j _ ih => exact ih.symm
      | trans i j k _ _ hij hjk => exact hij.trans hjk)
  let decode : InternalComponents s outer ⊕ Quotient (closedBoundarySetoid s outer outside) →
      Quotient (mergedSetoid s outer outside) :=
    Sum.elim (fun v => Quotient.mk _ v.1) fromBoundary
  let encode : Quotient (mergedSetoid s outer outside) →
      InternalComponents s outer ⊕ Quotient (closedBoundarySetoid s outer outside) :=
    Quotient.lift (classify s outer outside) (by
      intro v w h
      change Relation.EqvGen (attached (openClass s outer) outside) v w at h
      induction h with
      | rel v w h =>
        obtain ⟨i, j, rfl, rfl, hij⟩ := h
        rw [classify_outer, classify_outer]
        exact congrArg Sum.inr (Quotient.sound (.rel _ _ (.inr hij)))
      | refl i => rfl
      | symm i j _ ih => exact ih.symm
      | trans i j k _ _ hij hjk => exact hij.trans hjk)
  refine ⟨encode, decode, ?_, ?_⟩
  · intro q
    induction q using Quotient.inductionOn with
    | _ v =>
      change decode (classify s outer outside v) = Quotient.mk _ v
      by_cases h : v ∈ Set.range (openClass s outer)
      · obtain ⟨i, rfl⟩ := h
        rw [classify_outer]
        rfl
      · rw [show v = (⟨v, h⟩ : InternalComponents s outer).1 from rfl, classify_inner]
        rfl
  · intro part
    cases part with
    | inl v => exact classify_inner s outer outside v
    | inr q =>
      induction q using Quotient.inductionOn with
      | _ i => exact classify_outer s outer outside i

/-- Direct closure is equivalent to the untouched internal components and the closed boundary partition. -/
noncomputable def closedComponents_equiv {B V : Type} (s : Setoid V) (outer : B → V)
    (outside : B → B → Prop) :
    Quotient (closeSetoid s outer outside) ≃
      InternalComponents s outer ⊕ Quotient (closedBoundarySetoid s outer outside) :=
  (mergeEquiv s outer outside).trans (classifyEquiv s outer outside)

/-- Component counts add under boundary compression followed by closure. -/
theorem closedComponentCount_eq {B V : Type} [Finite B] [Finite V] (s : Setoid V)
    (outer : B → V) (outside : B → B → Prop) :
    Nat.card (Quotient (closeSetoid s outer outside)) =
      Nat.card (InternalComponents s outer) + Nat.card (Quotient (closedBoundarySetoid s outer outside)) := by
  letI : Finite (InternalComponents s outer) := by
    unfold InternalComponents
    infer_instance
  rw [Nat.card_congr (closedComponents_equiv s outer outside), Nat.card_sum]

/-- In a nonempty closure, every internal circle carries its own factor of \`δ\`.
The distinguished circle used for normalization lies in the closed boundary part. -/
theorem normalizedClosureWeight_eq {R B V : Type} [Monoid R] [Finite B] [Nonempty B] [Finite V]
    (δ : R) (s : Setoid V) (outer : B → V) (outside : B → B → Prop) :
    δ ^ (Nat.card (Quotient (closeSetoid s outer outside)) - 1) =
      δ ^ Nat.card (InternalComponents s outer) *
        δ ^ (Nat.card (Quotient (closedBoundarySetoid s outer outside)) - 1) := by
  letI : Nonempty (Quotient (closedBoundarySetoid s outer outside)) :=
    Nonempty.map (Quotient.mk (closedBoundarySetoid s outer outside)) inferInstance
  have positive : 0 < Nat.card (Quotient (closedBoundarySetoid s outer outside)) := Nat.card_pos
  rw [closedComponentCount_eq, ← pow_add]
  congr 1
  omega

/-- Distinct endpoint copies for a stack with top width \`m\`, seam width \`n\`, and bottom width \`k\`. -/
abbrev StackVertex (m n k : Nat) := Fin (m + n) ⊕ Fin (n + k)

/-- Upper bottom endpoints run right to left, so seam index \`i\` uses its reverse there. -/
def seamUpper {m n k : Nat} (i : Fin n) : StackVertex m n k := .inl (Fin.natAdd m i.rev)

/-- Lower top endpoints run left to right. -/
def seamLower {m n k : Nat} (i : Fin n) : StackVertex m n k := .inr (Fin.castAdd k i)

/-- Exposed endpoints in cyclic order, first the upper top and then the lower bottom. -/
def outer {m n k : Nat} : Fin (m + k) → StackVertex m n k :=
  Fin.addCases (fun i => .inl (Fin.castAdd n i)) (fun j => .inr (Fin.natAdd n j))

/-- Numbering the outside boundary does not identify distinct endpoints. -/
theorem outer_injective {m n k : Nat} : Function.Injective (@outer m n k) := by
  intro i j
  refine Fin.addCases (fun il => ?_) (fun ir => ?_) i
  · refine Fin.addCases (fun jl => ?_) (fun jr => ?_) j
    · intro h
      simp only [outer, Fin.addCases_left, Sum.inl.injEq] at h
      have values : il.val = jl.val := congrArg (fun x : Fin (m + n) => x.val) h
      exact congrArg (Fin.castAdd k) (Fin.ext values)
    · simp [outer, Fin.addCases_right]
  · refine Fin.addCases (fun jl => ?_) (fun jr => ?_) j
    · simp [outer, Fin.addCases_right]
    · intro h
      simp only [outer, Fin.addCases_right, Sum.inr.injEq] at h
      have values : n + ir.val = n + jr.val := congrArg Fin.val h
      exact congrArg (Fin.natAdd m) (Fin.ext (Nat.add_left_cancel values))

/-- Within each side, follow its boundary matching. -/
def stackPartner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : StackVertex m n k → StackVertex m n k
  | .inl i => .inl (upper.partner i)
  | .inr j => .inr (lower.partner j)

/-- Interior seam endpoints have a mate on the opposite side. Outside endpoints have none. -/
def seamMate {m n k : Nat} : StackVertex m n k → Option (StackVertex m n k)
  | .inl i => Fin.addCases (fun _ : Fin m => none) (fun j : Fin n => some (seamLower j.rev)) i
  | .inr j => Fin.addCases (fun i : Fin n => some (seamUpper i)) (fun _ : Fin k => none) j

@[simp] theorem seamMate_seamUpper {m n k : Nat} (i : Fin n) :
    seamMate (seamUpper (m := m) (k := k) i) = some (seamLower i) := by
  simp [seamMate, seamUpper, Fin.addCases_right]

@[simp] theorem seamMate_seamLower {m n k : Nat} (i : Fin n) :
    seamMate (seamLower (m := m) (k := k) i) = some (seamUpper i) := by
  simp [seamMate, seamLower]

/-- The common seam has precisely the complement of the exposed endpoints. -/
theorem seamMate_none_iff {m n k : Nat} (v : StackVertex m n k) :
    seamMate v = none ↔ v ∈ Set.range (@outer m n k) := by
  constructor
  · cases v with
    | inl i =>
      refine Fin.addCases (fun a h => ?_) (fun b h => ?_) i
      · exact ⟨Fin.castAdd k a, by simp [outer]⟩
      · simp [seamMate, Fin.addCases_right] at h
    | inr j =>
      refine Fin.addCases (fun a h => ?_) (fun b h => ?_) j
      · simp [seamMate] at h
      · exact ⟨Fin.natAdd m b, by simp [outer, Fin.addCases_right]⟩
  · rintro ⟨i, rfl⟩
    refine Fin.addCases (fun a => ?_) (fun b => ?_) i
    · simp [outer, seamMate]
    · simp [outer, seamMate, Fin.addCases_right]

private theorem seamMate_ne_partner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v w : StackVertex m n k)
    (h : seamMate v = some w) : w ≠ stackPartner upper lower v := by
  rintro rfl
  cases v with
  | inl i =>
    refine Fin.addCases (fun a ha => ?_) (fun b hb => ?_) i h
    · simp [seamMate] at ha
    · simp [seamMate, stackPartner, seamLower, Fin.addCases_right] at hb
  | inr j =>
    refine Fin.addCases (fun a ha => ?_) (fun b hb => ?_) j h
    · simp [seamMate, stackPartner, seamUpper] at ha
    · simp [seamMate, Fin.addCases_right] at hb

/-- Open vertical connectivity includes the two matchings and the corresponding seam edges. -/
def stackSetoid {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Setoid (StackVertex m n k) :=
  generated fun v w => stackPartner upper lower v = w ∨ seamMate v = some w

/-- Count distinct neighbors in the open stack. -/
noncomputable def stackDegree {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v : StackVertex m n k) : Nat := by
  classical
  exact (Finset.univ.filter fun w => stackPartner upper lower v = w ∨ seamMate v = some w).card

/-- Every exposed endpoint has degree one. Every seam endpoint has degree two. -/
theorem stackDegree_eq {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v : StackVertex m n k) :
    stackDegree upper lower v = if v ∈ Set.range (@outer m n k) then 1 else 2 := by
  classical
  unfold stackDegree
  simp only [← seamMate_none_iff v]
  cases h : seamMate v with
  | none =>
    have neighbors : (Finset.univ.filter fun w => stackPartner upper lower v = w ∨
        (none : Option (StackVertex m n k)) = some w) = {stackPartner upper lower v} := by
      ext w
      simp [eq_comm]
    rw [neighbors]
    simp
  | some neighbor =>
    have distinct := seamMate_ne_partner upper lower v neighbor h
    have neighbors : (Finset.univ.filter fun w => stackPartner upper lower v = w ∨ some neighbor = some w) =
        {neighbor, stackPartner upper lower v} := by
      ext w
      simp [eq_comm, or_comm]
    rw [neighbors, Finset.card_pair distinct]
    simp

/-- Induced partition of the outside endpoints of the vertical stack. -/
def boundarySetoid {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Setoid (Fin (m + k)) :=
  Setoid.comap outer (stackSetoid upper lower)

/-- Closing a vertical stack counts the internal components once, plus the closed boundary components. -/
theorem stackClosedComponentCount_eq {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (outside : BoundaryMatching (m + k)) :
    Nat.card (Quotient (closeSetoid (stackSetoid upper lower) outer (fun i j => outside.partner i = j))) =
      Nat.card (InternalComponents (stackSetoid upper lower) outer) +
        Nat.card (Quotient (closedBoundarySetoid (stackSetoid upper lower) outer
          (fun i j => outside.partner i = j))) :=
  closedComponentCount_eq _ _ _

end KnotLab.Gluing
`;export{e as default};