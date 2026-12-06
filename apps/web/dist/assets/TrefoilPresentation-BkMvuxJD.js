var e=`import KnotLab.Surgery
import Mathlib.GroupTheory.PresentedGroup

/-! # Concrete mutually inverse maps between the two trefoil presentations
The objects below are Mathlib PresentedGroups. The statement is an algebraic
presentation isomorphism; identifying the three-generator group with the knot
complement is the separate geometric Wirtinger theorem.
-/
namespace KnotLab.TrefoilPresentation

private abbrev f3 (i : Fin 3) := FreeGroup.of i
private abbrev f2 (i : Fin 2) := FreeGroup.of i

/-- x= y z y⁻¹, z= x y x⁻¹, y= z x z⁻¹ as three relators. -/
def threeRelator : Fin 3 → FreeGroup (Fin 3) := ![
  f3 0 * (f3 1 * f3 2 * (f3 1)⁻¹)⁻¹,
  f3 2 * (f3 0 * f3 1 * (f3 0)⁻¹)⁻¹,
  f3 1 * (f3 2 * f3 0 * (f3 2)⁻¹)⁻¹]

def threeRelations : Set (FreeGroup (Fin 3)) := Set.range threeRelator

/-- The two-generator relation xyx=yxy. -/
def twoRelator : FreeGroup (Fin 2) := f2 0 * f2 1 * f2 0 * (f2 1 * f2 0 * f2 1)⁻¹

def twoRelations : Set (FreeGroup (Fin 2)) := {twoRelator}

abbrev Three := PresentedGroup threeRelations
abbrev Two := PresentedGroup twoRelations

/-- The named three-generator meridians. -/
def meridian3 (i : Fin 3) : Three := PresentedGroup.of i

/-- The named two-generator meridians. -/
def meridian2 (i : Fin 2) : Two := PresentedGroup.of i

/-- The first relation holds in the actual quotient group. -/
theorem relation_x : meridian3 0 = meridian3 1 * meridian3 2 * (meridian3 1)⁻¹ := by
  have h := PresentedGroup.one_of_mem (rels := threeRelations) (x := threeRelator 0) ⟨0,rfl⟩
  apply eq_of_mul_inv_eq_one
  simpa [threeRelator, f3, meridian3, PresentedGroup.of] using h

/-- The third meridian is explicitly eliminated. -/
theorem relation_z : meridian3 2 = meridian3 0 * meridian3 1 * (meridian3 0)⁻¹ := by
  have h := PresentedGroup.one_of_mem (rels := threeRelations) (x := threeRelator 1) ⟨1,rfl⟩
  apply eq_of_mul_inv_eq_one
  simpa [threeRelator, f3, meridian3, PresentedGroup.of] using h

/-- The braid relation in the two-generator quotient. -/
theorem relation_two : meridian2 0 * meridian2 1 * meridian2 0 =
    meridian2 1 * meridian2 0 * meridian2 1 := by
  have h := PresentedGroup.one_of_mem (rels := twoRelations) (x := twoRelator) rfl
  apply eq_of_mul_inv_eq_one
  simpa [twoRelator, f2, meridian2, PresentedGroup.of] using h

/-- The same braid relation is derived, not assumed, in the three-generator quotient. -/
theorem relation_three : meridian3 0 * meridian3 1 * meridian3 0 =
    meridian3 1 * meridian3 0 * meridian3 1 := by
  apply (Surgery.trefoil_wirtinger_iff _ _).mp
  simpa only [relation_z] using relation_x

/-- Explicit generator assignment x↦x, y↦y, z↦xyx⁻¹. -/
def toTwoGenerators : Fin 3 → Two := ![
  meridian2 0, meridian2 1, meridian2 0 * meridian2 1 * (meridian2 0)⁻¹]

/-- Each of the three relators is killed by the displayed assignment. -/
theorem toTwo_relations : ∀ r ∈ threeRelations, FreeGroup.lift toTwoGenerators r = 1 := by
  rintro r ⟨i,rfl⟩
  fin_cases i
  · simp only [threeRelator]
    change meridian2 0 * (meridian2 1 * (meridian2 0 * meridian2 1 * (meridian2 0)⁻¹) * (meridian2 1)⁻¹)⁻¹ = 1
    exact mul_inv_eq_one.mpr ((Surgery.trefoil_wirtinger_iff _ _).mpr relation_two)
  · simp only [threeRelator]
    change (meridian2 0 * meridian2 1 * (meridian2 0)⁻¹) *
      (meridian2 0 * meridian2 1 * (meridian2 0)⁻¹)⁻¹ = 1
    exact mul_inv_cancel _
  · simp only [threeRelator]
    change meridian2 1 * ((meridian2 0 * meridian2 1 * (meridian2 0)⁻¹) *
      meridian2 0 * (meridian2 0 * meridian2 1 * (meridian2 0)⁻¹)⁻¹)⁻¹ = 1
    exact mul_inv_eq_one.mpr (Surgery.trefoil_third_relation _ _ relation_two)

/-- The first concrete homomorphism, obtained from the proved relator identities. -/
def toTwo : Three →* Two := PresentedGroup.toGroup toTwo_relations

/-- Explicit reverse assignment x↦x, y↦y. -/
def toThreeGenerators : Fin 2 → Three := ![meridian3 0,meridian3 1]

/-- The two-generator relator is killed in the three-generator group. -/
theorem toThree_relations : ∀ r ∈ twoRelations, FreeGroup.lift toThreeGenerators r = 1 := by
  intro r hr
  have hr' : r = twoRelator := hr
  subst r
  simp only [twoRelator, map_mul, map_inv, FreeGroup.lift_apply_of]
  change (meridian3 0 * meridian3 1 * meridian3 0) *
    (meridian3 1 * meridian3 0 * meridian3 1)⁻¹ = 1
  exact mul_inv_eq_one.mpr relation_three

/-- The second concrete homomorphism. -/
def toThree : Two →* Three := PresentedGroup.toGroup toThree_relations

@[simp] theorem toTwo_meridian (i : Fin 3) : toTwo (meridian3 i) = toTwoGenerators i :=
  PresentedGroup.toGroup.of toTwo_relations

@[simp] theorem toThree_meridian (i : Fin 2) : toThree (meridian2 i) = toThreeGenerators i :=
  PresentedGroup.toGroup.of toThree_relations

/-- The composite fixes every generator, including the eliminated meridian. -/
theorem toThree_toTwo : toThree.comp toTwo = MonoidHom.id Three := by
  apply PresentedGroup.ext
  intro i
  change toThree (toTwo (meridian3 i)) = meridian3 i
  rw [toTwo_meridian]
  fin_cases i <;> simp [toTwoGenerators, map_mul, map_inv, toThreeGenerators, relation_z]

/-- The reverse composite fixes both generators. -/
theorem toTwo_toThree : toTwo.comp toThree = MonoidHom.id Two := by
  apply PresentedGroup.ext
  intro i
  change toTwo (toThree (meridian2 i)) = meridian2 i
  rw [toThree_meridian]
  fin_cases i <;> simp [toThreeGenerators, toTwoGenerators]

/-- A concrete equivalence of the two PresentedGroups, with both inverse laws. -/
def equivalence : Three ≃* Two where
  toFun := toTwo
  invFun := toThree
  left_inv x := DFunLike.congr_fun toThree_toTwo x
  right_inv x := DFunLike.congr_fun toTwo_toThree x
  map_mul' := toTwo.map_mul

/-- The third meridian has the promised image under the explicit equivalence. -/
theorem equivalence_z : equivalence (meridian3 2) =
    meridian2 0 * meridian2 1 * (meridian2 0)⁻¹ := toTwo_meridian 2

/-- Existence of the explicit isomorphism together with all three generator images. -/
theorem exists_equivalence : ∃ e : Three ≃* Two,
    e (meridian3 0) = meridian2 0 ∧ e (meridian3 1) = meridian2 1 ∧
    e (meridian3 2) = meridian2 0 * meridian2 1 * (meridian2 0)⁻¹ := by
  refine ⟨equivalence, ?_, ?_, equivalence_z⟩
  · exact toTwo_meridian 0
  · exact toTwo_meridian 1

end KnotLab.TrefoilPresentation
`;export{e as default};