var e=`import KnotLab.PortDiagram
import KnotLab.SmoothingWeight

/-! # An independent checker for one browser bracket state

The request carries its oriented rotation system, one complete A/B choice,
and the claimed circle count and Laurent coefficients. The checker reconstructs
the annular skeleton from validated braid data before connecting the local pairs.
-/

namespace KnotLab.SmoothingCheck

open FiniteConnectivity MatchingStates PortDiagram

/-- A projected crossing stores one of the two overpass pairs and its four input flags. -/
structure Crossing where
  over : Nat
  incoming : List Bool

/-- Projected diagram data, including components with no ports. -/
structure Diagram where
  crossings : List Crossing
  arcs : List (Nat × Nat)
  isolatedCircles : Nat

/-- A single state receipt in the disk and browser format. Port addresses
are zero-based, and coefficients use ascending integral A exponents. -/
structure Claim where
  version : Nat
  braid : Braid.Diagram
  diagram : Diagram
  choices : List Smoothing
  circles : Nat
  contribution : List SmoothingWeight.Term

private def number : Port → Fin 4
  | .innerIn => 0 | .outerIn => 1 | .outerOut => 2 | .innerOut => 3

private def identify (i : Fin 4) : Port :=
  match i.val with
  | 0 => .innerIn | 1 => .outerIn | 2 => .outerOut | _ => .innerOut

private def portIndex : Port ≃ Fin 4 where
  toFun := number
  invFun := identify
  left_inv p := by cases p <;> rfl
  right_inv i := by fin_cases i <;> rfl

private abbrev Corner (m : Nat) := Fin m × Port
private abbrev Edges (m : Nat) := List (Corner m × Corner m)

private def cornerIndex (m : Nat) : Corner m ≃ Fin (m * 4) :=
  (Equiv.prodCongr (Equiv.refl _) portIndex).trans finProdFinEquiv

private def corners (m : Nat) : List (Corner m) :=
  (List.finRange (m * 4)).map (cornerIndex m).symm

private theorem mem_corners {m : Nat} (p : Corner m) : p ∈ corners m :=
  List.mem_map.mpr ⟨cornerIndex m p, List.mem_finRange _, (cornerIndex m).symm_apply_apply p⟩

private instance (m : Nat) : Fintype (Corner m) :=
  Fintype.ofEquiv (Fin (m * 4)) (cornerIndex m).symm

private instance (m : Nat) : DecidableEq (Corner m) :=
  fun a b => decidable_of_iff (cornerIndex m a = cornerIndex m b) (cornerIndex m).injective.eq_iff

private def incoming : Port → Bool
  | .innerIn | .outerIn => true
  | .outerOut | .innerOut => false

private def rotation? (generator : Int) (crossing : Crossing) : Option Nat := do
  guard (crossing.over < 2 && crossing.incoming.length == 4)
  let over := if generator > 0 then 0 else 1
  (List.range 4).find? fun shift =>
    crossing.over == (over + shift) % 2 &&
      (List.range 4).all fun p =>
        crossing.incoming[(p + shift) % 4]? == some (decide (p < 2))

private def rotations? {n : Nat} : List (SignedCrossing n) → List Crossing → Option (List Nat)
  | [], [] => some []
  | g :: word, c :: crossings => return (← rotation? g.val c) :: (← rotations? word crossings)
  | _, _ => none

private def corner? (m : Nat) (rotations : List Nat) (raw : Nat) : Option (Corner m) := do
  let slot := raw / 4
  if h : slot < m then
    let shift ← rotations[slot]?
    pure (⟨slot, h⟩, identify ⟨(raw % 4 + 4 - shift) % 4, Nat.mod_lt _ (by decide)⟩)
  else none

/-- Decode the actual direction flags and overpasses. Rotations preserve the
counterclockwise order. Both end lists must enumerate the appropriate
inputs/outputs exactly once. -/
def decodeArcs {n : Nat} (word : List (SignedCrossing n)) (diagram : Diagram) :
    Option (Edges word.length) := do
  let rotations ← rotations? word diagram.crossings
  let arcs ← diagram.arcs.mapM fun (a, b) => do
    let source ← corner? word.length rotations a
    let target ← corner? word.length rotations b
    guard (!incoming source.2 && incoming target.2)
    pure (source, target)
  guard (arcs.length == 2 * word.length &&
    decide ((arcs.map Prod.fst).Nodup ∧ (arcs.map Prod.snd).Nodup))
  pure arcs

private def portFit {n : Nat} (word : List (SignedCrossing n)) (arcs : Edges word.length)
    (isolated : Nat) : Bool :=
  let skeleton := annularSkeletonEdges word
  let index := vertexIndex n word.length
  let full := partition index skeleton
  let compressed := partition (cornerIndex word.length) arcs
  let port := globalPort word
  let allPorts := corners word.length
  let agrees := allPorts.all fun a => allPorts.all fun b =>
    (full (port a) == full (port b)) == (compressed a == compressed b)
  let omitted := countOutside (full ∘ index.symm) (Finset.univ.image (full ∘ port))
  agrees && (omitted == isolated)

/-- A successful executable fit discharges both mathematical premises of the
port-compression theorem for this input, by comparing every exposed pair and
counting exactly the skeleton components that miss the exposed ports. -/
theorem portFit_sound {n : Nat} {word : List (SignedCrossing n)} {arcs : Edges word.length}
    {isolated : Nat} (h : portFit word arcs isolated = true) :
    Setoid.comap (globalPort word) (annularSkeleton word) =
        Gluing.closeSetoid ⊥ id (fun a b => (a, b) ∈ arcs) ∧
      Nat.card (Gluing.InternalComponents (annularSkeleton word) (globalPort word)) = isolated := by
  unfold portFit at h
  obtain ⟨ports, circles⟩ := Bool.and_eq_true_iff.mp h
  rw [← annularSkeletonEdges_eq word, closeBare_eq]
  constructor
  · apply Setoid.ext
    intro a b
    have agreement := List.all_eq_true.mp (List.all_eq_true.mp ports a (mem_corners a)) b (mem_corners b)
    have same := beq_iff_eq.mp agreement
    change (edgeSetoid (annularSkeletonEdges word)).r _ _ ↔ (edgeSetoid arcs).r _ _
    rw [← partition_iff (vertexIndex n word.length), ← partition_iff (cornerIndex word.length)]
    exact ⟨fun h => beq_iff_eq.mp (same ▸ beq_iff_eq.mpr h),
      fun h => beq_iff_eq.mp (same.symm ▸ beq_iff_eq.mpr h)⟩
  · rw [← countOutside_eq (vertexIndex n word.length)]
    exact beq_iff_eq.mp circles

private def localEdges {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) : Edges word.length :=
  (corners word.length).map fun p => (p, globalPartner word select p)

private theorem mem_localEdges {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) (a b : Corner word.length) :
    (a, b) ∈ localEdges word select ↔ globalPartner word select a = b := by
  simp [localEdges, List.mem_map, Prod.mk.injEq, mem_corners]

private def countState {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) (arcs : Edges word.length) (isolated : Nat) : Nat :=
  let index := cornerIndex word.length
  let edges := arcs ++ localEdges word select
  countOutside (partition index edges ∘ index.symm) ∅ + isolated

private theorem countState_eq {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) (arcs : Edges word.length) (isolated : Nat) :
    countState word select arcs isolated =
      smoothedCircleCount (fun a b => (a, b) ∈ arcs) (fun a b => globalPartner word select a = b) isolated := by
  dsimp only [countState, smoothedCircleCount]
  rw [countAll_eq, closeBare_eq]
  have same : (fun a b => globalPartner word select a = b) = fun a b => (a, b) ∈ localEdges word select := by
    funext a b
    exact propext (mem_localEdges word select a b).symm
  rw [same, closedBoundary_append]

private def choiceWeight : Smoothing → Int
  | .a => 1
  | .b => -1

private def exponent : {m : Nat} → (Fin m → Smoothing) → Int
  | 0, _ => 0
  | m + 1, select =>
    choiceWeight (select (0 : Fin (m + 1))) + exponent (select ∘ Fin.succ)

/-- The audited local A/B weight gives the exponent of an actual enumerated
state of the existing full annular sum. -/
theorem chosenState_mem {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) :
    (exponent select, selectedLayers word select) ∈ StateWiring.layerChoices word := by
  induction word with
  | nil => simp [exponent, selectedLayers, StateWiring.layerChoices]
  | cons g rest ih =>
    let choice := select (0 : Fin (rest.length + 1))
    have weight : (localState g choice).exponent = choiceWeight choice := localSmoothing_exponent g choice
    change (choiceWeight choice + exponent (select ∘ Fin.succ),
      (localState g choice).geometry.matching :: selectedLayers rest (select ∘ Fin.succ)) ∈
      StateWiring.layerChoices (g :: rest)
    rw [← weight, StateWiring.layerChoices]
    have tail := ih (select ∘ Fin.succ)
    unfold localState
    split
    · exact List.mem_append_left _ (List.mem_map.mpr ⟨_, tail, rfl⟩)
    · exact List.mem_append_right _ (List.mem_map.mpr ⟨_, tail, rfl⟩)

private def selections? {m : Nat} (choices : List Smoothing) : Option (Fin m → Smoothing) :=
  if h : m = choices.length then some (fun i => choices.get (i.cast h)) else none

private def checkState {n : Nat} (word : List (SignedCrossing n)) (c : Claim)
    (arcs : Edges word.length) (select : Fin word.length → Smoothing) : Bool :=
  let circles := countState word select arcs c.diagram.isolatedCircles
  portFit word arcs c.diagram.isolatedCircles &&
    (circles == c.circles) && decide (c.contribution = SmoothingWeight.coefficients (exponent select) (circles - 1))

/-- Version 1 verifies the current planar encoding and exactly one complete bracket state. -/
def check (c : Claim) : Bool :=
  if valid : c.braid.valid = true then
    let word := checkedWord c.braid.word (validWord_of_diagramValid valid)
    if c.version == 1 then
      match decodeArcs word c.diagram, selections? c.choices with
      | some arcs, some select => checkState word c arcs select
      | _, _ => false
    else false
  else false

/-- Acceptance verifies both compression premises for the decoded diagram,
the number of circles of the actual Lean annular state, and its Laurent term.
The graph belongs to the parsed bounded closed braid. -/
theorem check_sound {c : Claim} (h : check c = true) :
    ∃ (valid : c.braid.valid = true),
      let word := checkedWord c.braid.word (validWord_of_diagramValid valid)
      ∃ (arcs : Edges word.length) (select : Fin word.length → Smoothing),
        c.version = 1 ∧ decodeArcs word c.diagram = some arcs ∧ selections? c.choices = some select ∧
        Setoid.comap (globalPort word) (annularSkeleton word) =
          Gluing.closeSetoid ⊥ id (fun a b => (a, b) ∈ arcs) ∧
        Nat.card (Gluing.InternalComponents (annularSkeleton word) (globalPort word)) = c.diagram.isolatedCircles ∧
        (exponent select, selectedLayers word select) ∈ StateWiring.layerChoices word ∧
        c.circles = StateWiring.annularCircles (selectedLayers word select) ∧
        SmoothingWeight.value c.contribution = TL.weight (exponent select) * TwoStrand.delta ^ (c.circles - 1) := by
  unfold check at h
  split at h
  · rename_i valid
    dsimp only at h
    split at h
    · rename_i version
      split at h
      · rename_i arcs select decoded selections
        have ver : c.version = 1 := beq_iff_eq.mp version
        refine ⟨valid, arcs, select, ver, decoded, selections, ?_⟩
        unfold checkState at h
        obtain ⟨checkedGraph, coeff⟩ := Bool.and_eq_true_iff.mp h
        obtain ⟨fit, count⟩ := Bool.and_eq_true_iff.mp checkedGraph
        obtain ⟨portAgreement, isolated⟩ := portFit_sound fit
        have correct : countState _ select arcs c.diagram.isolatedCircles = c.circles := beq_iff_eq.mp count
        have contribution := of_decide_eq_true coeff
        refine ⟨portAgreement, isolated, chosenState_mem _ select, ?_, ?_⟩
        · rw [← correct, countState_eq]
          exact smoothedCircleCount_eq_annular _ select _ _ portAgreement isolated
        · rw [contribution, SmoothingWeight.coefficients_value, correct]
      · contradiction
    · contradiction
  · contradiction

end KnotLab.SmoothingCheck
`;export{e as default};