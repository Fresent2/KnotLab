var e=`import KnotLab.MatchingAlgebra
import KnotLab.FiniteConnectivity
import KnotLab.LocalSkein

/-! # Concrete six-boundary-point Reidemeister III

The three top endpoints run left to right; the three bottom endpoints run right
to left.  \`leftTurnback\` and \`rightTurnback\` are actual noncrossing matchings.
All products below use the existing seam gluing and count its actual internal
connected components.  No Temperley--Lieb sandwich relation is assumed.

The finite checks reduce in Lean's kernel and their connection to the quotient
semantics is proved by \`FiniteConnectivity.countOutside_eq\`.  The final scope is
the positive and all-mirrored three-strand relation and closure against a finite
expansion of actual six-port outside matchings.  It does not identify arbitrary
embedded tangles or implement a current-input RIII certificate checker.
-/

namespace KnotLab.SixPort

open Tangle Gluing

/-- Cap/cup at columns 0 and 1, with column 2 passing straight through. -/
def leftTurnback : BoundaryMatching 6 := BraidGluing.turnbackLayer 3 0 (by decide)

/-- Cap/cup at columns 1 and 2, with column 0 passing straight through. -/
def rightTurnback : BoundaryMatching 6 := BraidGluing.turnbackLayer 3 1 (by decide)

/-- Exact cyclic boundary labels of the left turnback. -/
theorem leftTurnback_partner : leftTurnback.partner = ![1, 0, 3, 2, 5, 4] := by
  funext i
  fin_cases i <;> decide

/-- Exact cyclic boundary labels of the right turnback. -/
theorem rightTurnback_partner : rightTurnback.partner = ![5, 2, 1, 4, 3, 0] := by
  funext i
  fin_cases i <;> decide

/-- Boundary pairing of a left turnback followed by a right turnback. -/
def leftRight : BoundaryMatching 6 where
  partner := ![1, 0, 5, 4, 3, 2]
  involutive := by intro i; fin_cases i <;> decide
  fixedPointFree := by decide
  noncrossing := by decide

/-- Boundary pairing of a right turnback followed by a left turnback. -/
def rightLeft : BoundaryMatching 6 where
  partner := ![3, 2, 1, 0, 5, 4]
  involutive := by intro i; fin_cases i <;> decide
  fixedPointFree := by decide
  noncrossing := by decide

private abbrev Vertex := StackVertex 3 3 3

private def vertexIndex : Vertex ≃ Fin 12 := finSumFinEquiv

private def vertices : List Vertex := List.ofFn vertexIndex.symm

private theorem mem_vertices (v : Vertex) : v ∈ vertices := by
  simp only [vertices, List.mem_ofFn]
  exact ⟨vertexIndex v, vertexIndex.symm_apply_apply v⟩

/-- Every actual matching edge and seam edge, with distinct upper/lower copies. -/
def stackEdges (p q : BoundaryMatching 6) : List (Vertex × Vertex) :=
  (vertices.flatMap fun v => vertices.map fun w => (v, w)).filter fun pair => decide (
    stackPartner (m := 3) (n := 3) (k := 3) p q pair.1 = pair.2 ∨
      seamMate pair.1 = some pair.2)

private theorem mem_stackEdges (p q : BoundaryMatching 6) (v w : Vertex) :
    (v, w) ∈ stackEdges p q ↔
      stackPartner (m := 3) (n := 3) (k := 3) p q v = w ∨ seamMate v = some w := by
  simp only [stackEdges, List.mem_filter, decide_eq_true_eq]
  have listed : (v, w) ∈ vertices.flatMap (fun a => vertices.map fun b => (a, b)) := by
    exact List.mem_flatMap.mpr ⟨v, mem_vertices v, List.mem_map.mpr ⟨w, mem_vertices w, rfl⟩⟩
  simp only [listed, true_and]

/-- The executable edge list generates precisely the existing geometric stack relation. -/
theorem stackEdges_setoid (p q : BoundaryMatching 6) :
    FiniteConnectivity.edgeSetoid (stackEdges p q) = stackSetoid (m := 3) (n := 3) (k := 3) p q := by
  apply Setoid.ext
  intro x y
  change Relation.EqvGen (fun v w => (v, w) ∈ stackEdges p q) x y ↔
    Relation.EqvGen (fun v w => stackPartner (m := 3) (n := 3) (k := 3) p q v = w ∨ seamMate v = some w) x y
  simp only [mem_stackEdges]

/-- Executable count of stack components missing every exposed boundary point. -/
def internalCircleCount (p q : BoundaryMatching 6) : Nat :=
  let labels := FiniteConnectivity.partition vertexIndex (stackEdges p q)
  FiniteConnectivity.countOutside (labels ∘ vertexIndex.symm)
    (Finset.univ.image (labels ∘ (@outer 3 3 3)))

/-- The finite count has the same quotient semantics as the diagram algebra's circle factor. -/
theorem internalCircleCount_eq (p q : BoundaryMatching 6) :
    internalCircleCount p q = verticalCircles (m := 3) (n := 3) (k := 3) p q := by
  unfold internalCircleCount verticalCircles
  rw [FiniteConnectivity.countOutside_eq, stackEdges_setoid]

/-- The exterior of E followed by F is the displayed six-port matching. -/
theorem glue_left_right : verticalMatching (m := 3) (n := 3) (k := 3) leftTurnback rightTurnback = leftRight := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> decide

/-- The exterior of F followed by E is the displayed six-port matching. -/
theorem glue_right_left : verticalMatching (m := 3) (n := 3) (k := 3) rightTurnback leftTurnback = rightLeft := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> decide

/-- The complete E-F-E seam graph returns the E pairing. -/
theorem glue_left_right_left : verticalMatching (m := 3) (n := 3) (k := 3) leftRight leftTurnback = leftTurnback := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> decide

/-- The complete F-E-F seam graph returns the F pairing. -/
theorem glue_right_left_right : verticalMatching (m := 3) (n := 3) (k := 3) rightLeft rightTurnback = rightTurnback := by
  apply BoundaryMatching.ext
  funext i
  fin_cases i <;> decide

set_option maxRecDepth 10000 in
/-- E-F has no component detached from its six outer boundary points. -/
theorem circles_left_right : verticalCircles (m := 3) (n := 3) (k := 3) leftTurnback rightTurnback = 0 := by
  rw [← internalCircleCount_eq]
  decide

set_option maxRecDepth 10000 in
/-- F-E has no component detached from its six outer boundary points. -/
theorem circles_right_left : verticalCircles (m := 3) (n := 3) (k := 3) rightTurnback leftTurnback = 0 := by
  rw [← internalCircleCount_eq]
  decide

set_option maxRecDepth 10000 in
/-- The second gluing of E-F-E also creates no internal circle. -/
theorem circles_left_right_left : verticalCircles (m := 3) (n := 3) (k := 3) leftRight leftTurnback = 0 := by
  rw [← internalCircleCount_eq]
  decide

set_option maxRecDepth 10000 in
/-- The second gluing of F-E-F also creates no internal circle. -/
theorem circles_right_left_right : verticalCircles (m := 3) (n := 3) (k := 3) rightLeft rightTurnback = 0 := by
  rw [← internalCircleCount_eq]
  decide

variable {R : Type} [CommRing R]

/-- The actual left-turnback basis vector in the weighted planar matching algebra. -/
noncomputable def leftElement (δ : R) : MatchingAlgebra δ 3 := MatchingAlgebra.basis δ leftTurnback

/-- The actual right-turnback basis vector in the weighted planar matching algebra. -/
noncomputable def rightElement (δ : R) : MatchingAlgebra δ 3 := MatchingAlgebra.basis δ rightTurnback

/-- E squared creates exactly the one internal circle counted by real seam gluing. -/
theorem left_square (δ : R) : leftElement δ * leftElement δ = δ • leftElement δ :=
  MatchingAlgebra.basis_turnback_square δ 3 0 (by decide)

/-- F squared creates exactly one internal circle. -/
theorem right_square (δ : R) : rightElement δ * rightElement δ = δ • rightElement δ :=
  MatchingAlgebra.basis_turnback_square δ 3 1 (by decide)

/-- E-F-E equals E because the real exterior pairing agrees and both circle counts are zero. -/
theorem left_sandwich (δ : R) : leftElement δ * rightElement δ * leftElement δ = leftElement δ := by
  unfold leftElement rightElement
  rw [MatchingAlgebra.basis_mul_basis, glue_left_right, circles_left_right, pow_zero, one_smul,
    MatchingAlgebra.basis_mul_basis, glue_left_right_left, circles_left_right_left, pow_zero, one_smul]

/-- F-E-F equals F by the other explicit six-port gluing. -/
theorem right_sandwich (δ : R) : rightElement δ * leftElement δ * rightElement δ = rightElement δ := by
  unfold leftElement rightElement
  rw [MatchingAlgebra.basis_mul_basis, glue_right_left, circles_right_left, pow_zero, one_smul,
    MatchingAlgebra.basis_mul_basis, glue_right_left_right, circles_right_left_right, pow_zero, one_smul]

/-- Positive RIII in the concrete weighted algebra of six-port planar pairings. -/
theorem positive_braid (a b : R) (ab : a * b = 1) :
    let δ := TL.loopValue a b
    let E := leftElement δ
    let F := rightElement δ
    LocalSkein.crossing a b E * LocalSkein.crossing a b F * LocalSkein.crossing a b E =
      LocalSkein.crossing a b F * LocalSkein.crossing a b E * LocalSkein.crossing a b F :=
  LocalSkein.braid_relation a b ab _ _ (left_square _) (right_square _) (left_sandwich _) (right_sandwich _)

/-- All-mirrored RIII in the same concrete six-port algebra. -/
theorem mirror_braid (a b : R) (ab : a * b = 1) :
    let δ := TL.loopValue a b
    let E := leftElement δ
    let F := rightElement δ
    LocalSkein.crossing b a E * LocalSkein.crossing b a F * LocalSkein.crossing b a E =
      LocalSkein.crossing b a F * LocalSkein.crossing b a E * LocalSkein.crossing b a F :=
  LocalSkein.mirror_braid_relation a b ab _ _ (left_square _) (right_square _) (left_sandwich _) (right_sandwich _)

/-- Positive RIII remains equal after any fixed algebra context and an actual six-port exterior expansion. -/
theorem close_positive (a b : R) (ab : a * b = 1) (outside : Expansion R 6)
    (left right : MatchingAlgebra (TL.loopValue a b) 3) :
    let δ := TL.loopValue a b
    let E := leftElement δ
    let F := rightElement δ
    closeAgainst δ outside (MatchingAlgebra.coefficients δ 3
      (left * (LocalSkein.crossing a b E * LocalSkein.crossing a b F * LocalSkein.crossing a b E) * right)) =
    closeAgainst δ outside (MatchingAlgebra.coefficients δ 3
      (left * (LocalSkein.crossing a b F * LocalSkein.crossing a b E * LocalSkein.crossing a b F) * right)) := by
  dsimp only
  rw [positive_braid a b ab]

/-- The same real exterior-gluing interpretation for the all-mirrored relation. -/
theorem close_mirror (a b : R) (ab : a * b = 1) (outside : Expansion R 6)
    (left right : MatchingAlgebra (TL.loopValue a b) 3) :
    let δ := TL.loopValue a b
    let E := leftElement δ
    let F := rightElement δ
    closeAgainst δ outside (MatchingAlgebra.coefficients δ 3
      (left * (LocalSkein.crossing b a E * LocalSkein.crossing b a F * LocalSkein.crossing b a E) * right)) =
    closeAgainst δ outside (MatchingAlgebra.coefficients δ 3
      (left * (LocalSkein.crossing b a F * LocalSkein.crossing b a E * LocalSkein.crossing b a F) * right)) := by
  dsimp only
  rw [mirror_braid a b ab]

end KnotLab.SixPort
`;export{e as default};