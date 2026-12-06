var e=`import KnotLab.GluingClosure
import KnotLab.MatchingConnectivity
import Mathlib.Data.Finite.Sum
import Mathlib.Logic.Equiv.Sum

/-! # Repeated boundary compression

The relation on the retained vertices carries every path through an earlier stack.
Components that lose their last retained endpoint are counted at that stage. The
proofs use finite connectivity partitions and do not require planar matchings.
-/

namespace KnotLab.Gluing

private theorem compress_eq_comap {B V : Type} (s : Setoid V) (boundary : B → V)
    (outside : B → B → Prop) :
    closedBoundarySetoid s boundary outside = Setoid.comap boundary (closeSetoid s boundary outside) := by
  ext i j
  exact (closeSetoid_boundary_iff s boundary outside i j).symm

private theorem close_false {B V : Type} (s : Setoid V) (boundary : B → V) :
    closeSetoid s boundary (fun _ _ => False) = s := by
  ext v w
  change Relation.EqvGen (fun a b => s.r a b ∨ attached boundary (fun _ _ => False) a b) v w ↔ _
  constructor
  · intro related
    exact s.iseqv.eqvGen_iff.mp (Relation.EqvGen.mono
      (fun _ _ edge => edge.elim id (fun ⟨_, _, _, _, impossible⟩ => False.elim impossible)) related)
  · intro related
    exact .rel _ _ (.inl related)

/-- Every component is either internal or represented by the induced boundary partition. -/
theorem componentCount_eq_internal_add_boundary {B V : Type} [Finite B] [Finite V]
    (s : Setoid V) (boundary : B → V) :
    Nat.card (Quotient s) = Nat.card (InternalComponents s boundary) +
      Nat.card (Quotient (Setoid.comap boundary s)) := by
  simpa only [compress_eq_comap, close_false] using
    (closedComponentCount_eq s boundary (fun _ _ => False))

/-- When retaining fewer endpoints after a gluing, a lost component is counted at the
first stage at which it no longer meets the retained boundary. -/
theorem internalComponentCount_compress {A B V : Type} [Finite A] [Finite B] [Finite V]
    (s : Setoid V) (boundary : B → V) (outside : B → B → Prop) (retain : A → B) :
    Nat.card (InternalComponents (closeSetoid s boundary outside) (boundary ∘ retain)) =
      Nat.card (InternalComponents s boundary) +
        Nat.card (InternalComponents (closedBoundarySetoid s boundary outside) retain) := by
  have full := componentCount_eq_internal_add_boundary (closeSetoid s boundary outside) (boundary ∘ retain)
  have intermediate := closedComponentCount_eq s boundary outside
  have compressed := componentCount_eq_internal_add_boundary (closedBoundarySetoid s boundary outside) retain
  have sameBoundary : Setoid.comap (boundary ∘ retain) (closeSetoid s boundary outside) =
      Setoid.comap retain (closedBoundarySetoid s boundary outside) := by
    rw [compress_eq_comap]
    rfl
  rw [sameBoundary] at full
  omega

private theorem closeSetoid_extend {A B V : Type} (s : Setoid V) (boundary : A → V)
    (relabel : B → A) (edges : B → B → Prop) :
    closeSetoid s boundary (attached relabel edges) = closeSetoid s (boundary ∘ relabel) edges := by
  have sameEdges : attached boundary (attached relabel edges) = attached (boundary ∘ relabel) edges := by
    funext v w
    apply propext
    constructor
    · rintro ⟨i, j, rfl, rfl, i', j', rfl, rfl, edge⟩
      exact ⟨i', j', rfl, rfl, edge⟩
    · rintro ⟨i, j, rfl, rfl, edge⟩
      exact ⟨relabel i, relabel j, rfl, rfl, i, j, rfl, rfl, edge⟩
  ext v w
  change Relation.EqvGen (fun a b => s.r a b ∨ attached boundary (attached relabel edges) a b) v w ↔
    Relation.EqvGen (fun a b => s.r a b ∨ attached (boundary ∘ relabel) edges a b) v w
  rw [sameEdges]

private theorem closeSetoid_rel_induction {B V : Type} (s t : Setoid V) (boundary : B → V)
    (outside : B → B → Prop) (inside : ∀ v w, s.r v w → t.r v w)
    (outsideEdge : ∀ i j, outside i j → t.r (boundary i) (boundary j)) {v w : V}
    (related : (closeSetoid s boundary outside).r v w) : t.r v w := by
  change Relation.EqvGen (fun a b => s.r a b ∨ attached boundary outside a b) v w at related
  apply t.iseqv.eqvGen_iff.mp (Relation.EqvGen.mono ?_ related)
  rintro a b (insideEdge | ⟨i, j, rfl, rfl, newEdge⟩)
  · exact inside a b insideEdge
  · exact outsideEdge i j newEdge

/-- Adding two seam relations to a common graph gives the same full connectivity in either order. -/
theorem closeSetoid_comm {L R V : Type} (s : Setoid V) (left : L → V) (right : R → V)
    (leftEdges : L → L → Prop) (rightEdges : R → R → Prop) :
    closeSetoid (closeSetoid s left leftEdges) right rightEdges =
      closeSetoid (closeSetoid s right rightEdges) left leftEdges := by
  have exchange {B C : Type} (b : B → V) (c : C → V) (r : B → B → Prop) (q : C → C → Prop)
      (v w : V) (related : (closeSetoid (closeSetoid s b r) c q).r v w) :
      (closeSetoid (closeSetoid s c q) b r).r v w := by
    apply closeSetoid_rel_induction (closeSetoid s b r) _ c q _ _ related
    · intro a d inner
      apply closeSetoid_rel_induction s _ b r _ _ inner
      · exact fun i j edge => .rel i j (.inl (.rel i j (.inl edge)))
      · exact fun i j edge => .rel _ _ (.inr ⟨i, j, rfl, rfl, edge⟩)
    · exact fun i j edge => .rel _ _ (.inl (.rel _ _ (.inr ⟨i, j, rfl, rfl, edge⟩)))
  ext v w
  exact ⟨exchange left right leftEdges rightEdges v w, exchange right left rightEdges leftEdges v w⟩

/-- After one seam has been added, its components missing both the final boundary
and the other seam are already internal. Add the remaining internal components on
the compressed partition of the other seam and the final boundary. -/
theorem internalComponentCount_twoAttachments {A L R V : Type}
    [Finite A] [Finite R] [Finite V] (s : Setoid V) (left : L → V) (right : R → V)
    (leftEdges : L → L → Prop) (rightEdges : R → R → Prop) (boundary : A → V) :
    Nat.card (InternalComponents (closeSetoid (closeSetoid s left leftEdges) right rightEdges) boundary) =
      Nat.card (InternalComponents (closeSetoid s left leftEdges) (Sum.elim right boundary)) +
        Nat.card (InternalComponents (closedBoundarySetoid (closeSetoid s left leftEdges)
          (Sum.elim right boundary) (attached Sum.inl rightEdges)) Sum.inr) := by
  simpa only [closeSetoid_extend, show Sum.elim right boundary ∘ Sum.inr = boundary from rfl,
    show Sum.elim right boundary ∘ Sum.inl = right from rfl] using
      (internalComponentCount_compress (closeSetoid s left leftEdges) (Sum.elim right boundary)
        (attached Sum.inl rightEdges) Sum.inr)

/-- The sum of the internal components counted at the two successive compressions
is independent of which seam was glued first, even for an empty final boundary. -/
theorem internalComponentCount_attachment_order {A L R V : Type}
    [Finite A] [Finite L] [Finite R] [Finite V] (s : Setoid V) (left : L → V) (right : R → V)
    (leftEdges : L → L → Prop) (rightEdges : R → R → Prop) (boundary : A → V) :
    Nat.card (InternalComponents (closeSetoid s left leftEdges) (Sum.elim right boundary)) +
      Nat.card (InternalComponents (closedBoundarySetoid (closeSetoid s left leftEdges)
        (Sum.elim right boundary) (attached Sum.inl rightEdges)) Sum.inr) =
    Nat.card (InternalComponents (closeSetoid s right rightEdges) (Sum.elim left boundary)) +
      Nat.card (InternalComponents (closedBoundarySetoid (closeSetoid s right rightEdges)
        (Sum.elim left boundary) (attached Sum.inl leftEdges)) Sum.inr) := by
  rw [← internalComponentCount_twoAttachments s left right leftEdges rightEdges boundary,
    ← internalComponentCount_twoAttachments s right left rightEdges leftEdges boundary,
    closeSetoid_comm]

private theorem boundary_twoAttachments {A L R V : Type} (s : Setoid V)
    (left : L → V) (right : R → V) (leftEdges : L → L → Prop) (rightEdges : R → R → Prop)
    (boundary : A → V) :
    Setoid.comap boundary (closeSetoid (closeSetoid s left leftEdges) right rightEdges) =
      Setoid.comap Sum.inr (closedBoundarySetoid (closeSetoid s left leftEdges)
        (Sum.elim right boundary) (attached Sum.inl rightEdges)) := by
  rw [compress_eq_comap, closeSetoid_extend]
  rfl

/-- The compressed final boundary relation is unchanged by the order of seam
attachment and compression. This identifies the final open paths as well as the
separately counted internal components. -/
theorem boundarySetoid_attachment_order {A L R V : Type} (s : Setoid V)
    (left : L → V) (right : R → V) (leftEdges : L → L → Prop) (rightEdges : R → R → Prop)
    (boundary : A → V) :
    Setoid.comap Sum.inr (closedBoundarySetoid (closeSetoid s left leftEdges)
      (Sum.elim right boundary) (attached Sum.inl rightEdges)) =
    Setoid.comap Sum.inr (closedBoundarySetoid (closeSetoid s right rightEdges)
      (Sum.elim left boundary) (attached Sum.inl leftEdges)) := by
  rw [← boundary_twoAttachments s left right leftEdges rightEdges boundary,
    ← boundary_twoAttachments s right left rightEdges leftEdges boundary, closeSetoid_comm]

private def sumSetoid {U V : Type} (s : Setoid U) (t : Setoid V) : Setoid (U ⊕ V) where
  r
    | .inl u, .inl v => s.r u v
    | .inr u, .inr v => t.r u v
    | _, _ => False
  iseqv := by
    refine ⟨?_, ?_, ?_⟩
    · rintro (u | u)
      · exact s.refl u
      · exact t.refl u
    · rintro (u | u) (v | v) h
      · exact s.symm h
      · exact False.elim h
      · exact False.elim h
      · exact t.symm h
    · rintro (u | u) (v | v) (w | w) uv vw
      all_goals first | exact s.trans uv vw | exact t.trans uv vw | exact False.elim uv | exact False.elim vw

private def sumComponents_equiv {U V : Type} (s : Setoid U) (t : Setoid V) :
    Quotient (sumSetoid s t) ≃ Quotient s ⊕ Quotient t := by
  let split : Quotient (sumSetoid s t) → Quotient s ⊕ Quotient t :=
    Quotient.lift (Sum.map (Quotient.mk s) (Quotient.mk t)) (by
      rintro (u | u) (v | v) h
      · exact congrArg Sum.inl (Quotient.sound h)
      · exact False.elim h
      · exact False.elim h
      · exact congrArg Sum.inr (Quotient.sound h))
  let merge : Quotient s ⊕ Quotient t → Quotient (sumSetoid s t) :=
    Sum.elim (Quotient.lift (Quotient.mk _ ∘ Sum.inl) (fun _ _ h => Quotient.sound h))
      (Quotient.lift (Quotient.mk _ ∘ Sum.inr) (fun _ _ h => Quotient.sound h))
  refine ⟨split, merge, ?_, ?_⟩
  · intro q
    induction q using Quotient.inductionOn with
    | _ v => cases v <;> rfl
  · rintro (q | q) <;> induction q using Quotient.inductionOn <;> rfl

private theorem comap_sumSetoid {A B U V : Type} (s : Setoid U) (t : Setoid V)
    (left : A → U) (right : B → V) :
    Setoid.comap (Sum.map left right) (sumSetoid s t) =
      sumSetoid (Setoid.comap left s) (Setoid.comap right t) := by
  ext x y
  cases x <;> cases y <;> rfl

private theorem internal_sum {A B U V : Type} [Finite A] [Finite B] [Finite U] [Finite V]
    (s : Setoid U) (t : Setoid V) (left : A → U) (right : B → V) :
    Nat.card (InternalComponents (sumSetoid s t) (Sum.map left right)) =
      Nat.card (InternalComponents s left) + Nat.card (InternalComponents t right) := by
  have sum := componentCount_eq_internal_add_boundary (sumSetoid s t) (Sum.map left right)
  have upper := componentCount_eq_internal_add_boundary s left
  have lower := componentCount_eq_internal_add_boundary t right
  rw [comap_sumSetoid, Nat.card_congr (sumComponents_equiv s t), Nat.card_sum,
    Nat.card_congr (sumComponents_equiv (Setoid.comap left s) (Setoid.comap right t)), Nat.card_sum] at sum
  omega

/-- Retaining every vertex leaves no component disjoint from the retained set. -/
theorem internal_id {V : Type} (s : Setoid V) :
    Nat.card (InternalComponents s id) = 0 := by
  letI : IsEmpty (InternalComponents s id) := ⟨fun c => by
    obtain ⟨v, equals⟩ := Quotient.exists_rep c.val
    exact c.property ⟨v, equals⟩⟩
  exact Nat.card_of_isEmpty

private theorem close_id_stack {m n k : Nat} (upper : Tangle.BoundaryMatching (m + n))
    (lower : Tangle.BoundaryMatching (n + k)) :
    closeSetoid (sumSetoid (matchingSetoid upper) (matchingSetoid lower)) id
      (fun v w => seamMate v = some w) = stackSetoid upper lower := by
  have matchingStep (v w : StackVertex m n k) (h : (sumSetoid (matchingSetoid upper)
      (matchingSetoid lower)).r v w) : (stackSetoid upper lower).r v w := by
    cases v <;> cases w
    · rcases h with rfl | matched
      · exact (stackSetoid upper lower).refl _
      · exact .rel _ _ (.inl (congrArg Sum.inl matched))
    · exact False.elim h
    · exact False.elim h
    · rcases h with rfl | matched
      · exact (stackSetoid upper lower).refl _
      · exact .rel _ _ (.inl (congrArg Sum.inr matched))
  ext v w
  constructor
  · exact closeSetoid_rel_induction _ _ id _ matchingStep (fun a b h => .rel a b (.inr h))
  · intro related
    change Relation.EqvGen (fun a b => stackPartner upper lower a = b ∨ seamMate a = some b) v w at related
    let glued := closeSetoid (sumSetoid (matchingSetoid upper) (matchingSetoid lower)) id
      (fun v w => seamMate v = some w)
    change glued.r v w
    apply glued.iseqv.eqvGen_iff.mp (Relation.EqvGen.mono ?_ related)
    rintro a b (rfl | seam)
    · apply Relation.EqvGen.rel
      apply Or.inl
      cases a
      · exact .inr rfl
      · exact .inr rfl
    · exact .rel a b (.inr ⟨a, b, rfl, rfl, seam⟩)

private theorem closeBoundary_eq_close_id {B V : Type} (s : Setoid V) (boundary : B → V)
    (edges : B → B → Prop) :
    closedBoundarySetoid s boundary edges = closeSetoid (Setoid.comap boundary s) id edges := by
  ext u v
  exact (closeSetoid_boundary_iff (Setoid.comap boundary s) id edges u v).symm

open Tangle

private theorem exact_eq_matching {n : Nat} (s : Setoid (Fin n)) (p : BoundaryMatching n)
    (exact : RepresentsBoundary s p) : s = matchingSetoid p := by
  ext i j
  exact exact i j

private theorem compressStack_eq {U V : Type} {m n k : Nat} (s : Setoid U) (t : Setoid V)
    (ub : Fin (m + n) → U) (lb : Fin (n + k) → V)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (hu : Setoid.comap ub s = matchingSetoid upper) (hl : Setoid.comap lb t = matchingSetoid lower) :
    closedBoundarySetoid (sumSetoid s t) (Sum.map ub lb) (fun v w => seamMate v = some w) =
      stackSetoid upper lower := by
  rw [closeBoundary_eq_close_id, comap_sumSetoid, hu, hl, close_id_stack]

/-- Join two clusters at their interface, retaining every vertex in both clusters. -/
def rawStack {U V : Type} {m n k : Nat} (s : Setoid U) (t : Setoid V)
    (ub : Fin (m + n) → U) (lb : Fin (n + k) → V) : Setoid (U ⊕ V) :=
  closeSetoid (sumSetoid s t) (Sum.map ub lb) (fun v w => seamMate v = some w)

/-- Compressing each input cluster to its exact matching preserves the joint exterior paths. -/
theorem rawStack_boundary_eq {U V : Type} {m n k : Nat} (s : Setoid U) (t : Setoid V)
    (ub : Fin (m + n) → U) (lb : Fin (n + k) → V)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (hu : Setoid.comap ub s = matchingSetoid upper) (hl : Setoid.comap lb t = matchingSetoid lower) :
    Setoid.comap (Sum.map ub lb ∘ outer) (rawStack s t ub lb) = boundarySetoid upper lower := by
  have same := compressStack_eq s t ub lb upper lower hu hl
  rw [compress_eq_comap] at same
  change Setoid.comap (Sum.map ub lb) (rawStack s t ub lb) = stackSetoid upper lower at same
  change Setoid.comap outer (Setoid.comap (Sum.map ub lb) (rawStack s t ub lb)) =
    Setoid.comap outer (stackSetoid upper lower)
  rw [same]

/-- The internal circles of a raw stack split into the two preexisting counts and the new seam count. -/
theorem rawStack_internal_eq {U V : Type} [Finite U] [Finite V] {m n k : Nat}
    (s : Setoid U) (t : Setoid V) (ub : Fin (m + n) → U) (lb : Fin (n + k) → V)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (hu : Setoid.comap ub s = matchingSetoid upper) (hl : Setoid.comap lb t = matchingSetoid lower) :
    Nat.card (InternalComponents (rawStack s t ub lb) (Sum.map ub lb ∘ outer)) =
      Nat.card (InternalComponents s ub) + Nat.card (InternalComponents t lb) +
        Nat.card (InternalComponents (stackSetoid upper lower) outer) := by
  unfold rawStack
  rw [internalComponentCount_compress, compressStack_eq s t ub lb upper lower hu hl, internal_sum]

/-- For three stacked layers, add the first seam using the full upper and middle
vertices. Then attach the lowest layer across the upper cluster's retained ends. -/
def leftTripleSetoid {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l)) :
    Setoid (StackVertex m n k ⊕ Fin (k + l)) :=
  closeSetoid (sumSetoid (stackSetoid upper middle) (matchingSetoid lower)) (Sum.map outer id)
    (fun v w => seamMate v = some w)

private theorem leftTriple_compress {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (m + k))
    (exact : RepresentsBoundary (boundarySetoid upper middle) compressed) :
    closedBoundarySetoid (sumSetoid (stackSetoid upper middle) (matchingSetoid lower))
      (Sum.map (outer (m := m) (n := n) (k := k)) (id : Fin (k + l) → Fin (k + l)))
      (fun v w => seamMate v = some w) = stackSetoid compressed lower := by
  exact compressStack_eq _ _ _ _ compressed lower
    (exact_eq_matching (boundarySetoid upper middle) compressed exact) (by ext i j; rfl)

/-- Replacing the upper two layers by their exact exposed matching leaves the
final top-to-bottom boundary connectivity unchanged. -/
theorem leftTriple_boundary_eq {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (m + k))
    (exact : RepresentsBoundary (boundarySetoid upper middle) compressed) :
    Setoid.comap (Sum.map outer id ∘ outer) (leftTripleSetoid upper middle lower) =
      boundarySetoid compressed lower := by
  have same := leftTriple_compress upper middle lower compressed exact
  rw [compress_eq_comap] at same
  change Setoid.comap (Sum.map outer id ∘ outer) (leftTripleSetoid upper middle lower) =
    Setoid.comap outer (stackSetoid compressed lower)
  rw [← same]
  rfl

/-- Replacing the upper pair by its exact exposed matching splits the discarded
circles into those from the first and second stack, with no positivity restriction. -/
theorem leftTriple_internal_eq {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (m + k))
    (exact : RepresentsBoundary (boundarySetoid upper middle) compressed) :
    Nat.card (InternalComponents (leftTripleSetoid upper middle lower) (Sum.map outer id ∘ outer)) =
      Nat.card (InternalComponents (stackSetoid upper middle) outer) +
        Nat.card (InternalComponents (stackSetoid compressed lower) outer) := by
  unfold leftTripleSetoid
  rw [internalComponentCount_compress, leftTriple_compress upper middle lower compressed exact,
    internal_sum, internal_id, add_zero]

/-- For three stacked layers, add the second seam using the full middle and lower
vertices. Then attach the highest layer across the lower cluster's retained ends. -/
def rightTripleSetoid {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l)) :
    Setoid (Fin (m + n) ⊕ StackVertex n k l) :=
  closeSetoid (sumSetoid (matchingSetoid upper) (stackSetoid middle lower)) (Sum.map id outer)
    (fun v w => seamMate v = some w)

private theorem rightTriple_compress {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (n + l))
    (exact : RepresentsBoundary (boundarySetoid middle lower) compressed) :
    closedBoundarySetoid (sumSetoid (matchingSetoid upper) (stackSetoid middle lower))
      (Sum.map (id : Fin (m + n) → Fin (m + n)) (outer (m := n) (n := k) (k := l)))
      (fun v w => seamMate v = some w) = stackSetoid upper compressed :=
  compressStack_eq _ _ _ _ upper compressed (by ext i j; rfl)
    (exact_eq_matching (boundarySetoid middle lower) compressed exact)

/-- Replacing the bottom two layers by their exact exposed matching leaves the
final top-to-bottom boundary connectivity unchanged. -/
theorem rightTriple_boundary_eq {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (n + l))
    (exact : RepresentsBoundary (boundarySetoid middle lower) compressed) :
    Setoid.comap (Sum.map id outer ∘ outer) (rightTripleSetoid upper middle lower) =
      boundarySetoid upper compressed := by
  have same := rightTriple_compress upper middle lower compressed exact
  rw [compress_eq_comap] at same
  change Setoid.comap (Sum.map id outer ∘ outer) (rightTripleSetoid upper middle lower) =
    Setoid.comap outer (stackSetoid upper compressed)
  rw [← same]
  rfl

/-- Replacing the bottom pair by its exact exposed matching splits the discarded
circles into those from the initial pair and those created by gluing the top layer. -/
theorem rightTriple_internal_eq {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (compressed : BoundaryMatching (n + l))
    (exact : RepresentsBoundary (boundarySetoid middle lower) compressed) :
    Nat.card (InternalComponents (rightTripleSetoid upper middle lower) (Sum.map id outer ∘ outer)) =
      Nat.card (InternalComponents (stackSetoid middle lower) outer) +
        Nat.card (InternalComponents (stackSetoid upper compressed) outer) := by
  unfold rightTripleSetoid
  rw [internalComponentCount_compress, rightTriple_compress upper middle lower compressed exact,
    internal_sum, internal_id, zero_add]

private theorem sumSetoid_close_left {B U V : Type} (s : Setoid U) (t : Setoid V)
    (boundary : B → U) (edges : B → B → Prop) :
    sumSetoid (closeSetoid s boundary edges) t =
      closeSetoid (sumSetoid s t) (Sum.inl ∘ boundary) edges := by
  let combined := closeSetoid (sumSetoid s t) (Sum.inl ∘ boundary) edges
  ext v w
  constructor
  · intro h
    cases v <;> cases w
    · exact closeSetoid_rel_induction s (Setoid.comap Sum.inl combined) boundary edges
        (fun a b edge => show combined.r (.inl a) (.inl b) from .rel _ _ (.inl edge))
        (fun a b edge => show combined.r (.inl (boundary a)) (.inl (boundary b)) from
          .rel _ _ (.inr ⟨a, b, rfl, rfl, edge⟩)) h
    · exact False.elim h
    · exact False.elim h
    · exact .rel _ _ (.inl h)
  · apply closeSetoid_rel_induction _ _ _ _
    · rintro (a | a) (b | b) h
      · exact .rel _ _ (.inl h)
      · exact h
      · exact h
      · exact h
    · exact fun a b edge => .rel _ _ (.inr ⟨a, b, rfl, rfl, edge⟩)

private theorem sumSetoid_close_right {B U V : Type} (s : Setoid U) (t : Setoid V)
    (boundary : B → V) (edges : B → B → Prop) :
    sumSetoid s (closeSetoid t boundary edges) =
      closeSetoid (sumSetoid s t) (Sum.inr ∘ boundary) edges := by
  let combined := closeSetoid (sumSetoid s t) (Sum.inr ∘ boundary) edges
  ext v w
  constructor
  · intro h
    cases v <;> cases w
    · exact .rel _ _ (.inl h)
    · exact False.elim h
    · exact False.elim h
    · exact closeSetoid_rel_induction t (Setoid.comap Sum.inr combined) boundary edges
        (fun a b edge => show combined.r (.inr a) (.inr b) from .rel _ _ (.inl edge))
        (fun a b edge => show combined.r (.inr (boundary a)) (.inr (boundary b)) from
          .rel _ _ (.inr ⟨a, b, rfl, rfl, edge⟩)) h
  · apply closeSetoid_rel_induction _ _ _ _
    · rintro (a | a) (b | b) h
      · exact h
      · exact h
      · exact h
      · exact .rel _ _ (.inl h)
    · exact fun a b edge => .rel _ _ (.inr ⟨a, b, rfl, rfl, edge⟩)

private def seamEdges {n : Nat} : (Fin n ⊕ Fin n) → (Fin n ⊕ Fin n) → Prop
  | .inl i, .inr j | .inr i, .inl j => i = j
  | _, _ => False

private def seamIndex {m n k : Nat} : (Fin n ⊕ Fin n) → StackVertex m n k :=
  Sum.elim seamUpper seamLower

private theorem seam_edges {m n k : Nat} :
    (fun v w : StackVertex m n k => seamMate v = some w) = attached seamIndex seamEdges := by
  funext v w
  apply propext
  constructor
  · intro h
    obtain ⟨i, ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩⟩ := (seamMate_some_iff v w).mp h
    · exact ⟨.inl i, .inr i, rfl, rfl, rfl⟩
    · exact ⟨.inr i, .inl i, rfl, rfl, rfl⟩
  · rintro ⟨(i | i), (j | j), rfl, rfl, h⟩
    · exact False.elim h
    · change i = j at h
      subst j
      exact seamMate_seamUpper i
    · change i = j at h
      subst j
      exact seamMate_seamLower i
    · exact False.elim h

private theorem closeSeam_eq {V : Type} {m n k : Nat} (s : Setoid V)
    (attach : StackVertex m n k → V) :
    closeSetoid s attach (fun v w => seamMate v = some w) =
      closeSetoid s (attach ∘ seamIndex) seamEdges := by
  rw [seam_edges, closeSetoid_extend]

private theorem closeSetoid_relabel {B U V : Type} (e : U ≃ V) (s : Setoid V)
    (boundary : B → U) (edges : B → B → Prop) :
    closeSetoid (Setoid.comap e s) boundary edges =
      Setoid.comap e (closeSetoid s (e ∘ boundary) edges) := by
  let local' := closeSetoid (Setoid.comap e s) boundary edges
  let image := closeSetoid s (e ∘ boundary) edges
  ext u v
  constructor
  · exact closeSetoid_rel_induction (Setoid.comap e s) (Setoid.comap e image) boundary edges
      (fun a b h => show image.r (e a) (e b) from .rel _ _ (.inl h))
      (fun a b h => show image.r (e (boundary a)) (e (boundary b)) from
        .rel _ _ (.inr ⟨a, b, rfl, rfl, h⟩))
  · intro h
    change image.r (e u) (e v) at h
    have step := closeSetoid_rel_induction s (Setoid.comap e.symm local') (e ∘ boundary) edges ?_ ?_ h
    · change local'.r (e.symm (e u)) (e.symm (e v)) at step
      simpa only [e.symm_apply_apply] using step
    · intro a b h
      change local'.r (e.symm a) (e.symm b)
      exact .rel _ _ (.inl (by change s.r (e (e.symm a)) (e (e.symm b)); simpa only [e.apply_symm_apply]))
    · intro a b h
      change local'.r (e.symm (e (boundary a))) (e.symm (e (boundary b)))
      simpa only [e.symm_apply_apply] using
        (show local'.r (boundary a) (boundary b) from .rel _ _ (.inr ⟨a, b, rfl, rfl, h⟩))

private theorem sumSetoid_assoc {U V W : Type} (s : Setoid U) (t : Setoid V) (r : Setoid W) :
    sumSetoid (sumSetoid s t) r = Setoid.comap (Equiv.sumAssoc U V W) (sumSetoid s (sumSetoid t r)) := by
  ext x y
  rcases x with (x | x) | x <;> rcases y with (y | y) | y <;> rfl

private theorem upperSeam_assoc (m n k l : Nat) :
    Equiv.sumAssoc (Fin (m + n)) (Fin (n + k)) (Fin (k + l)) ∘ Sum.inl ∘ (@seamIndex m n k) =
      Sum.map id (@outer n k l) ∘ (@seamIndex m n l) := by
  funext i
  cases i <;> simp [Function.comp_def, seamIndex, seamUpper, seamLower, outer]

private theorem lowerSeam_assoc (m n k l : Nat) :
    Equiv.sumAssoc (Fin (m + n)) (Fin (n + k)) (Fin (k + l)) ∘
      Sum.map (@outer m n k) id ∘ (@seamIndex m k l) = Sum.inr ∘ (@seamIndex n k l) := by
  funext i
  cases i <;> simp [Function.comp_def, seamIndex, seamUpper, seamLower, outer, Fin.addCases_right]

private theorem tripleOuter_assoc (m n k l : Nat) :
    Equiv.sumAssoc (Fin (m + n)) (Fin (n + k)) (Fin (k + l)) ∘ Sum.map (@outer m n k) id ∘ (@outer m k l) =
      Sum.map id (@outer n k l) ∘ (@outer m n l) := by
  funext i
  refine Fin.addCases (fun top => ?_) (fun bottom => ?_) i
  · simp [Function.comp_def, outer]
  · simp [Function.comp_def, outer, Fin.addCases_right]

/-- The unreduced three-layer stacks differ only by reassociation of their three
vertex sets. Both graphs attach the same two ordered seams to the same matchings. -/
theorem tripleSetoid_assoc {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l)) :
    leftTripleSetoid upper middle lower =
      Setoid.comap (Equiv.sumAssoc _ _ _) (rightTripleSetoid upper middle lower) := by
  have leftForm : leftTripleSetoid upper middle lower =
      closeSetoid (closeSetoid (sumSetoid (sumSetoid (matchingSetoid upper) (matchingSetoid middle))
        (matchingSetoid lower)) (Sum.inl ∘ (@seamIndex m n k)) seamEdges)
        (Sum.map (@outer m n k) id ∘ (@seamIndex m k l)) seamEdges := by
    rw [leftTripleSetoid, ← close_id_stack upper middle, sumSetoid_close_left, closeSeam_eq, closeSeam_eq]
    rfl
  have rightForm : rightTripleSetoid upper middle lower =
      closeSetoid (closeSetoid (sumSetoid (matchingSetoid upper) (sumSetoid (matchingSetoid middle)
        (matchingSetoid lower))) (Sum.inr ∘ (@seamIndex n k l)) seamEdges)
        (Sum.map id (@outer n k l) ∘ (@seamIndex m n l)) seamEdges := by
    rw [rightTripleSetoid, ← close_id_stack middle lower, sumSetoid_close_right, closeSeam_eq, closeSeam_eq]
    rfl
  rw [leftForm, rightForm, ← upperSeam_assoc m n k l, ← lowerSeam_assoc m n k l,
    ← closeSetoid_relabel, ← closeSetoid_relabel, ← sumSetoid_assoc, closeSetoid_comm]

private theorem internal_relabel {A U V : Type} [Finite A] [Finite U] [Finite V]
    (e : U ≃ V) (s : Setoid V) (boundary : A → U) :
    Nat.card (InternalComponents (Setoid.comap e s) boundary) =
      Nat.card (InternalComponents s (e ∘ boundary)) := by
  have sameCount : Nat.card (Quotient (Setoid.comap e s)) = Nat.card (Quotient s) :=
    Nat.card_congr (Quotient.congr e (fun _ _ => Iff.rfl))
  have original := componentCount_eq_internal_add_boundary (Setoid.comap e s) boundary
  have image := componentCount_eq_internal_add_boundary s (e ∘ boundary)
  change Nat.card (Quotient (Setoid.comap e s)) =
    Nat.card (InternalComponents (Setoid.comap e s) boundary) + Nat.card (Quotient (Setoid.comap (e ∘ boundary) s))
    at original
  omega

/-- If the two intermediate matchings represent their induced boundary paths,
both parenthesizations give the same final open connectivity. -/
theorem stack_boundary_assoc {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (upperMiddle : BoundaryMatching (m + k)) (middleLower : BoundaryMatching (n + l))
    (leftExact : RepresentsBoundary (boundarySetoid upper middle) upperMiddle)
    (rightExact : RepresentsBoundary (boundarySetoid middle lower) middleLower) :
    boundarySetoid upperMiddle lower = boundarySetoid upper middleLower := by
  rw [← leftTriple_boundary_eq upper middle lower upperMiddle leftExact,
    ← rightTriple_boundary_eq upper middle lower middleLower rightExact, tripleSetoid_assoc]
  change Setoid.comap (Equiv.sumAssoc _ _ _ ∘ Sum.map outer id ∘ outer) (rightTripleSetoid upper middle lower) = _
  rw [tripleOuter_assoc]

/-- Circles discarded by either parenthesization accumulate to the same number.
The intermediate matchings must represent the corresponding boundary paths. -/
theorem stack_internalCount_assoc {m n k l : Nat} (upper : BoundaryMatching (m + n))
    (middle : BoundaryMatching (n + k)) (lower : BoundaryMatching (k + l))
    (upperMiddle : BoundaryMatching (m + k)) (middleLower : BoundaryMatching (n + l))
    (leftExact : RepresentsBoundary (boundarySetoid upper middle) upperMiddle)
    (rightExact : RepresentsBoundary (boundarySetoid middle lower) middleLower) :
    Nat.card (InternalComponents (stackSetoid upper middle) outer) +
      Nat.card (InternalComponents (stackSetoid upperMiddle lower) outer) =
    Nat.card (InternalComponents (stackSetoid middle lower) outer) +
      Nat.card (InternalComponents (stackSetoid upper middleLower) outer) := by
  rw [← leftTriple_internal_eq upper middle lower upperMiddle leftExact,
    ← rightTriple_internal_eq upper middle lower middleLower rightExact, tripleSetoid_assoc,
    internal_relabel, tripleOuter_assoc]

end KnotLab.Gluing
`;export{e as default};