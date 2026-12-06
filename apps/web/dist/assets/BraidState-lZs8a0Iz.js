var e=`import KnotLab.TwoStrand
import Mathlib.Algebra.BigOperators.Ring.List
import Mathlib.Algebra.FreeAlgebra
import Mathlib.Algebra.RingQuot

/-! # State expansion of local braid layers

Explicit smoothing choices and layer-by-layer expansion agree in any semiring.
For a Temperley–Lieb representation, a turnback at an adjacent pair squares to
one circle times itself. This local law is enough for RII in a word with any
number of strands. The correspondence from an entire wiring graph to such a
representation is separate from the algebraic statements here.
-/

namespace KnotLab.BraidState

/-- The products for all choices from a list of two-term layers, including repeated products. -/
def stateProducts {S : Type*} [Monoid S] : List (S × S) → List S
  | [] => [1]
  | (through, turnback) :: right =>
    (stateProducts right).map (through * ·) ++ (stateProducts right).map (turnback * ·)

/-- Summing over all smoothings agrees with multiplying the two-term layer expansions. -/
theorem sum_stateProducts {S : Type*} [Semiring S] (layers : List (S × S)) :
    (stateProducts layers).sum = (layers.map fun layer => layer.1 + layer.2).prod := by
  induction layers with
  | nil => simp [stateProducts]
  | cons layer right ih =>
    rcases layer with ⟨through, turnback⟩
    simp only [stateProducts, List.sum_append, List.map_cons, List.prod_cons, add_mul, ← ih]
    congr 1 <;> simpa using List.sum_map_mul_left (l := stateProducts right) (f := id) _

/-- There is one term per binary smoothing choice, even when products coincide. -/
theorem length_stateProducts {S : Type*} [Monoid S] (layers : List (S × S)) :
    (stateProducts layers).length = 2 ^ layers.length := by
  induction layers with
  | nil => simp [stateProducts]
  | cons layer right ih =>
    rcases layer with ⟨through, turnback⟩
    simp only [stateProducts, List.length_append, List.length_map, ih, List.length_cons, pow_succ, mul_two]

/-- A family of local turnbacks satisfying the square relation at every valid adjacent pair. -/
structure LocalOperators (R S : Type*) [CommRing R] [Ring S] [Algebra R S]
    (δ : R) (strands : Nat) where
  turnback : Nat → S
  turnback_square : ∀ i, 0 < i → i < strands → turnback i * turnback i = δ • turnback i

section Algebra

variable {R : Type} {S : Type*} [CommRing R] [Ring S] [Algebra R S]

/-- Through and turnback weights for one signed generator. A zero encodes an identity layer. -/
def generatorTerms (a b : R) (e : Nat → S) (g : Int) : S × S :=
  if 0 < g then (a • 1, b • e g.natAbs)
  else if g < 0 then (b • 1, a • e g.natAbs)
  else (1, 0)

/-- A word expansion obtained by explicitly enumerating its smoothing states. -/
def expand (a b : R) (e : Nat → S) (word : List Int) : S :=
  (stateProducts (word.map (generatorTerms a b e))).sum

/-- The same expansion can be computed by multiplying the aggregated layers. -/
theorem expand_eq_prod (a b : R) (e : Nat → S) (word : List Int) :
    expand a b e word =
      (word.map fun g => (generatorTerms a b e g).1 + (generatorTerms a b e g).2).prod := by
  rw [expand, sum_stateProducts, List.map_map]
  rfl

/-- Cutting a word into two pieces gives the product of their independent expansions. -/
theorem expand_append (a b : R) (e : Nat → S) (left right : List Int) :
    expand a b e (left ++ right) = expand a b e left * expand a b e right := by
  simp only [expand_eq_prod, List.map_append, List.prod_append]

/-- The inverse-pair identity follows from the single underlying turnback square law. -/
theorem inverse_layers (a b : R) (ab : a * b = 1) (e : S)
    (sq : e * e = TL.loopValue a b • e) :
    (a • (1 : S) + b • e) * (b • (1 : S) + a • e) = 1 := by
  have ba : b * a = 1 := by simpa only [mul_comm b a] using ab
  simp only [add_mul, mul_add, smul_mul_smul_comm, one_mul, mul_one, ab, one_smul, sq, ba]
  have cancel : b * b + (a * a + TL.loopValue a b) = 0 := by
    unfold TL.loopValue
    ring
  simp only [add_assoc, ← add_smul, cancel, zero_smul, add_zero]

/-- Either order of opposite crossings expands to the identity whenever the generator is valid. -/
theorem expand_inverse_pair (a b : R) (ab : a * b = 1) {strands : Nat}
    (operators : LocalOperators R S (TL.loopValue a b) strands) {g : Int}
    (valid : Braid.GeneratorValid strands g) : expand a b operators.turnback [g, -g] = 1 := by
  have sq := operators.turnback_square g.natAbs valid.1 valid.2
  have nonzero : g ≠ 0 := by
    intro zero
    subst g
    exact (Nat.lt_irrefl 0) valid.1
  rcases lt_or_gt_of_ne nonzero with neg | pos
  · have ba : b * a = 1 := by simpa only [mul_comm b a] using ab
    have square : operators.turnback g.natAbs * operators.turnback g.natAbs =
        TL.loopValue b a • operators.turnback g.natAbs := by
      simpa only [TL.loopValue, add_comm (b * b) (a * a)] using sq
    have opp : 0 < -g := by omega
    have notPos : ¬ 0 < g := by omega
    simp only [expand_eq_prod, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one,
      generatorTerms, notPos, neg, opp, if_true, if_false, Int.natAbs_neg]
    exact inverse_layers b a ba _ square
  · have opp : -g < 0 := by omega
    have notPos : ¬ 0 < -g := by omega
    simp only [expand_eq_prod, List.map_cons, List.map_nil, List.prod_cons, List.prod_nil, mul_one,
      generatorTerms, notPos, pos, opp, if_true, if_false, Int.natAbs_neg]
    exact inverse_layers a b ab _ sq

/-- A valid inverse pair can be erased within any prefix and suffix. -/
theorem expand_insert (a b : R) (ab : a * b = 1) {strands : Nat}
    (operators : LocalOperators R S (TL.loopValue a b) strands) (left right : List Int)
    {g : Int} (valid : Braid.GeneratorValid strands g) :
    expand a b operators.turnback (left ++ [g, -g] ++ right) =
      expand a b operators.turnback (left ++ right) := by
  simp only [expand_append, expand_inverse_pair a b ab operators valid, mul_one]

/-- The full word expansion is invariant under either direction of an oriented RII step. -/
theorem expand_of_step (a b : R) (ab : a * b = 1) {before after : Braid.Diagram}
    (operators : LocalOperators R S (TL.loopValue a b) before.strands)
    (step : Braid.ReidemeisterStep before after) :
    expand a b operators.turnback before.word = expand a b operators.turnback after.word := by
  cases step with
  | insert n left right g valid => exact (expand_insert a b ab operators left right valid).symm
  | remove n left right g valid => exact expand_insert a b ab operators left right valid

end Algebra

section Laurent

variable {S : Type*} [Ring S] [Algebra (LaurentPolynomial ℤ) S]

/-- The bracket obtained by applying a chosen linear closure to the sum over all states. -/
noncomputable def closedBracket (e : Nat → S) (closure : S →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ)
    (word : List Int) : LaurentPolynomial ℤ :=
  closure (expand (TL.weight 1) (TL.weight (-1)) e word)

/-- The bracket is the sum of closures of the weighted smoothing states. -/
theorem closedBracket_eq_stateSum (e : Nat → S)
    (closure : S →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ) (word : List Int) :
    closedBracket e closure word =
      ((stateProducts (word.map (generatorTerms (TL.weight 1) (TL.weight (-1)) e))).map closure).sum := by
  rw [closedBracket, expand, map_list_sum]

/-- Writhe normalization of the bracket obtained from the chosen representation. -/
noncomputable def normalizedJones (e : Nat → S) (closure : S →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ)
    (word : List Int) : LaurentPolynomial ℤ :=
  TwoStrand.normalization (TwoStrand.writhe word) * closedBracket e closure word

/-- Every linear closure preserves the expanded bracket along an oriented RII step. -/
theorem closedBracket_of_step {before after : Braid.Diagram}
    (operators : LocalOperators (LaurentPolynomial ℤ) S TwoStrand.delta before.strands)
    (closure : S →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ)
    (step : Braid.ReidemeisterStep before after) :
    closedBracket operators.turnback closure before.word = closedBracket operators.turnback closure after.word :=
  congrArg closure (expand_of_step _ _ TL.weight_inverse operators step)

/-- Accepted certificates preserve both state-sum polynomials in any such representation. -/
theorem invariants_of_check {c : Certificate.Certificate}
    (operators : LocalOperators (LaurentPolynomial ℤ) S TwoStrand.delta c.before.strands)
    (closure : S →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ)
    (accepted : Certificate.check c = true) :
    closedBracket operators.turnback closure c.before.word = closedBracket operators.turnback closure c.after.word ∧
      normalizedJones operators.turnback closure c.before.word = normalizedJones operators.turnback closure c.after.word := by
  have step := Certificate.check_sound accepted
  have same := closedBracket_of_step operators closure step
  refine ⟨same, ?_⟩
  simp only [normalizedJones, same, TwoStrand.writhe_of_step step]

end Laurent

/-! ## The universal quadratic algebra

Use only the turnback square relations. This quotient is sufficient for RII;
relations for neighboring and distant generators are outside its presentation.
-/

/-- The one-based index of a legal adjacent pair in a braid. -/
abbrev Adjacent (strands : Nat) := {i : Nat // 0 < i ∧ i < strands}

/-- The quadratic relations on the noncommutative free Laurent algebra of turnbacks. -/
inductive TurnbackRelation (strands : Nat) :
    FreeAlgebra (LaurentPolynomial ℤ) (Adjacent strands) →
    FreeAlgebra (LaurentPolynomial ℤ) (Adjacent strands) → Prop
  | square (i : Adjacent strands) : TurnbackRelation strands
      (FreeAlgebra.ι _ i * FreeAlgebra.ι _ i) (TwoStrand.delta • FreeAlgebra.ι _ i)

/-- Universal Laurent algebra on the adjacent turnbacks subject to their square relations. -/
abbrev TurnbackAlgebra (strands : Nat) := RingQuot (TurnbackRelation strands)

/-- The canonical family of turnback operators in the quadratic quotient. -/
noncomputable def universalOperators (strands : Nat) :
    LocalOperators (LaurentPolynomial ℤ) (TurnbackAlgebra strands) TwoStrand.delta strands where
  turnback i :=
    if valid : 0 < i ∧ i < strands then
      RingQuot.mkAlgHom _ _ (FreeAlgebra.ι _ ⟨i, valid⟩)
    else 0
  turnback_square i lower upper := by
    simp only [dif_pos (And.intro lower upper)]
    let q := RingQuot.mkAlgHom (LaurentPolynomial ℤ) (TurnbackRelation strands)
    let x := FreeAlgebra.ι (LaurentPolynomial ℤ) (⟨i, lower, upper⟩ : Adjacent strands)
    change q x * q x = TwoStrand.delta • q x
    calc
      q x * q x = q (x * x) := (map_mul q x x).symm
      _ = q (TwoStrand.delta • x) := RingQuot.mkAlgHom_rel _ (@TurnbackRelation.square strands ⟨i, lower, upper⟩)
      _ = TwoStrand.delta • q x := map_smul q _ _

/-- Any family with the required square relation determines an algebra homomorphism out of the quotient. -/
noncomputable def realize {strands : Nat} {S : Type*} [Ring S] [Algebra (LaurentPolynomial ℤ) S]
    (operators : LocalOperators (LaurentPolynomial ℤ) S TwoStrand.delta strands) :
    TurnbackAlgebra strands →ₐ[LaurentPolynomial ℤ] S :=
  RingQuot.liftAlgHom _ ⟨FreeAlgebra.lift _ fun i => operators.turnback i.val, by
    intro x y relation
    cases relation with
    | square i =>
      simpa only [map_mul, map_smul, FreeAlgebra.lift_ι_apply] using
        operators.turnback_square i.val i.property.1 i.property.2⟩

/-- Under that homomorphism each valid adjacent generator becomes the chosen turnback. -/
theorem realize_turnback {strands : Nat} {S : Type*} [Ring S] [Algebra (LaurentPolynomial ℤ) S]
    (operators : LocalOperators (LaurentPolynomial ℤ) S TwoStrand.delta strands) (i : Adjacent strands) :
    realize operators ((universalOperators strands).turnback i.val) = operators.turnback i.val := by
  simp only [universalOperators, dif_pos i.property, realize, RingQuot.liftAlgHom_mkAlgHom_apply,
    FreeAlgebra.lift_ι_apply]

/-- Sending every turnback to zero yields an algebra homomorphism onto the Laurent scalars. -/
noncomputable def augmentation (strands : Nat) : TurnbackAlgebra strands →ₐ[LaurentPolynomial ℤ] LaurentPolynomial ℤ :=
  realize { turnback := fun _ => 0, turnback_square := by intros; simp }

/-- The quadratic quotient retains the original Laurent coefficient algebra. -/
theorem augmentation_algebraMap (strands : Nat) (coefficient : LaurentPolynomial ℤ) :
    augmentation strands (algebraMap (LaurentPolynomial ℤ) (TurnbackAlgebra strands) coefficient) = coefficient := by
  simp

/-- Any-width RII certificates preserve the complete expansion in the universal quadratic algebra. -/
theorem universal_expansion_of_check {c : Certificate.Certificate} (accepted : Certificate.check c = true) :
    expand (TL.weight 1) (TL.weight (-1)) (universalOperators c.before.strands).turnback c.before.word =
      expand (TL.weight 1) (TL.weight (-1)) (universalOperators c.before.strands).turnback c.after.word :=
  expand_of_step _ _ TL.weight_inverse (universalOperators c.before.strands) (Certificate.check_sound accepted)

/-- Every linear closure defined on the quadratic algebra preserves its normalized state sum under RII. -/
theorem universal_invariants_of_check {c : Certificate.Certificate}
    (closure : TurnbackAlgebra c.before.strands →ₗ[LaurentPolynomial ℤ] LaurentPolynomial ℤ)
    (accepted : Certificate.check c = true) :
    closedBracket (universalOperators c.before.strands).turnback closure c.before.word =
      closedBracket (universalOperators c.before.strands).turnback closure c.after.word ∧
    normalizedJones (universalOperators c.before.strands).turnback closure c.before.word =
      normalizedJones (universalOperators c.before.strands).turnback closure c.after.word :=
  invariants_of_check (universalOperators c.before.strands) closure accepted

/-- Regression at the second adjacent pair in a three-strand word. -/
example :
    expand (TL.weight 1) (TL.weight (-1)) (universalOperators 3).turnback [1, -2] =
      expand (TL.weight 1) (TL.weight (-1)) (universalOperators 3).turnback [1, -2, 2, -2] := by
  let c : Certificate.Certificate :=
    ⟨1, ⟨3, [1, -2]⟩, ⟨3, [1, -2, 2, -2]⟩, ⟨"r2.insert", 1, -2, ⟨2, 3, "forward"⟩⟩⟩
  exact universal_expansion_of_check (c := c) (by decide)

end KnotLab.BraidState
`;export{e as default};