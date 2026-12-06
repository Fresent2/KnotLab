var e=`import KnotLab.FoxDiagram

/-! # Executable Fox matrix and minor certificates

\`check\` recomputes finite directed-diagram data, signed-word traces, an exact Fox
matrix and a selected minor. \`check_sound\` proves the algebraic meaning of an
accepted claim in Mathlib's free group, Laurent polynomial ring and determinant.
It makes no assertion that mouse coordinates realize a knot, that the presented
group is the geometric complement group, or that this minor is a topological
Alexander invariant. Those remain separate interfaces.
-/
namespace KnotLab.FoxCheck

open FoxAlgebra

structure Step where
  position : Nat
  generator : Nat
  letterExponent : Int
  prefixExponent : Int
  nextPrefixExponent : Int
  contribution : Poly
  deriving BEq, DecidableEq, Repr

structure RowTrace where
  derivatives : List Poly
  steps : List Step
  exponentSum : Int
  deriving BEq, DecidableEq, Repr

structure Claim where
  version : Nat
  diagram : FoxDiagram.Diagram
  presentation : FoxDiagram.Presentation
  derivatives : List RowTrace
  rowSums : List Poly
  matrix : List (List Poly)
  deletedRow : Option Nat
  deletedColumn : Nat
  minor : List (List Poly)
  raw : Poly
  shift : Int
  sign : Int
  normalized : Poly
  deriving BEq, DecidableEq, Repr

/-- First version certifies at most a 5 by 5 minor of a six-crossing knot. -/
def dimension (c : Claim) : Nat := c.presentation.generators.length - 1

def wordAt (c : Claim) (i : Nat) : List (FoxDerivative.Letter Nat) :=
  ((c.presentation.relations[i]?).map FoxDiagram.Relation.word).getD []

def computedMatrix (c : Claim) : List (List Poly) :=
  c.presentation.relations.map fun r =>
    (List.range c.presentation.generators.length).map fun j => derivative j r.word

/-- The canonical deletion removes the last relation and last generator. -/
def minorMatrix (c : Claim) : Matrix (Fin (dimension c)) (Fin (dimension c)) Poly :=
  fun i j => derivative j.val (wordAt c i.val)

def computedMinor (c : Claim) : List (List Poly) :=
  List.ofFn fun i => List.ofFn fun j => minorMatrix c i j

private def traceSteps : Nat → Int → List (FoxDerivative.Letter Nat) → List Step
  | _, _, [] => []
  | position, power, a :: rest =>
    let sign : Int := if a.2 then 1 else -1
    let term := mono (power + if a.2 then 0 else -1) sign
    ⟨position,a.1,sign,power,power+sign,term⟩ :: traceSteps (position+1) (power+sign) rest

private def traceRow (count : Nat) (word : List (FoxDerivative.Letter Nat)) : RowTrace :=
  ⟨(List.range count).map (fun j => derivative j word), traceSteps 0 0 word,
    (word.map fun a => if a.2 then (1 : Int) else -1).sum⟩

private def atOne (p : Poly) : Int := (p.map Prod.snd).sum

private def inverseVariable (p : Poly) : Poly :=
  add (p.map fun a => (-a.1,a.2)) []

private def traceCheck (c : Claim) : Bool :=
  c.derivatives == c.presentation.relations.map (fun r => traceRow c.presentation.generators.length r.word) &&
  c.derivatives.all (fun r => r.exponentSum == 0) &&
  c.rowSums == c.matrix.map sum && c.rowSums.all List.isEmpty

private def normalizationCheck (c : Claim) : Bool :=
  (c.sign == 1 || c.sign == -1) && (!c.raw.isEmpty &&
  atOne c.raw == c.sign &&
  (c.raw.head?.map Prod.fst).getD 0 + (c.raw.getLast?.map Prod.fst).getD 0 + 2*c.shift == 0 &&
  atOne c.normalized == 1 && inverseVariable c.normalized == c.normalized)

/-- The algebra comparison is isolated so its soundness has a clear statement. -/
def algebraCheck (c : Claim) : Bool :=
  c.matrix == computedMatrix c &&
  c.minor == computedMinor c &&
  c.raw == determinant (dimension c) (minorMatrix c) &&
  c.normalized == mul (mono c.shift c.sign) c.raw

/-- Executable, finite and exact. No frontend status is trusted. -/
def check (c : Claim) : Bool :=
  c.version == 1 &&
  decide (FoxDiagram.presentation? c.diagram = some c.presentation) &&
  c.deletedRow == (if c.presentation.relations.isEmpty then none else some (c.presentation.relations.length-1)) &&
  c.deletedColumn == c.presentation.generators.length-1 &&
  traceCheck c && normalizationCheck c && algebraCheck c

/-- The mathematical Fox minor on the actual submitted word list. -/
noncomputable def semanticMinor (c : Claim) :
    Matrix (Fin (dimension c)) (Fin (dimension c)) (LaurentPolynomial ℤ) :=
  fun i j => FoxDerivative.groupDerivative
    (LaurentPolynomial.T 1) (LaurentPolynomial.T (-1)) variable_inverse
    j.val (FreeGroup.mk (wordAt c i.val))

/-- Soundness of the algebra comparison: matrix entries are the free-group Fox
derivatives, the submitted minor is the canonical Fox submatrix, its raw value
is Mathlib's exact determinant, and the displayed value is the submitted unit
multiple. The statement does not assume any of these conclusions as premises. -/
theorem algebraCheck_sound (c : Claim) (h : algebraCheck c = true) :
    c.matrix.map (List.map value) =
      c.presentation.relations.map (fun r => (List.range c.presentation.generators.length).map
        (fun j => FoxDerivative.groupDerivative (LaurentPolynomial.T 1) (LaurentPolynomial.T (-1))
          variable_inverse j (FreeGroup.mk r.word))) ∧
    c.minor.map (List.map value) = List.ofFn (fun i => List.ofFn (fun j => semanticMinor c i j)) ∧
    value c.raw = (semanticMinor c).det ∧
    value c.normalized = (c.sign : LaurentPolynomial ℤ) * LaurentPolynomial.T c.shift * value c.raw := by
  simp only [algebraCheck, Bool.and_eq_true, beq_iff_eq] at h
  obtain ⟨⟨⟨hm, hn⟩, hr⟩, hu⟩ := h
  constructor
  · rw [hm]
    simp only [computedMatrix, List.map_map, Function.comp_def, derivative_freeGroup]
  constructor
  · rw [hn]
    simp only [computedMinor, List.map_ofFn, Function.comp_def, minorMatrix, derivative_freeGroup, semanticMinor]
  constructor
  · rw [hr, determinant_value]
    congr 1
    funext i j
    exact derivative_freeGroup j.val (wordAt c i.val)
  · rw [hu, value_mul, value_mono]

/-- An accepted receipt certifies the submitted signed-word Fox matrix, selected
minor and exact determinant in Mathlib, plus the stated normalization factor.
Diagram and JSON-binding checks are additional executable conditions; their
geometric or topological correctness is not smuggled into this conclusion. -/
theorem check_sound (c : Claim) (h : check c = true) :
    c.matrix.map (List.map value) =
      c.presentation.relations.map (fun r => (List.range c.presentation.generators.length).map
        (fun j => FoxDerivative.groupDerivative (LaurentPolynomial.T 1) (LaurentPolynomial.T (-1))
          variable_inverse j (FreeGroup.mk r.word))) ∧
    c.minor.map (List.map value) = List.ofFn (fun i => List.ofFn (fun j => semanticMinor c i j)) ∧
    value c.raw = (semanticMinor c).det ∧
    value c.normalized = (c.sign : LaurentPolynomial ℤ) * LaurentPolynomial.T c.shift * value c.raw := by
  exact algebraCheck_sound c ((Bool.and_eq_true_iff.mp h).2)

/-- The normalization factor in an accepted receipt is a Laurent unit, so the
displayed representative really lies in the raw determinant's unit class. -/
theorem check_unit (c : Claim) (h : check c = true) :
    IsUnit ((c.sign : LaurentPolynomial ℤ) * LaurentPolynomial.T c.shift) := by
  have hn : normalizationCheck c = true :=
    (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).1).2
  have hs : c.sign = 1 ∨ c.sign = -1 := by
    simpa only [Bool.or_eq_true, beq_iff_eq] using (Bool.and_eq_true_iff.mp hn).1
  exact signed_monomial_isUnit c.shift c.sign hs

/-- Acceptance implies the submitted presentation is the independently traced one. -/
theorem check_presentation (c : Claim) (h : check c = true) :
    FoxDiagram.presentation? c.diagram = some c.presentation := by
  simp only [check, Bool.and_eq_true] at h
  exact of_decide_eq_true h.1.1.1.1.1.2

/-- An accepted receipt covers every actual directed arc exactly once. -/
theorem check_arc_owner (c : Claim) (h : check c = true) (a : Nat)
    (ha : a < c.diagram.arcs.length) :
    ∃! g : Nat, (a,g) ∈ FoxDiagram.arcAssignments c.presentation :=
  FoxDiagram.presentation_arc_owner _ _ (check_presentation c h) a ha

/-- An accepted receipt covers every crossing port exactly once. -/
theorem check_port_owner (c : Claim) (h : check c = true) (a : Nat)
    (ha : a < 4*c.diagram.crossings.length) :
    ∃! g : Nat, (a,g) ∈ FoxDiagram.portAssignments c.presentation :=
  FoxDiagram.presentation_port_owner _ _ (check_presentation c h) a ha

end KnotLab.FoxCheck
`;export{e as default};