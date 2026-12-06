var e=`import Mathlib.Algebra.Polynomial.Laurent
import Mathlib.Tactic.Ring

/-! # Local two-strand bracket algebra
The coordinates are coefficients of the two boundary matchings, through and turn.
Stacking turn with turn creates an internal circle, valued by \`δ\`.
-/
namespace KnotLab.TL

/-- The two planar matchings on two upper and two lower endpoints. -/
@[ext] structure Pairing (R : Type) where
  through : R
  turn : R

/-- The through pairing, the multiplicative unit of the stacking operation. -/
def unit {R : Type} [CommRing R] : Pairing R := ⟨1, 0⟩

/-- Stack two matchings and multiply the circle born from two turn pairings by \`δ\`. -/
def stack {R : Type} [CommRing R] (δ : R) (x y : Pairing R) : Pairing R :=
  ⟨x.through * y.through, x.through * y.turn + x.turn * y.through + δ * (x.turn * y.turn)⟩

/-- The crossing bracket on the two oriented strands. -/
def crossing {R : Type} (a b : R) : Pairing R := ⟨a, b⟩

/-- The circle factor dictated by the two inverse weights. -/
def loopValue {R : Type} [CommRing R] (a b : R) : R := -(a * a + b * b)

/-- The two-crossing RII window is the through matching when \`a\` and \`b\` are inverse. -/
theorem inverse_crossings {R : Type} [CommRing R] (a b : R) (hab : a * b = 1) :
    stack (loopValue a b) (crossing a b) (crossing b a) = unit := by
  have hba : b * a = 1 := by simpa only [mul_comm b a] using hab
  ext
  · exact hab
  · change a * a + b * b + -(a * a + b * b) * (b * a) = 0
    rw [hba, mul_one, add_neg_cancel]

/-- The actual bracket weights lie in the integral Laurent polynomial ring. -/
noncomputable def weight (exponent : Int) : LaurentPolynomial ℤ := LaurentPolynomial.T exponent

/-- The monomials \`A\` and \`A⁻¹\` multiply to one in the Laurent ring. -/
theorem weight_inverse : weight 1 * weight (-1) = 1 := by
  unfold weight
  rw [← LaurentPolynomial.T_add, show (1 : Int) + -1 = 0 from rfl, LaurentPolynomial.T_zero]

/-- The positive followed by negative RII bracket window over \`ℤ[A,A⁻¹]\`. -/
theorem r2_laurent :
    stack (loopValue (weight 1) (weight (-1)))
      (crossing (weight 1) (weight (-1))) (crossing (weight (-1)) (weight 1)) = unit :=
  inverse_crossings _ _ weight_inverse

/-- Stacking three windows is independent of the choice of intermediate cut. -/
theorem stack_assoc {R : Type} [CommRing R] (δ : R) (x y z : Pairing R) :
    stack δ (stack δ x y) z = stack δ x (stack δ y z) := by
  ext <;> simp only [stack] <;> ring

/-- A right-hand through window does not change the pairing expansion. -/
theorem stack_unit {R : Type} [CommRing R] (δ : R) (x : Pairing R) :
    stack δ x unit = x := by
  ext <;> simp [stack, unit]

/-- An inverse crossing pair can be removed within any two-strand stacking context. -/
theorem inverse_crossings_context {R : Type} [CommRing R] (a b : R) (hab : a * b = 1)
    (left right : Pairing R) :
    stack (loopValue a b) (stack (loopValue a b) (stack (loopValue a b) left (crossing a b)) (crossing b a)) right =
      stack (loopValue a b) left right := by
  rw [stack_assoc _ left, inverse_crossings a b hab, stack_unit]

end KnotLab.TL
`;export{e as default};