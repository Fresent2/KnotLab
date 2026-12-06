var e=`import KnotLab.FoxDerivative
import Mathlib.LinearAlgebra.Matrix.Determinant.Basic

/-! # Exact Fox minors of the current standard knot diagrams
The matrices match the actual arc labels emitted by the TypeScript extraction.
These statements are symbolic fixed-diagram identities, not a proof of the
geometric Wirtinger theorem or of correctness of the TypeScript implementation.
-/
namespace KnotLab.FoxAlexanderExamples
variable {R : Type*} [CommRing R]

/-- Last-row/last-column minor for the current three-crossing positive trefoil. -/
def trefoilMinor (t : R) : Matrix (Fin 2) (Fin 2) R := !![-1, t; 1-t, -1]

/-- Exact raw determinant of this Fox minor, before multiplication by a unit. -/
theorem trefoil_minor (t : R) : (trefoilMinor t).det = 1-t+t^2 := by
  rw [Matrix.det_fin_two]
  simp only [trefoilMinor, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val_fin_one]
  ring

/-- Last-row/last-column Fox minor for the standard braid [1,-2,1,-2]. -/
def figureEightMinor (t u : R) : Matrix (Fin 3) (Fin 3) R :=
  !![-1, t, 1-t; 0, -1, u; 1-t, 0, -1]

/-- Exact raw determinant; its normalized Laurent representative is 3-t-t⁻¹. -/
theorem figure_eight_minor (t u : R) (htu : t*u=1) :
    (figureEightMinor t u).det = 1-3*t+t^2 := by
  rw [Matrix.det_fin_three]
  simp only [figureEightMinor, Matrix.of_apply, Matrix.cons_val_zero, Matrix.cons_val_one,
    Matrix.cons_val]
  linear_combination (1-t) * htu

/-- The unit t⁻¹ gives the symmetric trefoil representative with value 1 at t=1. -/
theorem trefoil_normalized (t u : R) (htu : t*u=1) :
    u * (1-t+t^2) = u-1+t := by
  linear_combination (t-1) * htu

/-- The unit -t⁻¹ gives the project's symmetric figure-eight representative. -/
theorem figure_eight_normalized (t u : R) (htu : t*u=1) :
    -u * (1-3*t+t^2) = 3-t-u := by
  linear_combination (3-t) * htu

end KnotLab.FoxAlexanderExamples
`;export{e as default};