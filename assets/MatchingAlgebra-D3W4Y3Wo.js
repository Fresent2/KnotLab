var e=`import KnotLab.VerticalUnit

/-! # The weighted algebra of planar matchings

The basis consists of crossingless matchings. Gluing two basis diagrams retains
their exterior matching and contributes one factor of \`δ\` for each circle cut
off from the boundary. This operation extends bilinearly to finite expansions.
-/

namespace KnotLab.MatchingAlgebra

open Gluing Tangle

variable {R : Type} [CommRing R]

/-- Compose finite expansions of rectangular matchings along compatible boundaries. -/
noncomputable def compose (δ : R) {m n k : Nat} :
    Expansion R (m + n) →ₗ[R] Expansion R (n + k) →ₗ[R] Expansion R (m + k) :=
  Finsupp.lsum R fun p => LinearMap.toSpanSingleton R _ <|
    Finsupp.lsum R fun q => LinearMap.toSpanSingleton R _ <|
      Finsupp.single (verticalMatching p q) (δ ^ verticalCircles p q)

/-- On two single terms, composition multiplies their coefficients and all new circle factors. -/
theorem compose_single (δ : R) {m n k : Nat} (p : BoundaryMatching (m + n))
    (q : BoundaryMatching (n + k)) (a b : R) :
    compose δ (Finsupp.single p a) (Finsupp.single q b) =
      Finsupp.single (verticalMatching p q) (a * b * δ ^ verticalCircles p q) := by
  simp only [compose, Finsupp.lsum_single, LinearMap.toSpanSingleton_apply, LinearMap.smul_apply,
    Finsupp.smul_single, smul_eq_mul, mul_assoc]

private theorem compose_single_assoc (δ : R) {m n k l : Nat} (p : BoundaryMatching (m + n))
    (q : BoundaryMatching (n + k)) (r : BoundaryMatching (k + l)) (a b c : R) :
    compose δ (compose δ (Finsupp.single p a) (Finsupp.single q b)) (Finsupp.single r c) =
      compose δ (Finsupp.single p a) (compose δ (Finsupp.single q b) (Finsupp.single r c)) := by
  rw [compose_single, compose_single, compose_single, compose_single, verticalMatching_assoc]
  congr 1
  calc
    a * b * δ ^ verticalCircles p q * c * δ ^ verticalCircles (verticalMatching p q) r =
      a * b * c * δ ^ (verticalCircles p q + verticalCircles (verticalMatching p q) r) := by
        rw [pow_add]
        ring
    _ = a * (b * c * δ ^ verticalCircles q r) * δ ^ verticalCircles p (verticalMatching q r) := by
        rw [verticalCircles_assoc, pow_add]
        ring

/-- For arbitrary compatible widths, the bilinear composition of expansions is associative. -/
theorem compose_assoc (δ : R) {m n k l : Nat} (x : Expansion R (m + n))
    (y : Expansion R (n + k)) (z : Expansion R (k + l)) :
    compose δ (compose δ x y) z = compose δ x (compose δ y z) := by
  induction x using Finsupp.induction_linear with
  | zero => simp
  | add a b ha hb => simp only [map_add, LinearMap.add_apply, ha, hb]
  | single p a =>
    induction y using Finsupp.induction_linear with
    | zero => simp
    | add b c hb hc => simp only [map_add, LinearMap.add_apply, hb, hc]
    | single q b =>
      induction z using Finsupp.induction_linear with
      | zero => simp
      | add c d hc hd => simp only [map_add, hc, hd]
      | single r c => exact compose_single_assoc δ p q r a b c

/-- A through layer is a left unit on expansions of every compatible rectangular width. -/
theorem compose_unit_left (δ : R) {n k : Nat} (x : Expansion R (n + k)) :
    compose δ (Finsupp.single (identityMatching n) 1) x = x := by
  induction x using Finsupp.induction_linear with
  | zero => simp
  | add a b ha hb => simp only [map_add, ha, hb]
  | single p a => simp [compose_single]

/-- A through layer is a right unit on expansions of every compatible rectangular width. -/
theorem compose_unit_right (δ : R) {m n : Nat} (x : Expansion R (m + n)) :
    compose δ x (Finsupp.single (identityMatching n) 1) = x := by
  induction x using Finsupp.induction_linear with
  | zero => simp
  | add a b ha hb => simp only [map_add, LinearMap.add_apply, ha, hb]
  | single p a => simp [compose_single]

end KnotLab.MatchingAlgebra

/-- The free \`R\`-module on square planar matchings, with diagram product weighted by \`δ\`. -/
def KnotLab.MatchingAlgebra {R : Type} [CommRing R] (_δ : R) (n : Nat) : Type :=
  KnotLab.Tangle.Expansion R (n + n)

namespace KnotLab.MatchingAlgebra

open Gluing Tangle

variable {R : Type} [CommRing R]

noncomputable instance {δ : R} {n : Nat} : AddCommGroup (MatchingAlgebra δ n) :=
  inferInstanceAs (AddCommGroup (Expansion R (n + n)))

noncomputable instance {δ : R} {n : Nat} : Module R (MatchingAlgebra δ n) :=
  inferInstanceAs (Module R (Expansion R (n + n)))

/-- View an algebra element as its finitely supported coefficient function. -/
noncomputable def coefficients (δ : R) (n : Nat) : MatchingAlgebra δ n ≃ₗ[R] Expansion R (n + n) :=
  LinearEquiv.refl R (Expansion R (n + n))

/-- The diagram corresponding to one planar matching and coefficient one. -/
noncomputable def basis (δ : R) {n : Nat} (p : BoundaryMatching (n + n)) : MatchingAlgebra δ n :=
  Finsupp.single p 1

@[simp] theorem coefficients_basis (δ : R) {n : Nat} (p : BoundaryMatching (n + n)) :
    coefficients δ n (basis δ p) = Finsupp.single p 1 := rfl

noncomputable instance {δ : R} {n : Nat} : Ring (MatchingAlgebra δ n) where
  __ := (inferInstance : AddCommGroup (MatchingAlgebra δ n))
  mul x y := compose δ x y
  one := Finsupp.single (identityMatching n) 1
  mul_assoc := compose_assoc δ
  one_mul := compose_unit_left δ
  mul_one := compose_unit_right δ
  zero_mul x := by
    change compose δ 0 x = 0
    simp
  mul_zero x := by
    change compose δ x 0 = 0
    simp
  left_distrib x y z := (compose δ x).map_add y z
  right_distrib x y z := by
    change compose δ (x + y) z = compose δ x z + compose δ y z
    rw [map_add, LinearMap.add_apply]

noncomputable instance {δ : R} {n : Nat} : Algebra R (MatchingAlgebra δ n) :=
  Algebra.ofModule (fun r x y => by
    change compose δ (r • x) y = r • compose δ x y
    rw [map_smul, LinearMap.smul_apply]) (fun r x y => by
    change compose δ x (r • y) = r • compose δ x y
    exact (compose δ x).map_smul r y)

/-- Multiplication is the matching composition on the underlying finite coefficients. -/
theorem coefficients_mul (δ : R) (n : Nat) (x y : MatchingAlgebra δ n) :
    coefficients δ n (x * y) = compose δ (coefficients δ n x) (coefficients δ n y) := rfl

/-- The identity of the diagram algebra is the diagram of straight through strands. -/
theorem one_eq_basis (δ : R) (n : Nat) : (1 : MatchingAlgebra δ n) = basis δ (identityMatching n) := rfl

@[simp] theorem coefficients_one (δ : R) (n : Nat) :
    coefficients δ n 1 = Finsupp.single (identityMatching n) 1 := rfl

/-- The product of two basis diagrams is their exterior matching weighted by new circles. -/
theorem basis_mul_basis (δ : R) {n : Nat} (p q : BoundaryMatching (n + n)) :
    basis δ p * basis δ q = δ ^ verticalCircles p q • basis δ (verticalMatching p q) := by
  apply (coefficients δ n).injective
  rw [coefficients_mul, coefficients_basis, coefficients_basis, compose_single, map_smul, coefficients_basis]
  simp

/-- A turnback squared carries exactly one circle factor in the diagram algebra. -/
theorem basis_turnback_square (δ : R) (n k : Nat) (bound : k + 1 < n) :
    basis δ (BraidGluing.turnbackLayer n k bound) * basis δ (BraidGluing.turnbackLayer n k bound) =
      δ • basis δ (BraidGluing.turnbackLayer n k bound) := by
  let turnback := BraidGluing.turnbackLayer n k bound
  have matching : verticalMatching turnback turnback = turnback :=
    congrArg LoopMatching.matching (LoopMatching.stack_turnback n k bound)
  have circles : verticalCircles turnback turnback = 1 :=
    BraidGluing.turnbackStack_internalCount n k bound
  change basis δ turnback * basis δ turnback = δ • basis δ turnback
  rw [basis_mul_basis, matching, circles, pow_one]

end KnotLab.MatchingAlgebra
`;export{e as default};