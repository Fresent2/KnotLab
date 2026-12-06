var e=`import Mathlib.Algebra.Polynomial.Laurent
import Mathlib.Data.Fintype.Card
import Mathlib.GroupTheory.FreeGroup.Basic
import Mathlib.Tactic.Ring
import Mathlib.Tactic.LinearCombination

/-! # Abelianized Fox calculus on signed words

The coefficient ring is a commutative ring, with specified inverse values \`t,u\`.
Every positive meridian is evaluated at \`t\`, every negative meridian at \`u\`.
This is the common-meridian abelianized Fox derivative. Cancellation establishes
a well-defined map on Mathlib's \`FreeGroup\` quotient. The noncommutative group
ring derivative and the topological Alexander module identification are separate.
-/
namespace KnotLab.FoxDerivative

variable {α R : Type*} [DecidableEq α] [CommRing R]

/-- A generator and its sign: \`true\` means positive, \`false\` inverse. -/
abbrev Letter (α : Type*) := α × Bool

/-- The inverse signed letter. -/
def inverseLetter (a : Letter α) : Letter α := (a.1, !a.2)

/-- Evaluation of one signed letter under the common-meridian abelianization. -/
def letterValue (t u : R) (a : Letter α) : R := if a.2 then t else u

/-- The derivative of one letter with respect to the chosen generator. -/
def letterDerivative (u : R) (j : α) (a : Letter α) : R :=
  if a.1 = j then (if a.2 then 1 else -u) else 0

/-- Multiplicative abelianization of a word, before any free reduction. -/
def value (t u : R) : List (Letter α) → R
  | [] => 1
  | a :: w => letterValue t u a * value t u w

/-- Fox derivative after abelianization, using the prefix-product rule. -/
def derivative (t u : R) (j : α) : List (Letter α) → R
  | [] => 0
  | a :: w => letterDerivative u j a + letterValue t u a * derivative t u j w

/-- Empty words have zero derivative. -/
theorem derivative_nil (t u : R) (j : α) : derivative t u j [] = 0 := rfl

/-- Positive generator formula, without requiring distinct generators. -/
theorem derivative_positive (t u : R) (i j : α) :
    derivative t u j [(i, true)] = if i = j then 1 else 0 := by
  simp [derivative, letterDerivative]

/-- Inverse generator formula. The value of the inverse variable is \`u\`. -/
theorem derivative_negative (t u : R) (i j : α) :
    derivative t u j [(i, false)] = if i = j then -u else 0 := by
  simp [derivative, letterDerivative]

omit [DecidableEq α] in
/-- Word evaluation respects concatenation. -/
theorem value_append (t u : R) (v w : List (Letter α)) :
    value t u (v ++ w) = value t u v * value t u w := by
  induction v with
  | nil => simp [value]
  | cons a v ih => simp [value, ih, mul_assoc]

/-- The full product rule for arbitrary signed words. -/
theorem derivative_append (t u : R) (j : α) (v w : List (Letter α)) :
    derivative t u j (v ++ w) = derivative t u j v + value t u v * derivative t u j w := by
  induction v with
  | nil => simp [derivative, value]
  | cons a v ih =>
    simp only [List.cons_append, derivative, value, ih]
    ring

omit [DecidableEq α] in
/-- The two values of a letter and its inverse multiply to one. -/
theorem inverse_letter_value (t u : R) (htu : t * u = 1) (a : Letter α) :
    letterValue t u a * letterValue t u (inverseLetter a) = 1 := by
  obtain ⟨i, b⟩ := a
  cases b <;> simp [letterValue, inverseLetter, mul_comm, htu]

omit [DecidableEq α] in
/-- Evaluation is unchanged by deleting one adjacent inverse pair. -/
theorem value_cancel (t u : R) (htu : t * u = 1) (a : Letter α) (w : List (Letter α)) :
    value t u (a :: inverseLetter a :: w) = value t u w := by
  simp only [value, ← mul_assoc, inverse_letter_value t u htu, one_mul]

/-- Derivatives are unchanged by deleting one adjacent inverse pair. -/
theorem derivative_cancel (t u : R) (htu : t * u = 1) (j : α)
    (a : Letter α) (w : List (Letter α)) :
    derivative t u j (a :: inverseLetter a :: w) = derivative t u j w := by
  obtain ⟨i, b⟩ := a
  cases b <;> by_cases hij : i = j <;>
    simp [derivative, letterDerivative, inverseLetter, letterValue, hij] <;>
    first | linear_combination (derivative t u j w) * htu |
      linear_combination (derivative t u j w - 1) * htu

/-- Elementary free reduction is respected inside an arbitrary word context. -/
theorem derivative_cancel_context (t u : R) (htu : t * u = 1) (j : α)
    (v w : List (Letter α)) (a : Letter α) :
    derivative t u j (v ++ a :: inverseLetter a :: w) = derivative t u j (v ++ w) := by
  rw [derivative_append, derivative_append, derivative_cancel t u htu]


omit [DecidableEq α] in
/-- Evaluation is unchanged by deleting an inverse pair in any context. -/
theorem value_cancel_context (t u : R) (htu : t * u = 1)
    (v w : List (Letter α)) (a : Letter α) :
    value t u (v ++ a :: inverseLetter a :: w) = value t u (v ++ w) := by
  rw [value_append, value_append, value_cancel t u htu]

/-- Abelianization of the actual Mathlib free group into the coefficient monoid. -/
def evaluation (t u : R) (htu : t * u = 1) : FreeGroup α →* R where
  toFun := Quot.lift (value t u) (by
    intro v w h
    cases h
    exact value_cancel_context t u htu _ _ _)
  map_one' := rfl
  map_mul' := by
    rintro ⟨v⟩ ⟨w⟩
    exact value_append t u v w

/-- Descent of the abelianized Fox derivative to Mathlib's free group. -/
def groupDerivative (t u : R) (htu : t * u = 1) (j : α) : FreeGroup α → R :=
  Quot.lift (derivative t u j) (by
    intro v w h
    cases h
    exact derivative_cancel_context t u htu j _ _ _)

/-- Computing on a representing word agrees with the quotient-level derivative. -/
theorem groupDerivative_mk (t u : R) (htu : t * u = 1) (j : α) (w : List (Letter α)) :
    groupDerivative t u htu j (FreeGroup.mk w) = derivative t u j w := rfl

/-- The unit of the free group has derivative zero. -/
theorem groupDerivative_one (t u : R) (htu : t * u = 1) (j : α) :
    groupDerivative t u htu j 1 = 0 := rfl

/-- Product rule on the free group, not only on lists of letters. -/
theorem groupDerivative_mul (t u : R) (htu : t * u = 1) (j : α) (v w : FreeGroup α) :
    groupDerivative t u htu j (v*w) = groupDerivative t u htu j v +
      evaluation t u htu v * groupDerivative t u htu j w := by
  obtain ⟨v⟩ := v
  obtain ⟨w⟩ := w
  exact derivative_append t u j v w

/-- The inverse rule follows from differentiating the identity w⁻¹w=1. -/
theorem groupDerivative_inv (t u : R) (htu : t * u = 1) (j : α) (w : FreeGroup α) :
    groupDerivative t u htu j w⁻¹ =
      -(evaluation t u htu w⁻¹ * groupDerivative t u htu j w) := by
  have h := groupDerivative_mul t u htu j w⁻¹ w
  rw [inv_mul_cancel, groupDerivative_one] at h
  exact eq_neg_of_add_eq_zero_left h.symm

/-- Derivative of a positive Wirtinger relator. Repeated arc labels add normally. -/
theorem wirtinger_positive (t u : R) (htu : t * u = 1) (o a b j : α) :
    derivative t u j [(o,true),(a,true),(o,false),(b,false)] =
      (1-t) * (if o=j then 1 else 0) + t * (if a=j then 1 else 0) - (if b=j then 1 else 0) := by
  by_cases ho : o=j <;> by_cases ha : a=j <;> by_cases hb : b=j <;>
    simp [derivative, letterValue, letterDerivative, ho, ha, hb] <;>
    first | linear_combination (t * u + 1) * htu |
      linear_combination -(t * u + 1) * htu |
      linear_combination -t * htu |
      linear_combination (-t - t * u - 1) * htu

/-- Derivative of a negative Wirtinger relator. -/
theorem wirtinger_negative (t u : R) (htu : t * u = 1) (o a b j : α) :
    derivative t u j [(o,false),(a,true),(o,true),(b,false)] =
      (1-u) * (if o=j then 1 else 0) + u * (if a=j then 1 else 0) - (if b=j then 1 else 0) := by
  by_cases ho : o=j <;> by_cases ha : a=j <;> by_cases hb : b=j <;>
    simp [derivative, letterValue, letterDerivative, ho, ha, hb] <;>
    first | linear_combination (t * u + 1) * htu |
      linear_combination -(t * u + 1) * htu |
      linear_combination -t * u * htu |
      linear_combination htu


/-- The fundamental identity for one letter. -/
theorem letter_fundamental [Fintype α] (t u : R) (htu : t*u=1) (a : Letter α) :
    (∑ j, letterDerivative u j a * (t-1)) = letterValue t u a - 1 := by
  rw [← Finset.sum_mul]
  have hs : (∑ j, letterDerivative u j a) = if a.2 then 1 else -u := by
    simp only [letterDerivative]
    rw [Finset.sum_ite_eq]
    simp
  rw [hs]
  obtain ⟨i,b⟩ := a
  cases b <;> simp only [letterValue, Bool.false_eq_true, ↓reduceIte]
  · linear_combination -htu
  · ring

/-- Fox's fundamental formula after common-meridian abelianization. -/
theorem fundamental_identity [Fintype α] (t u : R) (htu : t*u=1)
    (w : List (Letter α)) :
    (∑ j, derivative t u j w * (t-1)) = value t u w - 1 := by
  induction w with
  | nil => simp [derivative, value]
  | cons a w ih =>
    simp only [derivative, value]
    calc
      (∑ j, (letterDerivative u j a + letterValue t u a * derivative t u j w) * (t-1)) =
        (∑ j, letterDerivative u j a * (t-1)) +
          letterValue t u a * (∑ j, derivative t u j w * (t-1)) := by
        simp only [add_mul, Finset.sum_add_distrib, mul_assoc, Finset.mul_sum]
      _ = (letterValue t u a - 1) + letterValue t u a * (value t u w - 1) := by
        rw [letter_fundamental t u htu, ih]
      _ = letterValue t u a * value t u w - 1 := by ring

/-- The same fundamental formula on Mathlib's free group. -/
theorem group_fundamental_identity [Fintype α] (t u : R) (htu : t*u=1)
    (w : FreeGroup α) :
    (∑ j, groupDerivative t u htu j w * (t-1)) = evaluation t u htu w - 1 := by
  obtain ⟨w⟩ := w
  exact fundamental_identity t u htu w

/-- Summing a local matrix row gives zero, including coincident labels. -/
theorem wirtinger_row_sum [Fintype α] (s : R) (o a b : α) :
    (∑ j, ((1-s) * (if o=j then (1:R) else 0) + s * (if a=j then 1 else 0) -
      (if b=j then 1 else 0))) = 0 := by
  simp [Finset.sum_add_distrib, Finset.sum_sub_distrib]

/-- There are exactly two choices at each of \`n\` crossings. -/
theorem smoothing_state_count (n : ℕ) : Fintype.card (Fin n → Bool) = 2 ^ n := by
  simp

end KnotLab.FoxDerivative
`;export{e as default};