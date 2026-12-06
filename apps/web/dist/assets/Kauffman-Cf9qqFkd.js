var e=`import Mathlib.Algebra.Group.Units.Basic
import Mathlib.Algebra.Ring.Basic
import Mathlib.Tactic.Ring

/-! # Conditional normalization in the original two-variable Kauffman convention

The coefficient convention is the sum relation
\`Λ₊ + Λ₋ = z * (Λ₀ + Λ∞)\`, with a single circle valued at \`1\`.
For oriented diagrams the proposed normalization is \`F = a ^ (-w) * Λ\`.

This module proves coefficient identities. The positive and negative curl laws
are explicit premises, and the target writhe is explicitly \`w + 1\` or \`w - 1\`.
No geometric diagram type, polynomial existence/uniqueness theorem, regular
isotopy theorem, or current-input Kauffman certificate is asserted here.
In particular the sum-skein definition is not used to pretend that a geometric
curl law has been proved. This is the original Kauffman convention, not the
Dubrovnik difference convention or the one-variable Kauffman bracket.

Source convention: L. H. Kauffman, *An Invariant of Regular Isotopy*,
Trans. Amer. Math. Soc. 318 (1990), 417–471, Theorem 2.3, Definition 2.4,
Proposition 2.5 and Figure 4(1). The extra-circle expression below uses the
minus-one sign forced by the displayed sum relation and Figure 4(1).
-/

namespace KnotLab.Kauffman

variable {R : Type*} [CommRing R]

/-- The original, sum-form coefficient relation; it is a predicate, not an
existence claim for a polynomial attached to arbitrary diagrams. -/
def SumSkein (z positive negative zero infinity : R) : Prop :=
  positive + negative = z * (zero + infinity)

/-- Writhe correction using the integer powers of an explicitly supplied unit.
Only the correction parameter needs to be invertible for the RI identities. -/
def normalize (a : Rˣ) (w : ℤ) (lambda : R) : R :=
  (↑(a ^ (-w)) : R) * lambda

/-- Given the raw positive-curl law, increasing writhe by one preserves the
normalized coefficient. The geometric curl law is an explicit premise. -/
theorem positive_curl_normalization (a : Rˣ) (w : ℤ) (base curled : R)
    (curl : curled = (a : R) * base) :
    normalize a (w + 1) curled = normalize a w base := by
  rw [curl]
  unfold normalize
  rw [← mul_assoc, ← Units.val_mul, ← zpow_add_one]
  have exponent : -(w + 1) + 1 = -w := by ring
  rw [exponent]

/-- Given the raw negative-curl law, decreasing writhe by one preserves the
normalized coefficient. No geometric or regular-isotopy fact is hidden. -/
theorem negative_curl_normalization (a : Rˣ) (w : ℤ) (base curled : R)
    (curl : curled = (↑(a⁻¹) : R) * base) :
    normalize a (w - 1) curled = normalize a w base := by
  rw [curl]
  unfold normalize
  rw [← mul_assoc, ← Units.val_mul, ← zpow_sub_one]
  have exponent : -(w - 1) - 1 = -w := by ring
  rw [exponent]

/-- The coefficient example with writhe zero and prescribed circle value one. -/
theorem circle_normalization (a : Rˣ) : normalize a 0 (1 : R) = 1 := by
  simp [normalize]

/-- The positive-curled-circle coefficient data are \`w = 1\` and \`Λ = a\`.
This example does not construct a geometric circle or a curl. -/
theorem positive_curled_circle (a : Rˣ) : normalize a 1 (a : R) = 1 := by
  simpa only [zero_add, circle_normalization] using
    positive_curl_normalization a 0 (1 : R) (a : R) (by simp)

/-- The negative-curled-circle coefficient data are \`w = -1\` and \`Λ = a⁻¹\`. -/
theorem negative_curled_circle (a : Rˣ) : normalize a (-1) (↑(a⁻¹) : R) = 1 := by
  simpa only [zero_sub, circle_normalization] using
    negative_curl_normalization a 0 (1 : R) (↑(a⁻¹) : R) (by simp)

/-- The extra-circle factor forced algebraically by the sum relation and curl
values when \`z\` is also a unit: \`(a + a⁻¹) / z - 1\`. A disjoint-union theorem
for actual diagrams is not claimed by this definition. -/
def loopFactor (a z : Rˣ) : R :=
  (↑(z⁻¹) : R) * ((a : R) + (↑(a⁻¹) : R)) - 1

/-- The prescribed single-circle/curl coefficient data satisfy the original
sum-skein equation with the displayed extra-circle factor. -/
theorem circle_sum_skein (a z : Rˣ) :
    SumSkein (z : R) (a : R) (↑(a⁻¹) : R) (1 : R) (loopFactor a z) := by
  unfold SumSkein loopFactor
  calc
    (a : R) + (↑(a⁻¹) : R) =
        ((z : R) * (↑(z⁻¹) : R)) * ((a : R) + (↑(a⁻¹) : R)) := by
      rw [Units.mul_inv, one_mul]
    _ = _ := by ring

end KnotLab.Kauffman
`;export{e as default};