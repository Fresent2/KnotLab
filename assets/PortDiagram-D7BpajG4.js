var e=`import KnotLab.StateWiring
import KnotLab.FiniteConnectivity

/-! # Crossing ports and compressed smoothing graphs

The diagram engine stores four ports per crossing and skips uninterrupted parts
of strands. The four canonical closed-braid ports map to concrete matching-layer
endpoints. Separately, contracting arcs of a crossing-free skeleton preserves
the components of any selected smoothing, with one extra component for each
skeleton circle that has no port.
-/

namespace KnotLab.PortDiagram

open Gluing MatchingStates

/-- The closed-braid order is inner input, outer input, outer output, inner output
(browser indices 0, 1, 2, 3). -/
inductive Port where
  | innerIn | outerIn | outerOut | innerOut

/-- The two resolutions in the bracket convention. -/
inductive Smoothing where
  | a | b

private def useThrough (overInner : Bool) : Smoothing → Bool
  | .a => overInner
  | .b => !overInner

/-- The browser's local partner tables on the canonical ports. At positive
crossings A is through, and at negative crossings it is turnback. -/
def smoothingPartner (overInner : Bool) (choice : Smoothing) (p : Port) : Port :=
  if useThrough overInner choice then
    match p with
    | .innerIn => .innerOut
    | .outerIn => .outerOut
    | .outerOut => .outerIn
    | .innerOut => .innerIn
  else
    match p with
    | .innerIn => .outerIn
    | .outerIn => .innerIn
    | .outerOut => .innerOut
    | .innerOut => .outerOut

private abbrev innerColumn {n : Nat} (g : SignedCrossing n) : Fin n :=
  ⟨g.val.natAbs - 1, by have := g.property.2; omega⟩

private abbrev outerColumn {n : Nat} (g : SignedCrossing n) : Fin n :=
  ⟨g.val.natAbs - 1 + 1, by have := g.property.1; have := g.property.2; omega⟩

/-- Locate the four local ports in the cyclic top and reversed-bottom numbering
of the full braid layer. The input generator supplies the selected adjacent columns. -/
def layerPort {n : Nat} (g : SignedCrossing n) : Port → Fin (n + n)
  | .innerIn => Fin.castAdd n (innerColumn g)
  | .outerIn => Fin.castAdd n (outerColumn g)
  | .outerOut => Fin.natAdd n (outerColumn g).rev
  | .innerOut => Fin.natAdd n (innerColumn g).rev

/-- The canonical numbering embeds four distinct crossing ports in the layer. -/
theorem layerPort_injective {n : Nat} (g : SignedCrossing n) : Function.Injective (layerPort g) := by
  intro p q equal
  have innerBound : g.val.natAbs - 1 < n := (innerColumn g).isLt
  have outerBound : g.val.natAbs - 1 + 1 < n := (outerColumn g).isLt
  have labels := congrArg Fin.val equal
  cases p <;> cases q <;> try rfl
  all_goals
    simp only [layerPort, Fin.coe_castAdd, Fin.coe_natAdd, Fin.val_rev, innerColumn, outerColumn] at labels
    omega

private theorem rev_top {n : Nat} (i : Fin n) :
    (Fin.castAdd n i).rev = Fin.natAdd n i.rev := by
  apply Fin.ext
  have := i.isLt
  simp only [Fin.val_rev, Fin.coe_castAdd, Fin.coe_natAdd]
  omega

private theorem rev_bottom {n : Nat} (i : Fin n) :
    (Fin.natAdd n i.rev).rev = Fin.castAdd n i := by
  rw [← rev_top, Fin.rev_rev]

private theorem through_partner {n : Nat} (g : SignedCrossing n) (p : Port) :
    (through g).geometry.matching.partner (layerPort g p) =
      layerPort g (smoothingPartner true .a p) := by
  cases p with
  | innerIn => exact (identityMatching_partner n _).trans (rev_top (innerColumn g))
  | outerIn => exact (identityMatching_partner n _).trans (rev_top (outerColumn g))
  | outerOut => exact (identityMatching_partner n _).trans (rev_bottom (outerColumn g))
  | innerOut => exact (identityMatching_partner n _).trans (rev_bottom (innerColumn g))

private theorem turnback_partner {n : Nat} (g : SignedCrossing n) (p : Port) :
    (turnback g).geometry.matching.partner (layerPort g p) =
      layerPort g (smoothingPartner false .a p) := by
  have bound : g.val.natAbs - 1 + 1 < n := by
    have := g.property.1
    have := g.property.2
    omega
  have input : (turnback g).geometry.matching.partner (layerPort g .innerIn) = layerPort g .outerIn :=
    BraidGluing.turnbackLayer_inputs bound
  have output : (turnback g).geometry.matching.partner (layerPort g .outerOut) = layerPort g .innerOut :=
    BraidGluing.turnbackLayer_outputs bound
  cases p with
  | innerIn => exact input
  | outerIn =>
    exact input ▸ (turnback g).geometry.matching.involutive (layerPort g .innerIn)
  | outerOut => exact output
  | innerOut =>
    exact output ▸ (turnback g).geometry.matching.involutive (layerPort g .outerOut)

/-- Choose the concrete Lean matching layer for one A/B resolution. -/
def localState {n : Nat} (g : SignedCrossing n) (choice : Smoothing) : State n :=
  if useThrough (decide (0 < g.val)) choice then through g else turnback g

/-- For either sign, the local A/B partner on the canonical four ports is the
partner of the actual Lean matching layer under the layer port numbering. -/
theorem localSmoothing_partner {n : Nat} (g : SignedCrossing n) (choice : Smoothing) (p : Port) :
    (localState g choice).geometry.matching.partner (layerPort g p) =
      layerPort g (smoothingPartner (decide (0 < g.val)) choice p) := by
  unfold localState smoothingPartner
  generalize useThrough (decide (0 < g.val)) choice = throughChoice
  cases throughChoice
  · exact turnback_partner g p
  · exact through_partner g p

/-- A contributes A and B contributes its inverse for either crossing sign. -/
theorem localSmoothing_exponent {n : Nat} (g : SignedCrossing n) (choice : Smoothing) :
    (localState g choice).exponent = match choice with | .a => 1 | .b => -1 := by
  cases choice <;> by_cases positive : 0 < g.val <;>
    simp [localState, useThrough, through, turnback, positive]

/-- Locate an endpoint in a real crossing layer of the full wiring. The
terminal through layer has no crossing index. -/
def layerVertex (n : Nat) : {height : Nat} → Fin height → Fin (n + n) →
    StateWiring.Vertices n height
  | height + 1, slot, endpoint =>
    Fin.cases (Sum.inl endpoint)
      (fun earlier => Sum.inr (layerVertex n (height := height) earlier endpoint)) slot

/-- The slots in the word occupy disjoint copies of the endpoint set. -/
theorem layerVertex_injective (n height : Nat) :
    Function.Injective (fun indexed : Fin height × Fin (n + n) =>
      layerVertex n indexed.1 indexed.2) := by
  induction height with
  | zero =>
    rintro ⟨slot, _⟩
    exact Fin.elim0 slot
  | succ height ih =>
    rintro ⟨left, a⟩ ⟨right, b⟩
    refine Fin.cases ?_ (fun earlier => ?_) left
    · refine Fin.cases ?_ (fun later => ?_) right
      · intro h
        exact congrArg (fun i => (0, i)) (Sum.inl.inj h)
      · intro h
        exact (Sum.noConfusion h)
    · refine Fin.cases ?_ (fun later => ?_) right
      · intro h
        exact (Sum.noConfusion h)
      · intro h
        have same : (earlier, a) = (later, b) := ih (Sum.inr.inj h)
        exact congrArg (fun x : Fin height × Fin (n + n) => (x.1.succ, x.2)) same

/-- Locate a canonical browser port from its crossing slot and local port
number in the full stack, before choosing any smoothings. -/
def globalPort {n : Nat} (word : List (SignedCrossing n))
    (indexed : Fin word.length × Port) : StateWiring.Vertices n word.length :=
  layerVertex n indexed.1 (layerPort (word.get indexed.1) indexed.2)

/-- The global embedding identifies neither two slots nor two distinct ports
at the same slot. -/
theorem globalPort_injective {n : Nat} (word : List (SignedCrossing n)) :
    Function.Injective (globalPort word) := by
  rintro ⟨left, a⟩ ⟨right, b⟩ equal
  have both : (left, layerPort (word.get left) a) = (right, layerPort (word.get right) b) :=
    layerVertex_injective n word.length equal
  have slots : left = right := congrArg Prod.fst both
  subst right
  exact congrArg (fun p => (left, p))
    (layerPort_injective (word.get left) (congrArg Prod.snd both))

private theorem close_le {B V : Type} (base target : Setoid V) (attach : B → V)
    (edges : B → B → Prop)
    (inside : ∀ i j, base.r i j → target.r i j)
    (added : ∀ i j, edges i j → target.r (attach i) (attach j))
    {v w : V} (connected : (closeSetoid base attach edges).r v w) : target.r v w := by
  change Relation.EqvGen (fun a b => base.r a b ∨ attached attach edges a b) v w at connected
  apply target.iseqv.eqvGen_iff.mp (Relation.EqvGen.mono ?_ connected)
  rintro a b (edge | ⟨i, j, rfl, rfl, edge⟩)
  · exact inside a b edge
  · exact added i j edge

private theorem close_inside {B V : Type} {base : Setoid V} {attach : B → V}
    {edges : B → B → Prop} {i j : V} (edge : base.r i j) :
    (closeSetoid base attach edges).r i j :=
  Relation.EqvGen.rel _ _ (Or.inl edge)

private theorem close_edge {B V : Type} (base : Setoid V) (attach : B → V)
    {edges : B → B → Prop} {i j : B} (edge : edges i j) :
    (closeSetoid base attach edges).r (attach i) (attach j) :=
  Relation.EqvGen.rel _ _ (Or.inr ⟨i, j, rfl, rfl, edge⟩)

/-- Edges on one layer that pass through columns outside the crossing. The
selected two columns are left open at all four ports. -/
def spectatorEdge {n : Nat} (g : SignedCrossing n) (a b : Fin (n + n)) : Prop :=
  ∃ i : Fin n, i ≠ innerColumn g ∧ i ≠ outerColumn g ∧
    a = Fin.castAdd n i ∧ b = Fin.natAdd n i.rev

/-- Connectivity of a crossing layer after removing its local smoothing edges. -/
def spectatorLayer {n : Nat} (g : SignedCrossing n) : Setoid (Fin (n + n)) :=
  closeSetoid ⊥ id (spectatorEdge g)

private theorem spectator_partner {n : Nat} (g : SignedCrossing n) (choice : Smoothing)
    (i : Fin n) (notInner : i ≠ innerColumn g) (notOuter : i ≠ outerColumn g) :
    (localState g choice).geometry.matching.partner (Fin.castAdd n i) = Fin.natAdd n i.rev := by
  unfold localState
  split
  · exact (identityMatching_partner n _).trans (rev_top i)
  · exact BraidGluing.turnbackLayer_throughOutside
      (by have := g.property.1; have := g.property.2; omega) i
      (fun h => notInner (Fin.ext h)) (fun h => notOuter (Fin.ext h))

/-- For one canonical crossing, spectator connections and the A/B pairs
induce exactly the matching of the concrete Lean layer. -/
theorem spectatorLayer_close_eq {n : Nat} (g : SignedCrossing n) (choice : Smoothing) :
    closeSetoid (spectatorLayer g) (layerPort g)
      (fun p q => smoothingPartner (decide (0 < g.val)) choice p = q) =
        matchingSetoid (localState g choice).geometry.matching := by
  let p := (localState g choice).geometry.matching
  let pairs := fun a b => smoothingPartner (decide (0 < g.val)) choice a = b
  let recalled := closeSetoid (spectatorLayer g) (layerPort g) pairs
  have portEdge (port : Port) : recalled.r (layerPort g port) (p.partner (layerPort g port)) := by
    rw [show p.partner (layerPort g port) =
      layerPort g (smoothingPartner (decide (0 < g.val)) choice port)
      from localSmoothing_partner g choice port]
    exact close_edge (spectatorLayer g) (layerPort g) (edges := pairs) rfl
  have pass (i : Fin n) (hi : i ≠ innerColumn g) (ho : i ≠ outerColumn g) :
      recalled.r (Fin.castAdd n i) (Fin.natAdd n i.rev) :=
    close_inside (close_edge (⊥ : Setoid (Fin (n + n))) id (edges := spectatorEdge g)
      ⟨i, hi, ho, rfl, rfl⟩)
  refine Setoid.ext (s := recalled) (t := matchingSetoid p) (fun a b => ?_)
  constructor
  · intro connected
    apply close_le (spectatorLayer g) (matchingSetoid p) (layerPort g) pairs ?_ ?_ connected
    · intro a b step
      apply close_le (⊥ : Setoid (Fin (n + n))) (matchingSetoid p) id (spectatorEdge g) ?_ ?_ step
      · exact fun x y equal => Or.inl equal
      · rintro _ _ ⟨i, hi, ho, rfl, rfl⟩
        exact Or.inr (spectator_partner g choice i hi ho)
    · intro i j edge
      change smoothingPartner (decide (0 < g.val)) choice i = j at edge
      subst j
      exact Or.inr (localSmoothing_partner g choice i)
  · rintro (rfl | partner)
    · exact recalled.refl a
    · rw [← partner]
      refine Fin.addCases (fun i => ?_) (fun i => ?_) a
      · by_cases hi : i = innerColumn g
        · subst i
          exact portEdge .innerIn
        by_cases ho : i = outerColumn g
        · subst i
          exact portEdge .outerIn
        · rw [show p.partner (Fin.castAdd n i) = Fin.natAdd n i.rev from spectator_partner g choice i hi ho]
          exact pass i hi ho
      · rw [show Fin.natAdd n i = Fin.natAdd n i.rev.rev by simp]
        generalize i.rev = col
        by_cases hi : col = innerColumn g
        · subst col
          exact portEdge .innerOut
        by_cases ho : col = outerColumn g
        · subst col
          exact portEdge .outerOut
        · have partner := spectator_partner g choice col hi ho
          change p.partner (Fin.castAdd n col) = _ at partner
          have bottomPartner : p.partner (Fin.natAdd n col.rev) = Fin.castAdd n col :=
            partner ▸ p.involutive (Fin.castAdd n col)
          rw [bottomPartner]
          exact recalled.symm (pass col hi ho)

private def prependLayer {n height : Nat} (head : Setoid (Fin (n + n)))
    (tail : Setoid (StateWiring.Vertices n height)) : Setoid (StateWiring.Vertices n (height + 1)) :=
  rawStack head tail id (StateWiring.outerPorts n height)

private theorem prepend_upper {n height : Nat} {head : Setoid (Fin (n + n))}
    {tail : Setoid (StateWiring.Vertices n height)} {i j : Fin (n + n)} (edge : head.r i j) :
    (prependLayer head tail).r (Sum.inl i) (Sum.inl j) :=
  close_inside edge

private theorem prepend_lower {n height : Nat} {head : Setoid (Fin (n + n))}
    {tail : Setoid (StateWiring.Vertices n height)} {i j : StateWiring.Vertices n height}
    (edge : tail.r i j) : (prependLayer head tail).r (Sum.inr i) (Sum.inr j) :=
  close_inside edge

private def seamEndpoint (n height : Nat)
    : StackVertex n n n → StateWiring.Vertices n (height + 1) :=
  Sum.map id (StateWiring.outerPorts n height)

private theorem prepend_seam {n height : Nat} (head : Setoid (Fin (n + n)))
    (tail : Setoid (StateWiring.Vertices n height)) {v w : StackVertex n n n}
    (edge : seamMate v = some w) :
    (prependLayer head tail).r (seamEndpoint n height v) (seamEndpoint n height w) :=
  Relation.EqvGen.rel _ _ (Or.inr ⟨v, w, rfl, rfl, edge⟩)

private theorem prepend_le {n height : Nat} (head : Setoid (Fin (n + n)))
    (tail : Setoid (StateWiring.Vertices n height)) (target : Setoid (StateWiring.Vertices n (height + 1)))
    (upper : ∀ i j, head.r i j → target.r (Sum.inl i) (Sum.inl j))
    (lower : ∀ i j, tail.r i j → target.r (Sum.inr i) (Sum.inr j))
    (seam : ∀ v w : StackVertex n n n, seamMate v = some w →
      target.r (seamEndpoint n height v) (seamEndpoint n height w))
    {a b : StateWiring.Vertices n (height + 1)} (connected : (prependLayer head tail).r a b) :
    target.r a b := by
  unfold prependLayer rawStack at connected
  apply close_le _ target _ _ ?_ seam connected
  rintro (i | i) (j | j) edge
  · exact upper i j edge
  · exact False.elim edge
  · exact False.elim edge
  · exact lower i j edge

/-- The open skeleton retains the terminal through layer, the spectator
connections at every crossing and the seam edges between consecutive layers. -/
def openSkeleton {n : Nat} : (word : List (SignedCrossing n)) → Setoid (StateWiring.Vertices n word.length)
  | [] => matchingSetoid (identityMatching n)
  | g :: tail => prependLayer (spectatorLayer g) (openSkeleton tail)

/-- The concrete open wiring with a fixed A/B selection at all crossing slots. -/
def openSmoothing {n : Nat} : (word : List (SignedCrossing n)) →
    (Fin word.length → Smoothing) → Setoid (StateWiring.Vertices n word.length)
  | [], _ => matchingSetoid (identityMatching n)
  | g :: tail, select =>
    prependLayer (matchingSetoid (localState g (select (0 : Fin (tail.length + 1)))).geometry.matching)
      (openSmoothing tail (select ∘ Fin.succ))

/-- Each global port points to its A/B partner in the same crossing layer. -/
def globalPartner {n : Nat} (word : List (SignedCrossing n)) (select : Fin word.length → Smoothing)
    (indexed : Fin word.length × Port) : Fin word.length × Port :=
  (indexed.1, smoothingPartner (decide (0 < (word.get indexed.1).val)) (select indexed.1) indexed.2)

private theorem globalPort_first {n : Nat} (g : SignedCrossing n) (tail : List (SignedCrossing n)) (p : Port) :
    globalPort (g :: tail) ((0 : Fin (tail.length + 1)), p) = Sum.inl (layerPort g p) := rfl

private theorem globalPort_later {n : Nat} (g : SignedCrossing n) (tail : List (SignedCrossing n))
    (i : Fin tail.length) (p : Port) :
    globalPort (g :: tail) (i.succ, p) = Sum.inr (globalPort tail (i, p)) := rfl

/-- In the full open stack, adding just the selected A/B pairs at the global
ports recovers the matching and seam connectivity of every layer. -/
theorem openSkeleton_restore {n : Nat} (word : List (SignedCrossing n)) (select : Fin word.length → Smoothing) :
    closeSetoid (openSkeleton word) (globalPort word) (fun a b => globalPartner word select a = b) =
      openSmoothing word select := by
  induction word with
  | nil =>
    apply Setoid.ext
    intro a b
    refine ⟨close_le _ _ _ _ (fun _ _ h => h) (fun p => Fin.elim0 p.1), close_inside⟩
  | cons g tail ih =>
    let head := spectatorLayer g
    let last := openSkeleton tail
    let first : Fin (tail.length + 1) := 0
    let headFull := matchingSetoid (localState g (select first)).geometry.matching
    let tailSelect := select ∘ Fin.succ
    let tailFull := openSmoothing tail tailSelect
    let raw := prependLayer head last
    let full := prependLayer headFull tailFull
    let attach := fun a b => globalPartner (g :: tail) select a = b
    let restored := closeSetoid raw (globalPort (g :: tail)) attach
    have headRestore := spectatorLayer_close_eq g (select first)
    have tailRestore := ih tailSelect
    refine Setoid.ext (s := restored) (t := full) (fun a b => ?_)
    constructor
    · intro related
      apply close_le raw full (globalPort (g :: tail)) attach ?_ ?_ related
      · intro v w connected
        exact prepend_le head last full
          (fun i j h => prepend_upper (head := headFull) (tail := tailFull) (by
            change (matchingSetoid (localState g (select first)).geometry.matching).r i j
            rw [← headRestore]
            exact close_inside h))
          (fun i j h => prepend_lower (head := headFull) (tail := tailFull) (by
            change (openSmoothing tail tailSelect).r i j
            rw [← tailRestore]
            exact close_inside h))
          (fun v w edge => prepend_seam headFull tailFull edge) connected
      · rintro ⟨i, p⟩ b equal
        change globalPartner (g :: tail) select (i, p) = b at equal
        subst b
        refine Fin.cases ?_ (fun j => ?_) i
        · change full.r (Sum.inl (layerPort g p))
            (Sum.inl (layerPort g (smoothingPartner (decide (0 < g.val)) (select first) p)))
          exact prepend_upper (Or.inr (localSmoothing_partner g (select first) p))
        · change full.r (Sum.inr (globalPort tail (j, p)))
            (Sum.inr (globalPort tail (globalPartner tail tailSelect (j, p))))
          apply prepend_lower (head := headFull) (tail := tailFull)
          change (openSmoothing tail tailSelect).r _ _
          rw [← tailRestore]
          exact close_edge last (globalPort tail)
            (edges := fun a b => globalPartner tail tailSelect a = b) rfl
    · intro related
      apply prepend_le headFull tailFull restored ?_ ?_ ?_ related
      · intro i j edge
        change (matchingSetoid (localState g (select first)).geometry.matching).r i j at edge
        rw [← headRestore] at edge
        let target := Setoid.comap Sum.inl restored
        exact close_le head target (layerPort g) _ (fun _ _ h => close_inside (prepend_upper h))
          (fun p q h => by
            have h' : attach (first, p) (first, q) := congrArg (fun k => (first, k)) h
            exact close_edge raw (globalPort (g :: tail)) h') edge
      · intro i j edge
        change (openSmoothing tail tailSelect).r i j at edge
        rw [← tailRestore] at edge
        let target := Setoid.comap Sum.inr restored
        apply close_le last target (globalPort tail) _
          (fun _ _ h => close_inside (prepend_lower h)) ?_ edge
        rintro ⟨i, p⟩ b equal
        have h' : attach (i.succ, p) (globalPartner (g :: tail) select (i.succ, p)) := rfl
        change globalPartner tail tailSelect (i, p) = b at equal
        subst b
        exact close_edge raw (globalPort (g :: tail)) h'
      · exact fun _ _ edge => close_inside (prepend_seam head last edge)

/-- In the annulus, retain the same-column closure edges before selecting the
smoothings. Coincident projections are outside this combinatorial definition. -/
def annularSkeleton {n : Nat} (word : List (SignedCrossing n)) : Setoid (StateWiring.Vertices n word.length) :=
  closeSetoid (openSkeleton word) (StateWiring.outerPorts n word.length)
    (fun i j => (identityMatching n).partner i = j)

/-- Adding local smoothing edges after annular closure gives the same
connectivity as closing the entire smoothed stack. -/
theorem annularSkeleton_restore {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) :
    closeSetoid (annularSkeleton word) (globalPort word)
      (fun a b => globalPartner word select a = b) =
      closeSetoid (openSmoothing word select) (StateWiring.outerPorts n word.length)
        (fun i j => (identityMatching n).partner i = j) := by
  rw [annularSkeleton, closeSetoid_comm, openSkeleton_restore]

/-- The actual list of boundary matchings used by a chosen A/B state. -/
def selectedLayers {n : Nat} : (word : List (SignedCrossing n)) →
    (Fin word.length → Smoothing) → List (Tangle.BoundaryMatching (n + n))
  | [], _ => []
  | g :: tail, select =>
    (localState g (select (0 : Fin (tail.length + 1)))).geometry.matching ::
      selectedLayers tail (select ∘ Fin.succ)

private theorem selectedLayers_length {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) : word.length = (selectedLayers word select).length := by
  induction word with
  | nil => rfl
  | cons g tail ih => exact congrArg Nat.succ (ih (select ∘ Fin.succ))

private theorem comap_wiring_cons {n height : Nat} (matching : Tangle.BoundaryMatching (n + n))
    (layers : List (Tangle.BoundaryMatching (n + n))) (height_eq : height = layers.length) :
    Setoid.comap (cast (congrArg (StateWiring.Vertices n) (congrArg Nat.succ height_eq)))
      (StateWiring.wiring (matching :: layers)) =
      prependLayer (matchingSetoid matching)
        (Setoid.comap (cast (congrArg (StateWiring.Vertices n) height_eq)) (StateWiring.wiring layers)) := by
  subst height
  rfl

/-- The full matching graph recovered by the global port model is the wiring
used by the existing state sum, with the same layer count. -/
theorem openSmoothing_eq_wiring {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing) :
    openSmoothing word select =
      Setoid.comap (cast (congrArg (StateWiring.Vertices n) (selectedLayers_length word select)))
        (StateWiring.wiring (selectedLayers word select)) := by
  induction word with
  | nil => rfl
  | cons g tail ih =>
    let first : Fin (tail.length + 1) := 0
    let layers := selectedLayers tail (select ∘ Fin.succ)
    let matching := (localState g (select first)).geometry.matching
    have height_eq : tail.length = layers.length := selectedLayers_length tail (select ∘ Fin.succ)
    change prependLayer (matchingSetoid matching) (openSmoothing tail (select ∘ Fin.succ)) =
      Setoid.comap (cast (congrArg (StateWiring.Vertices n) (congrArg Nat.succ height_eq)))
        (StateWiring.wiring (matching :: layers))
    rw [comap_wiring_cons matching layers height_eq, ← ih]

private theorem comap_close_wiring {n height : Nat} (layers : List (Tangle.BoundaryMatching (n + n)))
    (height_eq : height = layers.length) :
    closeSetoid (Setoid.comap (cast (congrArg (StateWiring.Vertices n) height_eq))
      (StateWiring.wiring layers)) (StateWiring.outerPorts n height)
      (fun i j => (identityMatching n).partner i = j) =
      Setoid.comap (cast (congrArg (StateWiring.Vertices n) height_eq))
        (closeSetoid (StateWiring.wiring layers) (StateWiring.outerPorts n layers.length)
          (fun i j => (identityMatching n).partner i = j)) := by
  subst height
  rfl

private theorem card_comap_cast {V W : Type} (type_eq : V = W) (s : Setoid W) :
    Nat.card (Quotient (Setoid.comap (cast type_eq) s)) = Nat.card (Quotient s) := by
  subst W
  rfl

/-- The browser counts classes generated by diagram arcs and local smoothing
edges, plus the separately stored number of circles without any crossing ports.
Directions can be kept on the input arcs because generated connectivity allows
traversal in either direction. -/
noncomputable def smoothedCircleCount {P : Type} (arc localPair : P → P → Prop)
    (isolatedCircles : Nat) : Nat :=
  Nat.card (Quotient (closedBoundarySetoid (closeSetoid ⊥ id arc) id localPair)) + isolatedCircles

/-- Compress the crossing-free skeleton into diagram arcs before adding the
local smoothing edges. It suffices that the arc graph has the same path relation
on exposed ports, and that the isolated-circle count accounts for components without ports. -/
theorem smoothedCircleCount_eq {P V : Type} [Finite P] [Finite V] (skeleton : Setoid V)
    (port : P → V) (arc localPair : P → P → Prop) (isolatedCircles : Nat)
    (arcs : Setoid.comap port skeleton = closeSetoid (⊥ : Setoid P) id arc)
    (isolated : Nat.card (InternalComponents skeleton port) = isolatedCircles) :
    smoothedCircleCount arc localPair isolatedCircles =
      Nat.card (Quotient (closeSetoid skeleton port localPair)) := by
  have same : closedBoundarySetoid skeleton port localPair =
      closedBoundarySetoid (closeSetoid ⊥ id arc) id localPair := by
    apply Setoid.ext
    intro i j
    change Relation.EqvGen (fun p q => (Setoid.comap port skeleton).r p q ∨ localPair p q) i j ↔
      Relation.EqvGen (fun p q => (closeSetoid ⊥ id arc).r p q ∨ localPair p q) i j
    rw [arcs]
  rw [closedComponentCount_eq, isolated, smoothedCircleCount, ← same, Nat.add_comm]

/-- To compute the exact Lean annular state from compressed diagram arcs,
it remains to establish the two conditions about the unsmoothed skeleton:
arcs must recover its port connectivity and isolated circles must count all
components avoiding the ports. -/
theorem smoothedCircleCount_eq_annular {n : Nat} (word : List (SignedCrossing n))
    (select : Fin word.length → Smoothing)
    (arc : (Fin word.length × Port) → (Fin word.length × Port) → Prop)
    (isolatedCircles : Nat)
    (arcs : Setoid.comap (globalPort word) (annularSkeleton word) =
      closeSetoid ⊥ id arc)
    (isolated : Nat.card (InternalComponents (annularSkeleton word) (globalPort word)) = isolatedCircles) :
    smoothedCircleCount arc (fun a b => globalPartner word select a = b) isolatedCircles =
      StateWiring.annularCircles (selectedLayers word select) := by
  haveI : Finite Port := Finite.of_injective
    (f := fun p : Port => match p with
      | .innerIn => (0 : Fin 4) | .outerIn => 1 | .outerOut => 2 | .innerOut => 3)
    (by
      intro a b h
      cases a <;> cases b
      all_goals first | rfl | exact absurd h (by decide))
  rw [smoothedCircleCount_eq (annularSkeleton word) (globalPort word) arc _ isolatedCircles arcs isolated,
    annularSkeleton_restore, openSmoothing_eq_wiring,
    comap_close_wiring _ (selectedLayers_length word select), card_comap_cast]
  rfl


/-- Transport the recursive stack vertices to a computational index without
changing the top-to-bottom layer order. -/
def vertexSize (n : Nat) : Nat → Nat
  | 0 => n + n
  | h + 1 => (n + n) + vertexSize n h

def vertexIndex (n : Nat) : (h : Nat) → StateWiring.Vertices n h ≃ Fin (vertexSize n h)
  | 0 => Equiv.refl _
  | h + 1 => (Equiv.sumCongr (Equiv.refl (Fin (n + n))) (vertexIndex n h)).trans finSumFinEquiv

private def spectatorEdges {n : Nat} (g : SignedCrossing n) : List (Fin (n + n) × Fin (n + n)) :=
  ((List.finRange n).filter fun i => i != innerColumn g && i != outerColumn g).map
    fun i => (Fin.castAdd n i, Fin.natAdd n i.rev)

private theorem mem_spectatorEdges {n : Nat} (g : SignedCrossing n) (a b : Fin (n + n)) :
    (a, b) ∈ spectatorEdges g ↔ spectatorEdge g a b := by
  simp only [spectatorEdges, spectatorEdge, List.mem_map, List.mem_filter, List.mem_finRange,
    true_and, Bool.and_eq_true, bne_iff_ne, Prod.mk.injEq]
  constructor
  · rintro ⟨i, ⟨hi, ho⟩, rfl, rfl⟩
    exact ⟨i, hi, ho, rfl, rfl⟩
  · rintro ⟨i, hi, ho, rfl, rfl⟩
    exact ⟨i, ⟨hi, ho⟩, rfl, rfl⟩

private def partnerEdges {V : Type} (domain : List V) (partner : V → Option V) : List (V × V) :=
  domain.filterMap fun p => (partner p).map ((p, ·))

private theorem mem_partnerEdges {V : Type} (domain : List V) (partner : V → Option V)
    {a b : V} (complete : a ∈ domain) :
    (a, b) ∈ partnerEdges domain partner ↔ partner a = some b := by
  simp only [partnerEdges, List.mem_filterMap]
  constructor
  · rintro ⟨p, _, h⟩
    cases ph : partner p with
    | none => simp [ph] at h
    | some q =>
      simp only [ph, Option.map_some, Option.some.injEq, Prod.mk.injEq] at h
      obtain ⟨rfl, rfl⟩ := h
      exact ph
  · intro h
    exact ⟨a, complete, by simp [h]⟩

private def seamPorts (n : Nat) : List (StackVertex n n n) :=
  (List.finRange (n + n)).map Sum.inl ++ (List.finRange (n + n)).map Sum.inr

private theorem mem_seamPorts {n : Nat} (v : StackVertex n n n) : v ∈ seamPorts n := by
  cases v <;> simp [seamPorts]

private def outerEdges (n : Nat) (height : Nat) :
    List (StateWiring.Vertices n height × StateWiring.Vertices n height) :=
  (List.finRange (n + n)).map fun i =>
    (StateWiring.outerPorts n height i, StateWiring.outerPorts n height ((identityMatching n).partner i))

private def openSkeletonEdges {n : Nat} : (word : List (SignedCrossing n)) →
    List (StateWiring.Vertices n word.length × StateWiring.Vertices n word.length)
  | [] => outerEdges n 0
  | g :: tail =>
    let upper : Fin (n + n) → StateWiring.Vertices n (tail.length + 1) := Sum.inl
    let lower : StateWiring.Vertices n tail.length → StateWiring.Vertices n (tail.length + 1) := Sum.inr
    let seam := seamEndpoint n tail.length
    ((spectatorEdges g).map (Prod.map upper upper) ++
      (openSkeletonEdges tail).map (Prod.map lower lower)) ++
      (partnerEdges (seamPorts n) seamMate).map (Prod.map seam seam)

open FiniteConnectivity (edgeSetoid edge edges_le)

private theorem openSkeletonEdges_eq {n : Nat} (word : List (SignedCrossing n)) :
    edgeSetoid (openSkeletonEdges word) = openSkeleton word := by
  induction word with
  | nil =>
    simp only [openSkeletonEdges, outerEdges, StateWiring.outerPorts, id_eq]
    apply Setoid.ext
    intro a b
    constructor
    · apply edges_le
      intro i j h
      obtain ⟨k, _, eq⟩ := List.mem_map.mp h
      have ⟨left, right⟩ := Prod.mk.inj eq
      exact Or.inr (congrArg (identityMatching n).partner left.symm |>.trans right)
    · intro h
      rcases h with same | pair
      · exact same ▸ (edgeSetoid _).refl _
      · exact edge (List.mem_map.mpr ⟨a, List.mem_finRange a, congrArg (a, ·) pair⟩)
  | cons g tail ih =>
    let s := edgeSetoid (openSkeletonEdges (g :: tail))
    let head := spectatorLayer g
    let rest := openSkeleton tail
    apply Setoid.ext
    intro a b
    constructor
    · apply edges_le
      intro x y h
      simp only [openSkeletonEdges] at h
      rcases List.mem_append.mp h with h | h
      · rcases List.mem_append.mp h with h | h
        · obtain ⟨⟨i, j⟩, mem, eq⟩ := List.mem_map.mp h
          cases eq
          exact prepend_upper (close_edge ⊥ id ((mem_spectatorEdges g i j).mp mem))
        · obtain ⟨⟨i, j⟩, mem, eq⟩ := List.mem_map.mp h
          cases eq
          have connected := edge mem
          rw [ih] at connected
          exact prepend_lower connected
      · obtain ⟨⟨i, j⟩, mem, eq⟩ := List.mem_map.mp h
        cases eq
        exact prepend_seam head rest ((mem_partnerEdges _ _ (mem_seamPorts i)).mp mem)
    · apply prepend_le head rest s
      · intro i j h
        apply close_le (⊥ : Setoid (Fin (n + n))) (Setoid.comap Sum.inl s) id (spectatorEdge g) ?_ ?_ h
        · intro x y same
          change x = y at same
          exact same ▸ s.refl _
        · intro x y pair
          apply edge
          simp only [openSkeletonEdges]
          exact List.mem_append_left _ (List.mem_append_left _
            (List.mem_map.mpr ⟨(x, y), (mem_spectatorEdges g x y).mpr pair, rfl⟩))
      · intro i j h
        change (openSkeleton tail).r i j at h
        rw [← ih] at h
        apply edges_le (s := Setoid.comap Sum.inr s) ?_ h
        intro x y mem
        apply edge
        simp only [openSkeletonEdges]
        exact List.mem_append_left _ (List.mem_append_right _
          (List.mem_map.mpr ⟨(x, y), mem, rfl⟩))
      · intro i j h
        apply edge
        simp only [openSkeletonEdges]
        exact List.mem_append_right _ (List.mem_map.mpr
          ⟨(i, j), (mem_partnerEdges _ _ (mem_seamPorts i)).mpr h, rfl⟩)

/-- Rebuild all edges of the annular unsmoothed skeleton from the checked word.
Every terminal, spectator, intermediate seam and closure edge is retained. -/
def annularSkeletonEdges {n : Nat} (word : List (SignedCrossing n)) :
    List (StateWiring.Vertices n word.length × StateWiring.Vertices n word.length) :=
  openSkeletonEdges word ++ outerEdges n word.length

/-- The executable edge list generates exactly the existing annular skeleton relation. -/
theorem annularSkeletonEdges_eq {n : Nat} (word : List (SignedCrossing n)) :
    edgeSetoid (annularSkeletonEdges word) = annularSkeleton word := by
  let s := edgeSetoid (annularSkeletonEdges word)
  apply Setoid.ext
  intro a b
  constructor
  · apply edges_le
    intro x y h
    rcases List.mem_append.mp h with mem | mem
    · exact close_inside (openSkeletonEdges_eq word ▸ edge mem)
    · obtain ⟨i, _, eq⟩ := List.mem_map.mp mem
      cases eq
      exact close_edge _ _ rfl
  · apply close_le (openSkeleton word) s (StateWiring.outerPorts n word.length)
      (fun i j => (identityMatching n).partner i = j)
    · intro i j h
      apply edges_le ?_ ((openSkeletonEdges_eq word).symm ▸ h)
      exact fun x y mem => edge (List.mem_append_left _ mem)
    · intro i j h
      subst j
      exact edge (List.mem_append_right _ (List.mem_map.mpr ⟨i, by simp, rfl⟩))

end KnotLab.PortDiagram
`;export{e as default};