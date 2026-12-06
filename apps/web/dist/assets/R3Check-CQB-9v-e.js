var e=`import KnotLab.SixPortLayers
import KnotLab.SmoothingCheck

/-! # A current-input, three-strand RIII certificate

This checker reconstructs both complete words from a contiguous three-crossing
window, its strict height ordering, and one common exterior word context.  Its
soundness theorem concludes equality of the actual finite annular wiring state
sums.  It does not assert a theorem about arbitrary planar or spatial diagrams.
Two separately checked complete states additionally audit the submitted port
wiring, circle counts and coefficients; these two states need not correspond.
-/
namespace KnotLab.R3Check

open MatchingStates SixPortLayers

/-- Version-one window data. Ranks are local incoming positions, with 2 highest. -/
structure Move where
  offset : Nat
  heightType : Nat
  reverse : Bool
  heights : List Nat
  strandIds : List Nat
  orientation : String

/-- Full input and output, plus independently checked state ledgers for each. -/
structure Claim where
  version : Nat
  before : Braid.Diagram
  after : Braid.Diagram
  move : Move
  beforeState : SmoothingCheck.Claim
  afterState : SmoothingCheck.Claim

/-- Decode only valid adjacent crossings of the three actual strands. -/
def decodeWord : List Int → Option (List (SignedCrossing 3))
  | [] => some []
  | g :: rest =>
    if valid : Braid.GeneratorValid 3 g then
      (decodeWord rest).map (fun word => ⟨g, valid⟩ :: word)
    else none

/-- Exactly the six strict height types already proved in SixPortLayers. -/
def decodeKind : Nat → Option MoveKind
  | 0 => some .positive
  | 1 => some .mirror
  | 2 => some .ppn
  | 3 => some .npp
  | 4 => some .pnn
  | 5 => some .nnp
  | _ => none

/-- Public rank list: entry i gives the height of the strand entering slot i. -/
def heightList (kind : MoveKind) : List Nat :=
  [((heightRank kind) 0).val, ((heightRank kind) 1).val, ((heightRank kind) 2).val]

/-- Follow the original strand identities through each actual leftCtx crossing. -/
def strandIds (word : List (SignedCrossing 3)) : List Nat :=
  word.foldl (fun ids g =>
    match ids with
    | [a, b, c] => if g.val.natAbs = 1 then [b, a, c] else [a, c, b]
    | _ => ids) [0, 1, 2]

/-- Source window, including the reverse direction of the same finite move. -/
def sourceWord (kind : MoveKind) (reverse : Bool) : List (SignedCrossing 3) :=
  if reverse then rightWord kind else leftWord kind

/-- Target window with exactly the same incoming strand heights. -/
def targetWord (kind : MoveKind) (reverse : Bool) : List (SignedCrossing 3) :=
  if reverse then leftWord kind else rightWord kind

/-- Checkable facts tying the local theorem to both complete submitted words. -/
def CoreFacts (c : Claim) (kind : MoveKind)
    (leftCtx rightCtx : List (SignedCrossing 3)) : Prop :=
  c.before.strands = 3 ∧ c.after.strands = 3 ∧
  c.move.offset = leftCtx.length ∧
  c.before.word = (leftCtx ++ sourceWord kind c.move.reverse ++ rightCtx).map Subtype.val ∧
  c.after.word = (leftCtx ++ targetWord kind c.move.reverse ++ rightCtx).map Subtype.val ∧
  c.move.heights = heightList kind ∧ c.move.strandIds = strandIds leftCtx ∧
  c.move.orientation = "forward" ∧ decodeKind c.move.heightType = some kind

instance (c : Claim) (kind : MoveKind) (leftCtx rightCtx : List (SignedCrossing 3)) :
    Decidable (CoreFacts c kind leftCtx rightCtx) := by
  unfold CoreFacts
  infer_instance

/-- Bounded genuine diagrams, with each auxiliary ledger bound to its own input. -/
def Header (c : Claim) : Prop :=
  c.version = 1 ∧ c.before.valid = true ∧ c.after.valid = true ∧
  c.beforeState.braid = c.before ∧ c.afterState.braid = c.after

instance (c : Claim) : Decidable (Header c) := by
  unfold Header
  infer_instance

/-- Extract the context from the actual before word; compare the whole result. -/
def checkCore (c : Claim) : Bool :=
  match decodeWord c.before.word, decodeKind c.move.heightType with
  | some word, some kind =>
    decide (CoreFacts c kind (word.take c.move.offset) (word.drop (c.move.offset + 3)))
  | _, _ => false

/-- This predicate checks a window, not equality of computed invariant values. -/
def check (c : Claim) : Bool :=
  decide (Header c) && checkCore c &&
    SmoothingCheck.check c.beforeState && SmoothingCheck.check c.afterState

/-- The six concrete wiring identities work in either direction and any context. -/
theorem context_invariance (kind : MoveKind) (reverse : Bool)
    (leftCtx rightCtx : List (SignedCrossing 3)) :
    StateWiring.wiredBracket (by decide : 0 < 3)
      (leftCtx ++ sourceWord kind reverse ++ rightCtx) =
    StateWiring.wiredBracket (by decide : 0 < 3)
      (leftCtx ++ targetWord kind reverse ++ rightCtx) := by
  cases reverse with
  | false => exact wiredBracket_context_r3 kind leftCtx rightCtx
  | true => exact (wiredBracket_context_r3 kind leftCtx rightCtx).symm

/-- A successful complete-word comparison exposes an actual checked context. -/
theorem checkCore_sound {c : Claim} (accepted : checkCore c = true) :
    ∃ kind leftCtx rightCtx, CoreFacts c kind leftCtx rightCtx := by
  cases hw : decodeWord c.before.word with
  | none => simp [checkCore, hw] at accepted
  | some word =>
    cases hk : decodeKind c.move.heightType with
    | none => simp [checkCore, hw, hk] at accepted
    | some kind =>
      simp only [checkCore, hw, hk] at accepted
      exact ⟨kind, word.take c.move.offset, word.drop (c.move.offset + 3),
        of_decide_eq_true accepted⟩

/-- Acceptance proves equality for the complete finite objects encoded in this
certificate, and records both real state-check premises.  No geometric RIII
identity or polynomial equality is assumed by the checker. -/
theorem check_sound {c : Claim} (accepted : check c = true) :
    Header c ∧ ∃ kind leftCtx rightCtx,
      CoreFacts c kind leftCtx rightCtx ∧
      StateWiring.wiredBracket (by decide : 0 < 3)
        (leftCtx ++ sourceWord kind c.move.reverse ++ rightCtx) =
      StateWiring.wiredBracket (by decide : 0 < 3)
        (leftCtx ++ targetWord kind c.move.reverse ++ rightCtx) ∧
      SmoothingCheck.check c.beforeState = true ∧
      SmoothingCheck.check c.afterState = true := by
  simp only [check, Bool.and_eq_true] at accepted
  obtain ⟨kind, leftCtx, rightCtx, facts⟩ := checkCore_sound accepted.1.1.2
  exact ⟨of_decide_eq_true accepted.1.1.1, kind, leftCtx, rightCtx, facts,
    context_invariance kind c.move.reverse leftCtx rightCtx, accepted.1.2, accepted.2⟩

/-- The published ranks are all distinct, with no illegal equal-height case. -/
theorem accepted_heights {c : Claim} (accepted : check c = true) :
    ∃ kind, c.move.heights = heightList kind ∧ Function.Injective (heightRank kind) := by
  obtain ⟨_, kind, leftCtx, rightCtx, facts, _⟩ := check_sound accepted
  exact ⟨kind, facts.2.2.2.2.2.1, heightRank_injective kind⟩

/-- Reading a typed finite word as a raw diagram preserves its actual bracket. -/
theorem bracket_of_values (word : List (SignedCrossing 3)) :
    AnnularBraid.bracket ⟨3, word.map Subtype.val⟩ (by decide : 0 < 3) =
      StateWiring.wiredBracket (by decide : 0 < 3) word := by
  have valid : ∀ g ∈ word.map Subtype.val, Braid.GeneratorValid 3 g := by
    intro g hg
    obtain ⟨crossing, _, value⟩ := List.mem_map.mp hg
    rw [← value]
    exact crossing.property
  have same : checkedWord (word.map Subtype.val) valid = word := by
    apply List.map_injective_iff.mpr Subtype.val_injective
    exact checkedWord_values _ _
  simpa only [same] using
    AnnularBraid.bracket_eq_wiredBracket ⟨3, word.map Subtype.val⟩ (by decide : 0 < 3) valid

private theorem diagram_eq {d : Braid.Diagram} {word : List Int}
    (strands : d.strands = 3) (values : d.word = word) : d = ⟨3, word⟩ := by
  rcases d with ⟨n, original⟩
  change n = 3 at strands
  change original = word at values
  subst n
  subst original
  rfl

/-- The conclusion is about the submitted raw diagrams themselves. The width
witnesses follow from the checked three-strand window, not an extra assumption. -/
theorem bracket_of_check {c : Claim} (accepted : check c = true) :
    ∃ beforePositive : 0 < c.before.strands, ∃ afterPositive : 0 < c.after.strands,
      AnnularBraid.bracket c.before beforePositive = AnnularBraid.bracket c.after afterPositive := by
  obtain ⟨_, kind, leftCtx, rightCtx, facts, _⟩ := check_sound accepted
  have beforeEq := diagram_eq facts.1 facts.2.2.2.1
  have afterEq := diagram_eq facts.2.1 facts.2.2.2.2.1
  rw [beforeEq, afterEq]
  refine ⟨(by change 0 < 3; decide), (by change 0 < 3; decide), ?_⟩
  rw [bracket_of_values, bracket_of_values]
  exact context_invariance kind c.move.reverse leftCtx rightCtx

end KnotLab.R3Check
`;export{e as default};