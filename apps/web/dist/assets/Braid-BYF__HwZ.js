var e=`/-! # Annular braid diagrams
The word lists adjacent oriented crossings in sweep order. The closure is interpreted
in the annulus. Each signed generator uses two adjacent strands.
-/
namespace KnotLab.Braid

/-- An encoding of a closed oriented braid, before checking generator bounds. -/
structure Diagram where
  strands : Nat
  word : List Int
  deriving DecidableEq

/-- The nonzero signed generator \`g\` acts on slots \`|g|\` and \`|g| + 1\`. -/
def GeneratorValid (strands : Nat) (g : Int) : Prop :=
  0 < g.natAbs ∧ g.natAbs < strands

instance (strands : Nat) (g : Int) : Decidable (GeneratorValid strands g) :=
  inferInstanceAs (Decidable (0 < g.natAbs ∧ g.natAbs < strands))

/-- Membership in the finite input range used by the laboratory. -/
def Diagram.valid (d : Diagram) : Bool :=
  decide (1 ≤ d.strands ∧ d.strands ≤ 6 ∧ d.word.length ≤ 12) &&
    d.word.all (fun g => decide (GeneratorValid d.strands g))

/-- The short side of the supported RII window has two through-strands. -/
def spliceInversePair (word : List Int) (offset : Nat) (g : Int) : List Int :=
  word.take offset ++ [g, -g] ++ word.drop offset

/-- A single oriented RII step inside a word context, in either direction. -/
inductive ReidemeisterStep : Diagram → Diagram → Prop
  | insert (n : Nat) (left right : List Int) (g : Int) (boundary : GeneratorValid n g) :
      ReidemeisterStep ⟨n, left ++ right⟩ ⟨n, left ++ [g, -g] ++ right⟩
  | remove (n : Nat) (left right : List Int) (g : Int) (boundary : GeneratorValid n g) :
      ReidemeisterStep ⟨n, left ++ [g, -g] ++ right⟩ ⟨n, left ++ right⟩

/-- The local window is reversible with the same two boundary strands. -/
theorem ReidemeisterStep.reverse {d e : Diagram} (step : ReidemeisterStep d e) :
    ReidemeisterStep e d := by
  cases step with
  | insert n left right g hg => exact .remove n left right g hg
  | remove n left right g hg => exact .insert n left right g hg

end KnotLab.Braid
`;export{e as default};