var e=`import KnotLab.MatchingStates

/-! # Full seam wiring of a smoothing state

There is one vertex copy for every endpoint at every layer. Matching and seam
connections are retained until the last closure. The result agrees with the
recursive matching calculation, which compresses away each processed seam.
-/

namespace KnotLab.StateWiring

open Gluing Tangle

/-- All the endpoints of \`height\` layers, with a terminal through layer at the bottom. -/
def Vertices (n : Nat) : Nat → Type
  | 0 => Fin (n + n)
  | height + 1 => Fin (n + n) ⊕ Vertices n height

instance (n height : Nat) : Finite (Vertices n height) := by
  induction height with
  | zero => exact inferInstanceAs (Finite (Fin (n + n)))
  | succ height ih =>
    letI := ih
    exact inferInstanceAs (Finite (Fin (n + n) ⊕ Vertices n height))

/-- Expose the top ports of the first layer and the bottom ports of the last. -/
def outerPorts (n : Nat) : (height : Nat) → Fin (n + n) → Vertices n height
  | 0 => id
  | height + 1 => Sum.map id (outerPorts n height) ∘ outer

/-- All raw connections in a sequence of layers before adding any exterior arcs. -/
def wiring {n : Nat} : (layers : List (BoundaryMatching (n + n))) → Setoid (Vertices n layers.length)
  | [] => matchingSetoid (identityMatching n)
  | head :: tail => rawStack (matchingSetoid head) (wiring tail) id (outerPorts n tail.length)

/-- The same sequence processed as a successive stack of compressed matchings. -/
noncomputable def stackLayers {n : Nat} : List (BoundaryMatching (n + n)) → LoopMatching n n
  | [] => ⟨identityMatching n, 0⟩
  | head :: tail => LoopMatching.stack ⟨head, 0⟩ (stackLayers tail)

/-- Every path between exposed ports of the full wiring is represented by the compressed matching. -/
theorem wiring_represents {n : Nat} (layers : List (BoundaryMatching (n + n))) :
    RepresentsBoundary (Setoid.comap (outerPorts n layers.length) (wiring layers)) (stackLayers layers).matching := by
  induction layers with
  | nil => intro i j; rfl
  | cons head tail ih =>
    have smaller : Setoid.comap (outerPorts n tail.length) (wiring tail) = matchingSetoid (stackLayers tail).matching :=
      Setoid.ext ih
    have same := rawStack_boundary_eq (matchingSetoid head) (wiring tail) id (outerPorts n tail.length)
      head (stackLayers tail).matching rfl smaller
    change RepresentsBoundary (Setoid.comap (Sum.map id (outerPorts n tail.length) ∘ outer)
      (rawStack (matchingSetoid head) (wiring tail) id (outerPorts n tail.length)))
        (verticalMatching head (stackLayers tail).matching)
    rw [same]
    exact verticalMatching_represents head (stackLayers tail).matching

/-- The internal components of the full wiring are counted exactly once by sequential stacking. -/
theorem wiring_internalCount {n : Nat} (layers : List (BoundaryMatching (n + n))) :
    Nat.card (InternalComponents (wiring layers) (outerPorts n layers.length)) = (stackLayers layers).circles := by
  induction layers with
  | nil => exact internal_id _
  | cons head tail ih =>
    have smaller : Setoid.comap (outerPorts n tail.length) (wiring tail) = matchingSetoid (stackLayers tail).matching :=
      Setoid.ext (wiring_represents tail)
    change Nat.card (InternalComponents (rawStack (matchingSetoid head) (wiring tail) id (outerPorts n tail.length))
      (Sum.map id (outerPorts n tail.length) ∘ outer)) = (LoopMatching.stack ⟨head, 0⟩ (stackLayers tail)).circles
    rw [rawStack_internal_eq _ _ _ _ head (stackLayers tail).matching rfl smaller, internal_id, ih]
    rfl

/-- Count every component of the raw graph after closing corresponding strand positions in the annulus. -/
noncomputable def annularCircles {n : Nat} (layers : List (BoundaryMatching (n + n))) : Nat :=
  Nat.card (Quotient (closeSetoid (wiring layers) (outerPorts n layers.length)
    (fun i j => (identityMatching n).partner i = j)))

/-- Direct graph closure has the same circle count as the compressed geometry of a smoothing state. -/
theorem annularCircles_eq {n : Nat} (layers : List (BoundaryMatching (n + n))) (exponent : Int) :
    annularCircles layers = MatchingStates.closedCircles ⟨exponent, stackLayers layers⟩ := by
  rw [annularCircles, closedCount_eq_matching (wiring layers) (outerPorts n layers.length)
    (stackLayers layers).matching (identityMatching n) (wiring_represents layers), wiring_internalCount]
  rfl

/-- For every choice of resolutions, retain the exact exponent and the original sequence of layers. -/
def layerChoices {n : Nat} : List (MatchingStates.SignedCrossing n) → List (Int × List (BoundaryMatching (n + n)))
  | [] => [(0, [])]
  | g :: tail =>
    let choices := layerChoices tail
    let prepend := fun (state : MatchingStates.State n) (rest : Int × List (BoundaryMatching (n + n))) =>
      (state.exponent + rest.1, state.geometry.matching :: rest.2)
    choices.map (prepend (MatchingStates.through g)) ++ choices.map (prepend (MatchingStates.turnback g))

/-- Compressing the raw layers of all states gives exactly the recursively computed smoothing list. -/
theorem smoothings_eq_map {n : Nat} (word : List (MatchingStates.SignedCrossing n)) :
    MatchingStates.smoothings word = (layerChoices word).map fun p => ⟨p.1, stackLayers p.2⟩ := by
  induction word with
  | nil => rfl
  | cons g tail ih =>
    simp only [MatchingStates.smoothings, ih, layerChoices, List.map_append, List.map_map]
    rfl

/-- Bracket obtained by closing the full graph of each smoothing and summing its exact weight. -/
noncomputable def wiredBracket {n : Nat} (_positive : 0 < n) (word : List (MatchingStates.SignedCrossing n)) :
    LaurentPolynomial ℤ :=
  ((layerChoices word).map fun p => TL.weight p.1 * TwoStrand.delta ^ (annularCircles p.2 - 1)).sum

/-- Exact annular graph evaluation agrees with the compressed smoothing bracket at every positive width. -/
theorem wiredBracket_eq {n : Nat} (positive : 0 < n) (word : List (MatchingStates.SignedCrossing n)) :
    wiredBracket positive word = MatchingStates.closedBracket positive word := by
  rw [wiredBracket, MatchingStates.closedBracket, smoothings_eq_map, List.map_map]
  congr 1
  apply List.map_congr_left
  intro p _
  rw [annularCircles_eq p.2 p.1]
  rfl

end KnotLab.StateWiring
`;export{e as default};