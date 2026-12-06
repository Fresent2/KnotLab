var e=`import KnotLab.BraidState
import Mathlib.Tactic.Module

/-! # The local three-strand skein identity

The result is an algebraic RIII lemma, not a theorem identifying arbitrary
embedded tangles with the algebra.  Scalars are central through \`Algebra R S\`;
the two neighboring turnbacks satisfy the square and sandwich relations.
The natural-language proof of \`bracket-r3-invariance\` explains the separate
planar matching interpretation and the use of an exterior closure.
-/

namespace KnotLab.LocalSkein

variable {R : Type} {S : Type*} [CommRing R] [Ring S] [Algebra R S]

/-- A crossing expanded into the through matching and one turnback. -/
def crossing (a b : R) (e : S) : S := a • (1 : S) + b • e

/-- The reversed crossing is an inverse using only the turnback square law. -/
theorem inverse_crossing (a b : R) (ab : a * b = 1) (e : S)
    (square : e * e = TL.loopValue a b • e) :
    crossing a b e * crossing b a e = 1 :=
  BraidState.inverse_layers a b ab e square

/-- Expand a triple of neighboring crossings before using the inverse weights. -/
theorem triple_expansion (a b : R) (e f : S)
    (square : e * e = TL.loopValue a b • e) (sandwich : e * f * e = e) :
    crossing a b e * crossing a b f * crossing a b e =
      (a * a * a) • (1 : S) +
        (2 * a * a * b + a * b * b * TL.loopValue a b + b * b * b) • e +
        (a * a * b) • f + (a * b * b) • (e * f + f * e) := by
  simp only [crossing, add_mul, mul_add, smul_mul_smul_comm, one_mul, mul_one,
    square, sandwich, smul_smul, smul_add]
  module

/-- RIII in every algebra with the two neighboring Temperley--Lieb relations. -/
theorem braid_relation (a b : R) (ab : a * b = 1) (e f : S)
    (squareE : e * e = TL.loopValue a b • e)
    (squareF : f * f = TL.loopValue a b • f)
    (sandwichE : e * f * e = e) (sandwichF : f * e * f = f) :
    crossing a b e * crossing a b f * crossing a b e =
      crossing a b f * crossing a b e * crossing a b f := by
  have coefficient : 2 * a * a * b + a * b * b * TL.loopValue a b + b * b * b = a * a * b := by
    calc
      _ = a * a * b + b * (a * a + (a * b) * TL.loopValue a b + b * b) := by ring
      _ = a * a * b := by rw [ab]; simp only [one_mul, TL.loopValue]; ring
  rw [triple_expansion a b e f squareE sandwichE,
    triple_expansion a b f e squareF sandwichF, coefficient]
  module

/-- Switching every crossing uses the same circle factor and proves mirror RIII. -/
theorem mirror_braid_relation (a b : R) (ab : a * b = 1) (e f : S)
    (squareE : e * e = TL.loopValue a b • e)
    (squareF : f * f = TL.loopValue a b • f)
    (sandwichE : e * f * e = e) (sandwichF : f * e * f = f) :
    crossing b a e * crossing b a f * crossing b a e =
      crossing b a f * crossing b a e * crossing b a f := by
  have ba : b * a = 1 := by simpa only [mul_comm b a] using ab
  have loop : TL.loopValue b a = TL.loopValue a b := by simp only [TL.loopValue, add_comm]
  apply braid_relation b a ba e f
  · simpa only [loop] using squareE
  · simpa only [loop] using squareF
  · exact sandwichE
  · exact sandwichF

/-- Any fixed left/right context and linear closure preserve the local identity.
This theorem does not construct a geometric exterior or prove that it has this
linear interpretation; those are separate hypotheses of an application. -/
theorem closure_braid_relation (a b : R) (ab : a * b = 1) (e f left right : S)
    (squareE : e * e = TL.loopValue a b • e)
    (squareF : f * f = TL.loopValue a b • f)
    (sandwichE : e * f * e = e) (sandwichF : f * e * f = f)
    (closure : S →ₗ[R] R) :
    closure (left * (crossing a b e * crossing a b f * crossing a b e) * right) =
      closure (left * (crossing a b f * crossing a b e * crossing a b f) * right) := by
  rw [braid_relation a b ab e f squareE squareF sandwichE sandwichF]

end KnotLab.LocalSkein
`;export{e as default};