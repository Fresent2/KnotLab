var e=`import KnotLab.FoxDerivative
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

/-! # Executable exact Laurent algebra for Fox receipts

The runtime uses finite integer coefficient lists.  The interpretation below is
Mathlib's integer Laurent polynomial ring.  The executable operations, Fox
derivative and division-free determinant are proved to have those semantics;
none of these results identifies a geometric knot complement or Alexander module.
-/
namespace KnotLab.FoxAlgebra

abbrev Term := Int × Int
abbrev Poly := List Term

/-- Interpret an arbitrary finite list, adding repeated exponents. -/
noncomputable def value : Poly → LaurentPolynomial ℤ
  | [] => 0
  | (e,c) :: rest => (c : LaurentPolynomial ℤ) * LaurentPolynomial.T e + value rest

/-- Canonical insertion: increasing exponents and no zero coefficients. -/
def insert (a : Term) : Poly → Poly
  | [] => if a.2 = 0 then [] else [a]
  | b :: rest =>
    if a.2 = 0 then b :: rest
    else if a.1 < b.1 then a :: b :: rest
    else if a.1 = b.1 then
      if a.2 + b.2 = 0 then rest else (a.1, a.2+b.2) :: rest
    else b :: insert a rest

/-- Exact polynomial addition, including coincident exponents. -/
def add (p q : Poly) : Poly := p.foldr insert q

/-- Exact monomial, represented without a zero term. -/
def mono (e c : Int) : Poly := if c = 0 then [] else [(e,c)]

/-- Multiply one monomial through a polynomial. -/
def termMul (a : Term) : Poly → Poly
  | [] => []
  | b :: rest => insert (a.1+b.1, a.2*b.2) (termMul a rest)

/-- Exact multiplication; it never divides or samples at numeric points. -/
def mul : Poly → Poly → Poly
  | [], _ => []
  | a :: rest, q => add (termMul a q) (mul rest q)

/-- Finite sums in the executable representation. -/
def sum : List Poly → Poly
  | [] => []
  | p :: rest => add p (sum rest)

theorem value_insert (a : Term) (p : Poly) :
    value (insert a p) = (a.2 : LaurentPolynomial ℤ) * LaurentPolynomial.T a.1 + value p := by
  induction p with
  | nil =>
    simp only [insert]
    split <;> simp_all [value]
  | cons b rest ih =>
    simp only [insert]
    split
    · simp_all [value]
    · split
      · simp [value]
      · split
        · rename_i he
          split
          · rename_i hc
            have hh : (a.2 : LaurentPolynomial ℤ) + b.2 = 0 := by
              rw [← Int.cast_add, hc, Int.cast_zero]
            simp only [value, he]
            linear_combination - LaurentPolynomial.T b.1 * hh
          · simp [value, he, Int.cast_add, add_mul, add_assoc]
        · simp only [value, ih]
          ring

theorem value_add (p q : Poly) : value (add p q) = value p + value q := by
  induction p with
  | nil => simp [add, value]
  | cons a rest ih =>
    change value (insert a (add rest q)) = value (a :: rest) + value q
    rw [value_insert, ih]
    simp [value, add_assoc]

theorem value_mono (e c : Int) : value (mono e c) =
    (c : LaurentPolynomial ℤ) * LaurentPolynomial.T e := by
  by_cases h : c = 0 <;> simp [mono, h, value]

theorem value_termMul (a : Term) (p : Poly) : value (termMul a p) =
    ((a.2 : LaurentPolynomial ℤ) * LaurentPolynomial.T a.1) * value p := by
  induction p with
  | nil => simp [termMul, value]
  | cons b rest ih =>
    simp only [termMul, value_insert, value, ih, Int.cast_mul, LaurentPolynomial.T_add]
    ring

theorem value_mul (p q : Poly) : value (mul p q) = value p * value q := by
  induction p with
  | nil => simp [mul, value]
  | cons a rest ih => simp only [mul, value_add, value_termMul, ih, value]; ring

theorem value_sum (ps : List Poly) : value (sum ps) = (ps.map value).sum := by
  induction ps with
  | nil => simp [sum, value]
  | cons p rest ih => simp [sum, value_add, ih]

/-- Common-meridian abelianized Fox derivative, computed on signed words. -/
def derivative (j : Nat) : List (FoxDerivative.Letter Nat) → Poly
  | [] => []
  | a :: rest => add
      (if a.1 = j then if a.2 then mono 0 1 else mono (-1) (-1) else [])
      (mul (mono (if a.2 then 1 else -1) 1) (derivative j rest))

theorem derivative_value (j : Nat) (word : List (FoxDerivative.Letter Nat)) :
    value (derivative j word) = FoxDerivative.derivative
      (LaurentPolynomial.T 1 : LaurentPolynomial ℤ) (LaurentPolynomial.T (-1)) j word := by
  induction word with
  | nil => rfl
  | cons a rest ih =>
    obtain ⟨i, sign⟩ := a
    cases sign <;> by_cases h : i = j <;>
      simp [derivative, value_add, value_mul, value_mono, value, ih,
        FoxDerivative.derivative, FoxDerivative.letterDerivative, FoxDerivative.letterValue, h]

/-- The formal values of t and t⁻¹ are inverse in Mathlib's Laurent ring. -/
theorem variable_inverse :
    (LaurentPolynomial.T 1 : LaurentPolynomial ℤ) * LaurentPolynomial.T (-1) = 1 := by
  rw [← LaurentPolynomial.T_add]
  norm_num

/-- A signed monomial is an actual unit of the Laurent ring. -/
theorem signed_monomial_isUnit (e s : Int) (h : s = 1 ∨ s = -1) :
    IsUnit ((s : LaurentPolynomial ℤ) * LaurentPolynomial.T e) := by
  rcases h with rfl | rfl
  · simpa using (LaurentPolynomial.isUnit_T (R := ℤ) e)
  · simpa using (LaurentPolynomial.isUnit_T (R := ℤ) e).neg

theorem derivative_freeGroup (j : Nat) (word : List (FoxDerivative.Letter Nat)) :
    value (derivative j word) = FoxDerivative.groupDerivative
      (LaurentPolynomial.T 1 : LaurentPolynomial ℤ) (LaurentPolynomial.T (-1))
      variable_inverse j (FreeGroup.mk word) := derivative_value j word

/-- First-row Laplace expansion over a finite matrix. This implementation is
deliberately independent of the browser's subset dynamic program. -/
def determinant : (n : Nat) → Matrix (Fin n) (Fin n) Poly → Poly
  | 0, _ => mono 0 1
  | n+1, m => sum ((List.finRange (n+1)).map fun j =>
      mul (mono 0 ((-1 : Int)^j.val))
        (mul (m 0 j) (determinant n (m.submatrix Fin.succ j.succAbove))))

/-- The executable exact determinant has Mathlib's matrix determinant semantics,
including the empty matrix, all signs and arbitrary negative Laurent exponents. -/
theorem determinant_value (n : Nat) (m : Matrix (Fin n) (Fin n) Poly) :
    value (determinant n m) = Matrix.det (fun i j => value (m i j)) := by
  induction n with
  | zero => simp [determinant, value_mono, Matrix.det_isEmpty]
  | succ n ih =>
    rw [determinant, value_sum]
    simp only [List.map_map, Function.comp_def, value_mul, value_mono,
      LaurentPolynomial.T_zero, mul_one, Int.cast_pow, Int.cast_neg, Int.cast_one, ih]
    rw [Matrix.det_succ_row_zero]
    simp only [Matrix.submatrix_apply]
    rw [← List.ofFn_eq_map, List.sum_ofFn]
    apply Finset.sum_congr rfl
    intro j _
    exact (mul_assoc _ _ _).symm

end KnotLab.FoxAlgebra
`;export{e as default};