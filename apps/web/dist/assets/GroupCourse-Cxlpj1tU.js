var e=`import Mathlib.GroupTheory.FreeGroup.Reduce
import Mathlib.GroupTheory.PresentedGroup

/-! # Free and presented groups used by the course
These are wrappers of Mathlib's existing universal properties and normal form,
with the same objects as the written lesson. No topological knot group
identification is included.
-/
namespace KnotLab.GroupCourse

/-- The full existence and uniqueness statement for a map from a free group. -/
theorem freeGroup_universal {α G : Type*} [Group G] (f : α → G) :
    ∃! φ : FreeGroup α →* G, ∀ a, φ (FreeGroup.of a) = f a := by
  refine ⟨FreeGroup.lift f, ?_, ?_⟩
  · intro a
    exact FreeGroup.lift_apply_of
  · intro φ hφ
    apply FreeGroup.ext_hom
    intro a
    simpa only [FreeGroup.lift_apply_of] using hφ a

/-- A generator assignment extends uniquely exactly when it kills all relators. -/
theorem presentedGroup_universal {α G : Type*} [Group G]
    (rels : Set (FreeGroup α)) (f : α → G) :
    (∀ r ∈ rels, FreeGroup.lift f r = 1) ↔
      ∃! φ : PresentedGroup rels →* G, ∀ a, φ (PresentedGroup.of a) = f a := by
  constructor
  · intro h
    refine ⟨PresentedGroup.toGroup h, ?_, ?_⟩
    · intro a
      exact PresentedGroup.toGroup.of h
    · intro φ hφ
      ext x
      exact PresentedGroup.toGroup.unique h φ hφ
  · rintro ⟨φ, hφ, _⟩ r hr
    have hh : φ.comp (PresentedGroup.mk rels) = FreeGroup.lift f := by
      apply FreeGroup.ext_hom
      intro a
      simpa only [MonoidHom.comp_apply, FreeGroup.lift_apply_of, PresentedGroup.of] using hφ a
    calc
      FreeGroup.lift f r = φ (PresentedGroup.mk rels r) := (DFunLike.congr_fun hh r).symm
      _ = 1 := by rw [PresentedGroup.one_of_mem hr, map_one]

/-- Every signed word has exactly one reduced representative in its free-group class. -/
theorem reduced_representative_unique {α : Type*} [DecidableEq α] (w : List (α × Bool)) :
    ∃! v : List (α × Bool), FreeGroup.IsReduced v ∧ FreeGroup.mk v = FreeGroup.mk w := by
  refine ⟨FreeGroup.reduce w, ?_, ?_⟩
  · exact ⟨FreeGroup.IsReduced.of_reduce_eq FreeGroup.reduce.idem, FreeGroup.reduce.self⟩
  · intro v hv
    have h := FreeGroup.reduce.sound hv.2
    simpa only [hv.1.reduce_eq] using h

/-- Every sequence of elementary free cancellations terminates. -/
theorem free_reduction_terminates {α : Type*} :
    WellFounded (fun v w : List (α × Bool) => FreeGroup.Red.Step w v) := by
  apply Subrelation.wf (r := (measure (fun w : List (α × Bool) => w.length)).rel)
    (h₂ := (measure (fun w : List (α × Bool) => w.length)).wf)
  intro v w h
  have hl := FreeGroup.Red.Step.length h
  change v.length < w.length
  omega

end KnotLab.GroupCourse
`;export{e as default};