var e=`import KnotLab.GluingPaths

/-! # Loop weights after vertical seam compression
When a proposed matching records the actual induced connectivity on the exposed
ends, gluing to an exterior can use that matching in place of the full stack.
Only the components already disjoint from the boundary contribute extra factors.
-/

namespace KnotLab.Gluing

open Tangle

/-- A proposed compressed matching is exact when each boundary class is its corresponding pair. -/
def RepresentsBoundary {n : Nat} (boundary : Setoid (Fin n)) (matching : BoundaryMatching n) : Prop :=
  ∀ i j, boundary.r i j ↔ i = j ∨ matching.partner i = j

private theorem loopCount_of_setoid {n : Nat} (inside outside : BoundaryMatching n) (s : Setoid (Fin n))
    (h : ∀ i j, s.r i j ↔ Connected inside outside i j) : Nat.card (Quotient s) = loopCount inside outside := by
  rw [Nat.card_congr (componentsEquivOfSetoid inside outside s h)]
  exact @Nat.card_eq_fintype_card _ (componentFintype inside outside)

/-- An exact compressed matching induces the same closed connectivity against any exterior. -/
theorem compressedConnected_iff {V : Type} {n : Nat} (s : Setoid V) (boundary : Fin n → V)
    (inside outside : BoundaryMatching n) (exactMatching : RepresentsBoundary (Setoid.comap boundary s) inside)
    (i j : Fin n) : (closedBoundarySetoid s boundary (fun a b => outside.partner a = b)).r i j ↔
      Connected inside outside i j := by
  change Relation.EqvGen (fun a b => s.r (boundary a) (boundary b) ∨ outside.partner a = b) i j ↔ _
  constructor
  · intro h
    induction h with
    | rel a b h =>
        rcases h with h | h
        · rcases (exactMatching a b).mp h with rfl | h
          · exact .refl _
          · exact .rel _ _ (.inl h)
        · exact .rel _ _ (.inr h)
    | refl a => exact .refl a
    | symm a b _ ih => exact .symm a b ih
    | trans a b c _ _ hab hbc => exact .trans a b c hab hbc
  · intro h
    induction h with
    | rel a b h =>
        exact .rel a b (h.elim (fun h => .inl ((exactMatching a b).mpr (.inr h))) Or.inr)
    | refl a => exact .refl a
    | symm a b _ ih => exact .symm a b ih
    | trans a b c _ _ hab hbc => exact .trans a b c hab hbc

/-- The components of the full closure split into the internal components and the matching loops. -/
theorem closedCount_eq_matching {V : Type} [Finite V] {n : Nat} (s : Setoid V) (boundary : Fin n → V)
    (inside outside : BoundaryMatching n) (exactMatching : RepresentsBoundary (Setoid.comap boundary s) inside) :
    Nat.card (Quotient (closeSetoid s boundary (fun i j => outside.partner i = j))) =
      Nat.card (InternalComponents s boundary) + loopCount inside outside := by
  rw [closedComponentCount_eq, loopCount_of_setoid inside outside _
    (compressedConnected_iff s boundary inside outside exactMatching)]

/-- With some exposed ends, each detached interior circle contributes one factor of \`δ\`. -/
theorem closedWeight_eq_matching {R V : Type} [Monoid R] [Finite V] {n : Nat}
    (δ : R) (s : Setoid V) (boundary : Fin n → V) (inside outside : BoundaryMatching n)
    (nonempty : 0 < n) (exactMatching : RepresentsBoundary (Setoid.comap boundary s) inside) :
    δ ^ (Nat.card (Quotient (closeSetoid s boundary (fun i j => outside.partner i = j))) - 1) =
      δ ^ Nat.card (InternalComponents s boundary) * δ ^ (loopCount inside outside - 1) := by
  letI : Nonempty (Fin n) := ⟨⟨0, nonempty⟩⟩
  rw [normalizedClosureWeight_eq δ s boundary, loopCount_of_setoid inside outside _
    (compressedConnected_iff s boundary inside outside exactMatching)]

/-- An exact compressed boundary preserves the normalized bracket weight of an arbitrary-width stack. -/
theorem stackClosedWeight_eq {R : Type} [Monoid R] {m n k : Nat} (δ : R)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (compressed outside : BoundaryMatching (m + k)) (nonempty : 0 < m + k)
    (exactMatching : RepresentsBoundary (boundarySetoid upper lower) compressed) :
    δ ^ (Nat.card (Quotient (closeSetoid (stackSetoid upper lower) outer
      (fun i j => outside.partner i = j))) - 1) =
        δ ^ Nat.card (InternalComponents (stackSetoid upper lower) outer) * δ ^ (loopCount compressed outside - 1) :=
  closedWeight_eq_matching δ (stackSetoid upper lower) outer compressed outside nonempty exactMatching

/-- The remaining planarity condition on the involution induced by the open stack. -/
def ExteriorNoncrossing {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Prop :=
  ∀ i j a b, i < j → j < a → a < b → exteriorPartner upper lower i = a → exteriorPartner upper lower j ≠ b

/-- Convert the derived fixed-point-free involution into a planar matching when its chords do not interleave. -/
noncomputable def exteriorMatching {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (planar : ExteriorNoncrossing upper lower) : BoundaryMatching (m + k) where
  partner := exteriorPartner upper lower
  involutive := exteriorPartner_involutive upper lower
  fixedPointFree := exteriorPartner_ne upper lower
  noncrossing := planar

/-- The constructed matching realizes the entire boundary connectivity of the stack. -/
theorem exteriorMatching_represents {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (planar : ExteriorNoncrossing upper lower) :
    RepresentsBoundary (boundarySetoid upper lower) (exteriorMatching upper lower planar) :=
  boundarySetoid_iff_exteriorPartner upper lower

/-- If the induced chords do not interleave, the derived matching computes closure after removing internal circles. -/
theorem stackExteriorClosedWeight_eq {R : Type} [Monoid R] {m n k : Nat} (δ : R)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (outside : BoundaryMatching (m + k)) (nonempty : 0 < m + k) (planar : ExteriorNoncrossing upper lower) :
    δ ^ (Nat.card (Quotient (closeSetoid (stackSetoid upper lower) outer
      (fun i j => outside.partner i = j))) - 1) =
        δ ^ Nat.card (InternalComponents (stackSetoid upper lower) outer) *
          δ ^ (loopCount (exteriorMatching upper lower planar) outside - 1) :=
  stackClosedWeight_eq δ upper lower (exteriorMatching upper lower planar) outside nonempty
    (exteriorMatching_represents upper lower planar)

end KnotLab.Gluing
`;export{e as default};