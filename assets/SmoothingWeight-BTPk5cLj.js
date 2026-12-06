var e=`import KnotLab.TwoStrand

/-! # A computable Laurent representation for a single smoothing term -/

namespace KnotLab.SmoothingWeight

open TL

/-- A signed Laurent exponent and its exact integer coefficient. -/
abbrev Term := Int × Int

private def shifted (offset : Int) (term : Term) : Term :=
  (term.1 + offset, -term.2)

private def insert (term : Term) : List Term → List Term
  | [] => [term]
  | next :: rest =>
    if term.1 < next.1 then term :: next :: rest
    else if term.1 = next.1 then (term.1, term.2 + next.2) :: rest
    else next :: insert term rest

/-- Sorted coefficients of one state with given A-minus-B exponent and a
specified number of extra circles. Each multiplication by δ shifts the
exponents in both directions by two and negates the coefficients. -/
def coefficients (exponent : Int) : Nat → List Term
  | 0 => [(exponent, 1)]
  | count + 1 =>
    let previous := coefficients exponent count
    (previous.map (shifted 2)).foldr insert (previous.map (shifted (-2)))

private noncomputable def monomial (term : Term) : LaurentPolynomial ℤ :=
  (term.2 : LaurentPolynomial ℤ) * weight term.1

/-- Interpret a finite coefficient list in the same Laurent ring used by the
formal bracket, summing any repeated exponents. -/
noncomputable def value : List Term → LaurentPolynomial ℤ
  | [] => 0
  | term :: rest => monomial term + value rest

private theorem value_insert (term : Term) (terms : List Term) :
    value (insert term terms) = monomial term + value terms := by
  induction terms with
  | nil => rfl
  | cons next rest ih =>
    rw [insert]
    split
    · rfl
    · split
      · rename_i same
        simp [value, monomial, same, add_mul, add_assoc]
      · simp only [value, ih]
        ring

private theorem value_fold (terms start : List Term) :
    value (terms.foldr insert start) = value terms + value start := by
  induction terms with
  | nil => simp [value]
  | cons term rest ih =>
    simp [value, value_insert, ih, add_assoc]

private theorem value_shifted (terms : List Term) (offset : Int) :
    value (terms.map (shifted offset)) = - (value terms * weight offset) := by
  induction terms with
  | nil => simp [value]
  | cons term rest ih =>
    have weightAdd : weight (term.1 + offset) = weight term.1 * weight offset :=
      LaurentPolynomial.T_add _ _
    simp only [List.map_cons, value, ih, monomial, shifted, Int.cast_neg, weightAdd]
    ring

private theorem delta_eq : TwoStrand.delta = -weight 2 - weight (-2) := by
  have positive : weight 1 * weight 1 = weight 2 := (LaurentPolynomial.T_add 1 1).symm
  have negative : weight (-1) * weight (-1) = weight (-2) := (LaurentPolynomial.T_add (-1) (-1)).symm
  rw [TwoStrand.delta, loopValue, positive, negative]
  ring

/-- The executable coefficient list is exactly the formal state contribution
when the number of extra circles is the closed circle count minus one. -/
theorem coefficients_value (exponent : Int) (count : Nat) :
    value (coefficients exponent count) = weight exponent * TwoStrand.delta ^ count := by
  induction count with
  | zero => simp [coefficients, value, monomial]
  | succ count ih =>
    rw [coefficients, value_fold, value_shifted, value_shifted, ih, pow_succ, delta_eq]
    ring

end KnotLab.SmoothingWeight
`;export{e as default};