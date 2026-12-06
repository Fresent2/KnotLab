var e=`import KnotLab.Braid

/-! # Verification of a local braid rewrite
The executable check consumes a versioned encoding and compares complete words.
The mathematical relation is defined independently in \`KnotLab.Braid\`.
-/
namespace KnotLab.Certificate

open Braid

/-- The two one-based strand positions and their shared direction at the window boundary. -/
structure Boundary where
  inner : Nat
  outer : Nat
  orientation : String

/-- A versioned position and signed crossing pair for an oriented RII move. -/
structure Move where
  kind : String
  offset : Nat
  generator : Int
  boundary : Boundary

/-- Complete before and after encodings, plus the proposed local window. -/
structure Certificate where
  version : Nat
  before : Diagram
  after : Diagram
  move : Move

/-- Check the exact long word against the splice of the short side. -/
def checkInsert (short long : Diagram) (offset : Nat) (g : Int) : Bool :=
  decide (short.strands = long.strands ∧ GeneratorValid short.strands g ∧
    offset ≤ short.word.length ∧ long.word = spliceInversePair short.word offset g)

/-- A successful splice check supplies a context for the insertion constructor. -/
theorem checkInsert_sound {short long : Diagram} {offset : Nat} {g : Int}
    (h : checkInsert short long offset g = true) : ReidemeisterStep short long := by
  have facts : short.strands = long.strands ∧ GeneratorValid short.strands g ∧
      offset ≤ short.word.length ∧ long.word = spliceInversePair short.word offset g :=
    of_decide_eq_true h
  obtain ⟨sameStrands, boundary, _, exactWord⟩ := facts
  rcases short with ⟨n, word⟩
  rcases long with ⟨m, result⟩
  change n = m at sameStrands
  change result = spliceInversePair word offset g at exactWord
  subst m
  subst result
  simpa only [spliceInversePair, List.take_append_drop] using
    (ReidemeisterStep.insert n (word.take offset) (word.drop offset) g boundary)

/-- Check both diagrams, the declared boundary, the move's direction, and the entire result. -/
def check (c : Certificate) : Bool :=
  let k := c.move.generator.natAbs
  let b := c.move.boundary
  (c.version == 1) && c.before.valid && c.after.valid &&
    (b.inner == k) && (b.outer == k + 1) && (b.orientation == "forward") &&
    (if c.move.kind == "r2.insert" then checkInsert c.before c.after c.move.offset c.move.generator
     else if c.move.kind == "r2.remove" then checkInsert c.after c.before c.move.offset c.move.generator
     else false)

/-- Accepted certificates witness a genuine step in the oriented annular braid relation. -/
theorem check_sound {c : Certificate} (h : check c = true) : ReidemeisterStep c.before c.after := by
  unfold check at h
  have localCheck := (Bool.and_eq_true_iff.mp h).2
  split at localCheck
  · exact checkInsert_sound localCheck
  · split at localCheck
    · exact (checkInsert_sound localCheck).reverse
    · contradiction

/-- Both input words of an accepted certificate meet the laboratory's diagram bounds. -/
theorem check_diagrams_valid {c : Certificate} (h : check c = true) :
    c.before.valid = true ∧ c.after.valid = true := by
  simp only [check, Bool.and_eq_true] at h
  exact ⟨h.1.1.1.1.1.2, h.1.1.1.1.2⟩

end KnotLab.Certificate
`;export{e as default};