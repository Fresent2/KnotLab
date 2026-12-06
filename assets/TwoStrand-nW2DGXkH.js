var e=`import KnotLab.Certificates
import KnotLab.TemperleyLieb

/-! # Bracket and Jones polynomials of two-strand annular closures
The two boundary matchings have different loop counts on closure. The through
matching closes to two circles and the turn matching closes to one. Stacking
already accounts for circles created before closure. The certificate result applies
to the two-strand annular word model.
-/
namespace KnotLab.TwoStrand

open TL

/-- The loop factor at the bracket weights A and A⁻¹. -/
noncomputable def delta : LaurentPolynomial ℤ :=
  loopValue (weight 1) (weight (-1))

/-- Evaluate a signed crossing in the two boundary matchings. The zero extension is the unit.
A valid two-strand word uses only the generators 1 and -1. -/
noncomputable def generator (g : Int) : Pairing (LaurentPolynomial ℤ) :=
  if 0 < g then crossing (weight 1) (weight (-1))
  else if g < 0 then crossing (weight (-1)) (weight 1)
  else unit

/-- Expand a two-strand word by stacking its crossing expansions in order. -/
noncomputable def evaluate : List Int → Pairing (LaurentPolynomial ℤ)
  | [] => unit
  | g :: tail => stack delta (generator g) (evaluate tail)

/-- Connect the ends of each strand in the annulus, with one circle valued at one. -/
noncomputable def close (pairing : Pairing (LaurentPolynomial ℤ)) : LaurentPolynomial ℤ :=
  delta * pairing.through + pairing.turn

/-- The closure bracket of a two-strand braid word. -/
noncomputable def bracket (word : List Int) : LaurentPolynomial ℤ := close (evaluate word)

/-- Writhe is the sum of the oriented crossing signs. -/
def writhe (word : List Int) : Int := (word.map Int.sign).sum

/-- The Laurent monomial (-A³) raised to minus the integer writhe. -/
noncomputable def normalization (w : Int) : LaurentPolynomial ℤ :=
  if w % 2 = 0 then weight (-3 * w) else -weight (-3 * w)

/-- The writhe-normalized Jones polynomial of a two-strand closure in the A variable. -/
noncomputable def jones (word : List Int) : LaurentPolynomial ℤ :=
  normalization (writhe word) * bracket word

private theorem stack_left_unit (pairing : Pairing (LaurentPolynomial ℤ)) :
    stack delta unit pairing = pairing := by
  ext <;> simp [stack, unit]

/-- Evaluating the concatenation stacks the two evaluated windows. -/
theorem evaluate_append (left right : List Int) :
    evaluate (left ++ right) = stack delta (evaluate left) (evaluate right) := by
  induction left with
  | nil => exact (stack_left_unit _).symm
  | cons g tail ih =>
    simp only [List.cons_append, evaluate, ih, stack_assoc]

private theorem valid_generator {g : Int} (valid : Braid.GeneratorValid 2 g) :
    g = 1 ∨ g = -1 := by
  change 0 < g.natAbs ∧ g.natAbs < 2 at valid
  have absOne : g.natAbs = 1 := by omega
  exact Int.natAbs_eq_natAbs_iff.mp (show g.natAbs = (1 : Int).natAbs from absOne)

/-- The opposite crossing pair evaluates to the through matching in either order. -/
theorem generator_inverse {g : Int} (valid : Braid.GeneratorValid 2 g) :
    stack delta (generator g) (generator (-g)) = unit := by
  rcases valid_generator valid with h | h
  · subst g
    simpa [generator, delta] using r2_laurent
  · subst g
    have reversed : weight (-1) * weight 1 = 1 := by
      rw [mul_comm, weight_inverse]
    have loopSymm : loopValue (weight (-1)) (weight 1) = delta := by
      simp only [delta, loopValue, add_comm]
    simpa [generator, loopSymm] using inverse_crossings (weight (-1)) (weight 1) reversed

/-- Inserting an inverse pair in any two-strand word leaves its boundary expansion unchanged. -/
theorem evaluate_insert {g : Int} (left right : List Int) (valid : Braid.GeneratorValid 2 g) :
    evaluate (left ++ [g, -g] ++ right) = evaluate (left ++ right) := by
  have pair : evaluate [g, -g] = unit := by
    simp only [evaluate, stack_unit, generator_inverse valid]
  simp only [evaluate_append, pair, stack_unit]

/-- Writhe adds under word concatenation. -/
theorem writhe_append (left right : List Int) :
    writhe (left ++ right) = writhe left + writhe right := by
  simp [writhe, List.sum_append]

/-- Inserting opposite signs contributes zero writhe. -/
theorem writhe_insert (g : Int) (left right : List Int) :
    writhe (left ++ [g, -g] ++ right) = writhe (left ++ right) := by
  simp [writhe, List.sum_append]

/-- A two-strand Reidemeister II step preserves the bracket of the annular closure. -/
theorem bracket_of_step {before after : Braid.Diagram} (width : before.strands = 2)
    (step : Braid.ReidemeisterStep before after) :
    bracket before.word = bracket after.word := by
  cases step with
  | insert n left right g valid =>
    change n = 2 at width
    subst n
    exact congrArg close (evaluate_insert left right valid).symm
  | remove n left right g valid =>
    change n = 2 at width
    subst n
    exact congrArg close (evaluate_insert left right valid)

/-- A Reidemeister II step preserves writhe in either direction. -/
theorem writhe_of_step {before after : Braid.Diagram} (step : Braid.ReidemeisterStep before after) :
    writhe before.word = writhe after.word := by
  cases step with
  | insert n left right g valid => exact (writhe_insert g left right).symm
  | remove n left right g valid => exact writhe_insert g left right

/-- On two strands, a Reidemeister II step preserves the writhe-normalized Jones polynomial. -/
theorem jones_of_step {before after : Braid.Diagram} (width : before.strands = 2)
    (step : Braid.ReidemeisterStep before after) :
    jones before.word = jones after.word := by
  rw [jones, jones, bracket_of_step width step, writhe_of_step step]

/-- An accepted two-strand RII certificate implies equality of both closure polynomials. -/
theorem invariants_of_check {c : Certificate.Certificate} (width : c.before.strands = 2)
    (accepted : Certificate.check c = true) :
    bracket c.before.word = bracket c.after.word ∧ jones c.before.word = jones c.after.word := by
  have step := Certificate.check_sound accepted
  exact ⟨bracket_of_step width step, jones_of_step width step⟩

/-! ## Closed-form regression examples
The empty word closes to two circles. A single crossing closes to an unknot of either sign.
The positive trefoil Jones value is stated in the A variable, with t = A⁻⁴.
-/

private theorem weight_mul (i j : Int) : weight i * weight j = weight (i + j) :=
  (LaurentPolynomial.T_add i j).symm

private theorem weight_zero : weight 0 = 1 := LaurentPolynomial.T_zero

private theorem delta_monomials : delta = -weight 2 - weight (-2) := by
  unfold delta loopValue
  rw [weight_mul, weight_mul]
  change -(weight 2 + weight (-2)) = -weight 2 - weight (-2)
  ring

private theorem bracket_positive : bracket [1] = -weight 3 := by
  simp [bracket, evaluate, stack_unit, generator, close, crossing, delta_monomials,
    sub_mul, neg_mul, weight_mul]

private theorem bracket_negative : bracket [-1] = -weight (-3) := by
  simp [bracket, evaluate, stack_unit, generator, close, crossing, delta_monomials,
    sub_mul, neg_mul, weight_mul]
  ring

example : bracket [] = delta := by
  simp [bracket, evaluate, close, unit]

example : jones [1] = 1 := by
  rw [jones, bracket_positive, show writhe [1] = 1 from rfl]
  simp [normalization, weight_mul, weight_zero]

example : jones [-1] = 1 := by
  rw [jones, bracket_negative, show writhe [-1] = -1 from rfl]
  simp [normalization, weight_mul, weight_zero]

private theorem evaluate_trefoil :
    evaluate [1, 1, 1] = ⟨weight 3, weight 1 - weight (-3) + weight (-7)⟩ := by
  apply Pairing.ext <;>
    simp [evaluate, generator, stack, unit, crossing, delta_monomials, mul_add,
      mul_sub, sub_mul, neg_mul, mul_neg, weight_mul, weight_zero]
  ring

private theorem bracket_trefoil :
    bracket [1, 1, 1] = -weight 5 - weight (-3) + weight (-7) := by
  rw [bracket, evaluate_trefoil]
  simp [close, delta_monomials, sub_mul, neg_mul, weight_mul]
  ring

example : jones [1, 1, 1] = weight (-4) + weight (-12) - weight (-16) := by
  rw [jones, bracket_trefoil, show writhe [1, 1, 1] = 3 from rfl]
  simp [normalization, mul_sub, mul_add, neg_mul, mul_neg, weight_mul]
  ring

/-- The trefoil insertion certificate witnesses equality of the two displayed Jones values. -/
example : jones [1, 1, 1] = jones [1, -1, 1, 1, 1] := by
  let c : Certificate.Certificate :=
    ⟨1, ⟨2, [1, 1, 1]⟩, ⟨2, [1, -1, 1, 1, 1]⟩, ⟨"r2.insert", 0, 1, ⟨1, 2, "forward"⟩⟩⟩
  exact (invariants_of_check (c := c) rfl (by decide)).2

end KnotLab.TwoStrand\r
`;export{e as default};