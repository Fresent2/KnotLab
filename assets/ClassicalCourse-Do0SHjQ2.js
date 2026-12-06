var e=`import KnotLab.Surgery
import KnotLab.LessonExamples

namespace KnotLab.ClassicalCourse

section Signs
variable {R : Type*} [CommRing R]
/-- Ordered planar determinant used for the crossing sign. -/
def crossingDet (over under : R × R) : R := over.1 * under.2 - over.2 * under.1
/-- Interchanging the two projected tangent vectors negates the determinant. -/
theorem crossing_swap (over under : R × R) :
    crossingDet under over = -crossingDet over under := by
  dsimp [crossingDet]
  ring
/-- Reversing only one branch negates the determinant. -/
theorem crossing_reverse_one (over under : R × R) :
    crossingDet (-over) under = -crossingDet over under := by
  dsimp [crossingDet]
  ring
/-- Reversing both oriented branches preserves the determinant. -/
theorem crossing_reverse_both (over under : R × R) :
    crossingDet (-over) (-under) = crossingDet over under := by
  dsimp [crossingDet]
  ring
end Signs

section Curl
open TL
private theorem weight_mul (i j : ℤ) : weight i * weight j = weight (i + j) :=
  (LaurentPolynomial.T_add i j).symm
private theorem weight_zero : weight 0 = 1 := LaurentPolynomial.T_zero
/-- The exact positive local curl factor in the project's A/B convention. -/
theorem positive_curl_factor :
    weight 1 * (-weight 2 - weight (-2)) + weight (-1) = -weight 3 := by
  simp only [mul_sub, mul_neg, weight_mul]
  norm_num
/-- The exact negative local curl factor. -/
theorem negative_curl_factor :
    weight (-1) * (-weight 2 - weight (-2)) + weight 1 = -weight (-3) := by
  simp only [mul_sub, mul_neg, weight_mul]
  norm_num
  ring
/-- The correction monomial changes by -A⁻³ when the writhe increases by one. -/
theorem normalization_successor (w : ℤ) :
    TwoStrand.normalization (w + 1) = -weight (-3) * TwoStrand.normalization w := by
  by_cases h : w % 2 = 0
  · have hn : (w + 1) % 2 ≠ 0 := by omega
    simp only [TwoStrand.normalization, if_pos h, if_neg hn, neg_mul, weight_mul]
    congr 2
    ring
  · have hn : (w + 1) % 2 = 0 := by omega
    simp only [TwoStrand.normalization, if_neg h, if_pos hn, neg_mul, mul_neg,
      neg_neg, weight_mul]
    congr 1
    ring
/-- Conditional algebraic RI compensation for arbitrary writhe and bracket.
The geometric assertion that a local curl has the indicated factor is separate. -/
theorem positive_curl_normalization (w : ℤ) (P : LaurentPolynomial ℤ) :
    TwoStrand.normalization (w + 1) * (-weight 3 * P) = TwoStrand.normalization w * P := by
  rw [normalization_successor]
  have hu : weight (-3) * weight 3 = 1 := by rw [weight_mul]; exact weight_zero
  calc
    (-weight (-3) * TwoStrand.normalization w) * (-weight 3 * P) =
      (weight (-3) * weight 3) * (TwoStrand.normalization w * P) := by ring
    _ = _ := by rw [hu, one_mul]
/-- Negative RI compensation follows from the positive identity and inverse monomials. -/
theorem negative_curl_normalization (w : ℤ) (P : LaurentPolynomial ℤ) :
    TwoStrand.normalization (w - 1) * (-weight (-3) * P) = TwoStrand.normalization w * P := by
  have h := positive_curl_normalization (w - 1) (-weight (-3) * P)
  have hu : weight 3 * weight (-3) = 1 := by rw [weight_mul]; exact weight_zero
  have hc : -weight 3 * (-weight (-3) * P) = P := by
    calc
      -weight 3 * (-weight (-3) * P) = (weight 3 * weight (-3)) * P := by ring
      _ = _ := by rw [hu, one_mul]
  simpa only [sub_add_cancel, hc] using h.symm
end Curl

section Alexander
variable {R : Type*} [CommRing R]
/-- The first positive unreduced Burau generator on three strands. -/
def burauFirst (t : R) : Matrix (Fin 3) (Fin 3) R := !![1-t, t, 0; 1, 0, 0; 0, 0, 1]
/-- The second positive unreduced Burau generator on three strands. -/
def burauSecond (t : R) : Matrix (Fin 3) (Fin 3) R := !![1, 0, 0; 0, 1-t, t; 0, 1, 0]
/-- The local Burau braid relation; no Markov or closure invariance is asserted. -/
theorem burau_braid_relation (t : R) :
    burauFirst t * burauSecond t * burauFirst t = burauSecond t * burauFirst t * burauSecond t := by
  ext i j
  fin_cases i <;> fin_cases j <;>
    simp [burauFirst, burauSecond, Matrix.mul_apply, Fin.sum_univ_three] <;> ring
/-- Reciprocity of a Seifert-type determinant, for any finite square matrix.
Interpreting the matrix as a geometric Seifert form is an additional premise. -/
theorem seifert_reciprocity {n : Type*} [Fintype n] [DecidableEq n]
    (S : Matrix n n R) (t u : R) (htu : t * u = 1) :
    (S - t • S.transpose).det = (-t) ^ Fintype.card n * (S - u • S.transpose).det := by
  have hm : S - t • S.transpose = (-t) • (S - u • S.transpose).transpose := by
    ext i j
    change S i j - t * S j i = -t * (S j i - u * S i j)
    linear_combination -(S i j) * htu
  rw [hm, Matrix.det_smul, Matrix.det_transpose]
/-- The course's signed trefoil Seifert matrix gives the same raw Alexander polynomial. -/
theorem trefoil_seifert_polynomial (t : R) :
    let S : Matrix (Fin 2) (Fin 2) R := !![-1, 0; 1, -1]
    (S - t • S.transpose).det = 1 - t + t ^ 2 := by
  dsimp
  rw [Matrix.det_fin_two]
  change (-1 - t * (-1)) * (-1 - t * (-1)) - (0 - t * 1) * (1 - t * 0) = 1 - t + t ^ 2
  ring
end Alexander
end KnotLab.ClassicalCourse
`;export{e as default};