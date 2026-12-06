var e=`import KnotLab.BraidGluing
import KnotLab.GluingAssociativity
import KnotLab.GluingPlanarity

/-! # Vertical composition with detached circles
An open tangle is represented by its planar boundary matching and the number of
closed circles. Composition retains both pieces, since each circle contributes
a factor of the loop parameter when a state is evaluated.
-/

namespace KnotLab.Gluing

open Tangle

/-- An exact representation of the same exterior connectivity determines the same matching. -/
theorem sameBoundary {n : Nat} (s : Setoid (Fin n)) (p q : BoundaryMatching n)
    (hp : RepresentsBoundary s p) (hq : RepresentsBoundary s q) : p = q := by
  apply BoundaryMatching.ext
  funext i
  have h := (hq i (p.partner i)).mp ((hp i (p.partner i)).mpr (.inr rfl))
  exact (h.resolve_left (p.fixedPointFree i).symm).symm

/-- Planar boundary matchings compose associatively for arbitrary compatible widths. -/
theorem verticalMatching_assoc {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l)) :
    verticalMatching (verticalMatching upper middle) lower = verticalMatching upper (verticalMatching middle lower) := by
  have same := stack_boundary_assoc upper middle lower _ _
    (verticalMatching_represents upper middle) (verticalMatching_represents middle lower)
  apply sameBoundary (boundarySetoid (verticalMatching upper middle) lower)
  · exact verticalMatching_represents (verticalMatching upper middle) lower
  · rw [same]
    exact verticalMatching_represents upper (verticalMatching middle lower)

/-- Count the circles formed inside the seam, irrespective of the boundary being empty. -/
noncomputable def verticalCircles {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Nat :=
  Nat.card (InternalComponents (stackSetoid upper lower) outer)

/-- The number of circles formed in two successive compositions is independent of bracketing. -/
theorem verticalCircles_assoc {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l)) :
    verticalCircles upper middle + verticalCircles (verticalMatching upper middle) lower =
      verticalCircles middle lower + verticalCircles upper (verticalMatching middle lower) :=
  stack_internalCount_assoc upper middle lower _ _
    (verticalMatching_represents upper middle) (verticalMatching_represents middle lower)

/-- A planar matching with the count of its detached circles. -/
@[ext] structure LoopMatching (top bottom : Nat) where
  matching : BoundaryMatching (top + bottom)
  circles : Nat

/-- Compose the two matchings, retaining old circles and counting the newly closed ones. -/
noncomputable def LoopMatching.stack {m n k : Nat} (upper : LoopMatching m n) (lower : LoopMatching n k) :
    LoopMatching m k :=
  ⟨verticalMatching upper.matching lower.matching,
    upper.circles + lower.circles + verticalCircles upper.matching lower.matching⟩

/-- Stacks agree in both the exterior matching and the total number of detached circles. -/
theorem LoopMatching.stack_assoc {m n k l : Nat} (upper : LoopMatching m n)
    (middle : LoopMatching n k) (lower : LoopMatching k l) :
    (upper.stack middle).stack lower = upper.stack (middle.stack lower) := by
  apply LoopMatching.ext
  · exact verticalMatching_assoc upper.matching middle.matching lower.matching
  · have count := verticalCircles_assoc upper.matching middle.matching lower.matching
    simp only [LoopMatching.stack]
    omega

/-- Stacking the same turnback twice gives that turnback and one detached circle. -/
theorem LoopMatching.stack_turnback (n k : Nat) (bound : k + 1 < n) :
    LoopMatching.stack (⟨BraidGluing.turnbackLayer n k bound, 0⟩ : LoopMatching n n)
      ⟨BraidGluing.turnbackLayer n k bound, 0⟩ = ⟨BraidGluing.turnbackLayer n k bound, 1⟩ := by
  let e := BraidGluing.turnbackLayer n k bound
  apply LoopMatching.ext
  · exact sameBoundary (boundarySetoid e e) _ _ (verticalMatching_represents e e)
      (BraidGluing.turnbackStack_represents n k bound)
  · simpa only [LoopMatching.stack, Nat.zero_add, verticalCircles] using
      BraidGluing.turnbackStack_internalCount n k bound

end KnotLab.Gluing
`;export{e as default};