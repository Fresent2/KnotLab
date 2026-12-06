var e=`import Mathlib.Data.Int.GCD
import Mathlib.Data.ZMod.QuotientGroup
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic
import Mathlib.Tactic.Group
import Mathlib.Tactic.Abel
import Mathlib.Tactic.FinCases
import Mathlib.Tactic.Ring

/-!
# Algebra used in the knot-group and surgery courses

These declarations prove algebraic implications with explicit hypotheses. They
do not identify a geometric fundamental group, establish van Kampen, construct a
Dehn filling, or prove the topological surgery presentation theorem. Those steps
are explained separately in the course with their hypotheses and references.
-/

namespace KnotLab.Surgery

section Groups

variable {G A : Type*} [Group G] [CommGroup A]

/-- A homomorphism into an abelian group forgets conjugation. -/
theorem conjugation_abelianizes (f : G →* A) (x y : G) :
    f (x * y * x⁻¹) = f y := by
  simp

/-- Thus the two under-arcs in a Wirtinger relation have equal abelian images. -/
theorem wirtinger_abelianizes (f : G →* A) (x y z : G)
    (h : z = x * y * x⁻¹) : f z = f y := by
  rw [h, conjugation_abelianizes]

/-- Eliminate the third generator from the first two trefoil relations. -/
theorem trefoil_wirtinger_iff (x y : G) :
    x = y * (x * y * x⁻¹) * y⁻¹ ↔ x * y * x = y * x * y := by
  constructor
  · intro h
    have h' := congrArg (fun g : G => g * y * x) h
    simpa only [mul_assoc, inv_mul_cancel_left, mul_inv_cancel_left,
      inv_mul_cancel, mul_one] using h'
  · intro h
    have h' := congrArg (fun g : G => g * x⁻¹ * y⁻¹) h
    simpa only [mul_assoc, mul_inv_cancel, mul_one] using h'

/-- The omitted third crossing relation follows from the two-generator relation. -/
theorem trefoil_third_relation (x y : G) (h : x * y * x = y * x * y) :
    y = (x * y * x⁻¹) * x * (x * y * x⁻¹)⁻¹ := by
  have h' := congrArg (fun g : G => g * y⁻¹ * x⁻¹) h
  have h'' : x * y * x * y⁻¹ * x⁻¹ = y := by
    simpa only [mul_assoc, mul_inv_cancel, mul_one] using h'
  calc
    y = x * y * x * y⁻¹ * x⁻¹ := h''.symm
    _ = (x * y * x⁻¹) * x * (x * y * x⁻¹)⁻¹ := by group

/-- The adjacent transpositions of three points satisfy the trefoil relation
but do not commute. \`Fin 3\` labels 0,1,2 correspond to the course's 1,2,3.
This proves the finite permutation witness, not a topological identification
or the construction or surjectivity of a presented-group homomorphism. -/
theorem trefoil_noncommuting_permutations :
    let x : Equiv.Perm (Fin 3) := Equiv.swap 0 1
    let y : Equiv.Perm (Fin 3) := Equiv.swap 1 2
    x * y * x = y * x * y ∧ x * y * x = Equiv.swap 0 2 ∧ x * y ≠ y * x := by
  decide

/-- In any abelian target the braid relation is precisely equality of generators.
This gives the relation calculation, not an identification of a knot group. -/
theorem trefoil_abelian_relation (x y : A) :
    x * y * x = y * x * y ↔ x = y := by
  constructor
  · intro h
    have h' := congrArg (fun g : A => g * x⁻¹ * y⁻¹) h
    simpa [mul_assoc, mul_comm, mul_left_comm] using h'
  · rintro rfl
    rfl

/-- Reversing both winding numbers reverses an unoriented torus slope. -/
theorem slope_neg_relation (μ longitude : A) (p q : ℤ) :
    μ ^ (-p) * longitude ^ (-q) = (μ ^ p * longitude ^ q)⁻¹ := by
  simp [mul_comm]

/-- The same reversal identity in a noncommutative knot group requires the
two peripheral images to commute; it does not require the whole group to commute. -/
theorem peripheral_slope_inverse (μ longitude : G) (h : Commute μ longitude) (p q : ℤ) :
    μ ^ (-p) * longitude ^ (-q) = (μ ^ p * longitude ^ q)⁻¹ := by
  calc
    μ ^ (-p) * longitude ^ (-q) = (longitude ^ q * μ ^ p)⁻¹ := by
      simp only [zpow_neg, mul_inv_rev]
    _ = (μ ^ p * longitude ^ q)⁻¹ := congrArg Inv.inv (h.zpow_zpow p q).eq.symm

end Groups

section Slopes

/-- Primitive integral homology coordinates for a simple essential torus slope. -/
def Primitive (p q : ℤ) : Prop := Int.gcd p q = 1

/-- Simultaneous orientation reversal preserves primitivity. -/
theorem primitive_neg_iff (p q : ℤ) : Primitive (-p) (-q) ↔ Primitive p q := by
  simp [Primitive, Int.gcd_def]

/-- Bézout completes a primitive first column to a determinant-one integer matrix.
An oriented gluing convention can instead use determinant minus one; this lemma
only supplies the algebraic basis completion. -/
theorem bezout_completion (p q : ℤ) (h : Primitive p q) :
    ∃ r s : ℤ, p * s - q * r = 1 := by
  refine ⟨-Int.gcdB p q, Int.gcdA p q, ?_⟩
  have hg := Int.gcd_eq_gcd_ab p q
  rw [show Int.gcd p q = 1 from h] at hg
  simpa using hg.symm

/-- The teaching input (2,4) is not a primitive filling slope. -/
theorem nonprimitive_two_four : ¬ Primitive 2 4 := by
  change Int.gcd 2 4 ≠ 1
  decide

/-- The five-over-two slope is primitive. -/
theorem primitive_five_two : Primitive 5 2 := by
  change Int.gcd 5 2 = 1
  decide

end Slopes

section Filling

variable {H : Type*} [AddCommGroup H]

/-- The preferred longitude has zero image in the assumed exterior H₁. -/
theorem filling_relation (μ longitude : H) (p q : ℤ) (hlongitude : longitude = 0) :
    p • μ + q • longitude = p • μ := by simp [hlongitude]

/-- Killing the filling slope becomes exactly the relation pμ=0. -/
theorem filling_kills_iff (μ longitude : H) (p q : ℤ) (hlongitude : longitude = 0) :
    p • μ + q • longitude = 0 ↔ p • μ = 0 := by rw [filling_relation μ longitude p q hlongitude]

/-- Integer presentation after the geometric calculation identifies H₁(E) with ℤ. -/
abbrev FillingQuotient (p : ℤ) := ℤ ⧸ AddSubgroup.zmultiples p

/-- The exact algebraic quotient ℤ/pℤ, including p=0 and negative p. -/
def fillingQuotientEquiv (p : ℤ) : FillingQuotient p ≃+ ZMod p.natAbs :=
  Int.quotientZMultiplesEquivZMod p

/-- Zero surgery's algebraic quotient is infinite cyclic, not a finite group. -/
def zeroFillingEquiv : FillingQuotient 0 ≃+ ℤ := fillingQuotientEquiv 0

/-- A unit numerator makes this algebraic first-homology quotient trivial.
Trivial first homology alone says nothing about simple connectivity or a sphere. -/
theorem unit_filling_trivial (x y : FillingQuotient 1) : x = y := by
  haveI : Subsingleton (ZMod (Int.natAbs 1)) := ZMod.subsingleton_iff.mpr rfl
  exact (fillingQuotientEquiv 1).injective (Subsingleton.elim _ _)

/-- The quotient kills precisely the integer multiples of p. -/
theorem filling_class_zero_iff (p n : ℤ) :
    (QuotientAddGroup.mk n : FillingQuotient p) = 0 ↔ p ∣ n := by
  rw [QuotientAddGroup.eq_zero_iff]
  exact Int.mem_zmultiples_iff

/-- Reversing the surgery numerator gives the same subgroup of relations. -/
theorem filling_relations_neg (p : ℤ) :
    AddSubgroup.zmultiples (-p) = AddSubgroup.zmultiples p := by
  simp

/-- The additive trefoil relation leaves exactly one unrestricted generator. -/
theorem trefoil_additive_relation (x y : H) :
    x + y + x = y + x + y ↔ x = y := by
  constructor
  · intro h
    have h' := congrArg (fun z : H => z - x - y) h
    convert h' using 1 <;> abel_nf
  · rintro rfl
    rfl

end Filling

section AbelianPresentation

/-- The total exponent map for the two meridian generators. -/
def exponentSum : (ℤ × ℤ) →+ ℤ where
  toFun v := v.1 + v.2
  map_zero' := rfl
  map_add' := by
    intro v w
    change (v.1 + w.1) + (v.2 + w.2) = (v.1 + v.2) + (w.1 + w.2)
    ring

/-- The relation x=y is exactly the kernel of the total exponent map on ℤ². -/
theorem trefoil_relation_kernel :
    exponentSum.ker = AddSubgroup.zmultiples ((1, -1) : ℤ × ℤ) := by
  ext v
  rcases v with ⟨a, b⟩
  change a + b = 0 ↔ ∃ n : ℤ, n • ((1, -1) : ℤ × ℤ) = (a, b)
  constructor
  · intro h
    refine ⟨a, ?_⟩
    apply Prod.ext
    · simp
    · change a * (-1) = b
      have hb : b = -a := eq_neg_of_add_eq_zero_right h
      simp [hb]
  · rintro ⟨n, hn⟩
    have h := congrArg (fun v : ℤ × ℤ => v.1 + v.2) hn
    simpa using h.symm

/-- The abelianized two-generator trefoil presentation is infinite cyclic.
The identification of the geometric knot group with this presentation remains
a separately stated topological input in the course. -/
def trefoilAbelianEquiv :
    ((ℤ × ℤ) ⧸ AddSubgroup.zmultiples ((1, -1) : ℤ × ℤ)) ≃+ ℤ :=
  (QuotientAddGroup.quotientAddEquivOfEq trefoil_relation_kernel.symm).trans
    (QuotientAddGroup.quotientKerEquivOfRightInverse exponentSum
      (fun n : ℤ => (n, 0)) (by intro n; simp [exponentSum]))

end AbelianPresentation

section Matrices

/-- Two-component integral surgery matrix in the chosen ordered component basis. -/
def linkingMatrix (a b c : ℤ) : Matrix (Fin 2) (Fin 2) ℤ := !![a, b; b, c]

/-- Basis replacement e₂↦k e₁+e₂; this is only the algebraic part of a handle slide. -/
def slideMatrix (k : ℤ) : Matrix (Fin 2) (Fin 2) ℤ := !![1, k; 0, 1]

/-- Exact congruence formula for a restricted two-generator change of basis. -/
theorem slide_congruence (a b c k : ℤ) :
    (slideMatrix k).transpose * linkingMatrix a b c * slideMatrix k =
      linkingMatrix a (a * k + b) (a * k * k + 2 * b * k + c) := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [slideMatrix, linkingMatrix, Matrix.mul_apply, Fin.sum_univ_two] <;> ring

/-- The chosen slide has an explicit integral inverse. -/
theorem slide_inverse (k : ℤ) : slideMatrix k * slideMatrix (-k) = 1 := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [slideMatrix, Matrix.mul_apply, Fin.sum_univ_two]

/-- Row operations used for the framed Hopf example. -/
def hopfLeft : Matrix (Fin 2) (Fin 2) ℤ := !![0, 1; -1, 2]

/-- Column operations used for the framed Hopf example. -/
def hopfRight : Matrix (Fin 2) (Fin 2) ℤ := !![1, -2; 0, 1]

/-- Actual integral row/column factorization, not just a determinant comparison. -/
theorem hopf_smith_factorization :
    hopfLeft * linkingMatrix 2 1 2 * hopfRight = !![1, 0; 0, 3] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [hopfLeft, hopfRight, linkingMatrix, Matrix.mul_apply, Fin.sum_univ_two]

/-- Both Hopf operations have determinant one and are unimodular. -/
theorem hopf_unimodular : hopfLeft.det = 1 ∧ hopfRight.det = 1 := by
  norm_num [hopfLeft, hopfRight, Matrix.det_fin_two]

/-- The singular Hopf framing example has a free summand after reduction. -/
theorem singular_hopf_factorization :
    (!![1, 0; -1, 1] : Matrix (Fin 2) (Fin 2) ℤ) * linkingMatrix 1 1 1 *
      !![1, -1; 0, 1] = !![1, 0; 0, 0] := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    norm_num [linkingMatrix, Matrix.mul_apply, Fin.sum_univ_two]

end Matrices

section HopfCokernel

/-- The column-relation map for the Hopf matrix with both framings equal to two. -/
def hopfRelations : (ℤ × ℤ) →+ (ℤ × ℤ) where
  toFun v := (2 * v.1 + v.2, v.1 + 2 * v.2)
  map_zero' := by simp
  map_add' := by
    intro v w
    apply Prod.ext <;> dsimp <;> ring

/-- The quotient coordinate in the framed Hopf example. -/
def hopfResidue : (ℤ × ℤ) →+ ZMod 3 := (Int.castAddHom (ZMod 3)).comp exponentSum

/-- The image of the full two-column relation map equals the kernel modulo three.
This proves the relation subgroup, not only its determinant or index. -/
theorem hopf_kernel : hopfResidue.ker = hopfRelations.range := by
  ext v
  rcases v with ⟨a, b⟩
  change ((a + b : ℤ) : ZMod 3) = 0 ↔ ∃ v : ℤ × ℤ, hopfRelations v = (a, b)
  rw [ZMod.intCast_zmod_eq_zero_iff_dvd]
  constructor
  · rintro ⟨k, hk⟩
    refine ⟨(a - k, b - k), ?_⟩
    apply Prod.ext <;> dsimp [hopfRelations] <;> omega
  · rintro ⟨⟨x, y⟩, h⟩
    have h₁ := congrArg Prod.fst h
    have h₂ := congrArg Prod.snd h
    change 2 * x + y = a at h₁
    change x + 2 * y = b at h₂
    refine ⟨x + y, ?_⟩
    omega

/-- Explicit algebraic cokernel of the (2,2)-framed Hopf matrix. Identifying this
with a manifold's H₁ still uses the topological presentation theorem. -/
def hopfCokernelEquiv : ((ℤ × ℤ) ⧸ hopfRelations.range) ≃+ ZMod 3 :=
  (QuotientAddGroup.quotientAddEquivOfEq hopf_kernel.symm).trans
    (QuotientAddGroup.quotientKerEquivOfRightInverse hopfResidue
      (fun n : ZMod 3 => ((ZMod.cast n : ℤ), 0))
      (by intro n; simp [hopfResidue, exponentSum]))

/-- The singular linking matrix with both framings equal to one. -/
def singularHopfRelations : (ℤ × ℤ) →+ (ℤ × ℤ) where
  toFun v := (v.1 + v.2, v.1 + v.2)
  map_zero' := rfl
  map_add' := by
    intro v w
    apply Prod.ext <;> dsimp <;> ring

/-- The surviving free integer coordinate for the singular Hopf example. -/
def differenceCoordinate : (ℤ × ℤ) →+ ℤ where
  toFun v := v.1 - v.2
  map_zero' := rfl
  map_add' := by
    intro v w
    change (v.1 + w.1) - (v.2 + w.2) = (v.1 - v.2) + (w.1 - w.2)
    ring

/-- The singular relation subgroup is exactly the diagonal in ℤ². -/
theorem singular_hopf_kernel : differenceCoordinate.ker = singularHopfRelations.range := by
  ext v
  rcases v with ⟨a, b⟩
  change a - b = 0 ↔ ∃ v : ℤ × ℤ, singularHopfRelations v = (a, b)
  constructor
  · intro h
    refine ⟨(a, 0), ?_⟩
    apply Prod.ext <;> dsimp [singularHopfRelations] <;> omega
  · rintro ⟨⟨x, y⟩, h⟩
    have h₁ := congrArg Prod.fst h
    have h₂ := congrArg Prod.snd h
    change x + y = a at h₁
    change x + y = b at h₂
    omega

/-- This singular cokernel is ℤ; a zero determinant does not mean a trivial group. -/
def singularHopfCokernelEquiv : ((ℤ × ℤ) ⧸ singularHopfRelations.range) ≃+ ℤ :=
  (QuotientAddGroup.quotientAddEquivOfEq singular_hopf_kernel.symm).trans
    (QuotientAddGroup.quotientKerEquivOfRightInverse differenceCoordinate
      (fun n : ℤ => (n, 0)) (by intro n; simp [differenceCoordinate]))

end HopfCokernel

end KnotLab.Surgery
`;export{e as default};