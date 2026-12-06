var e=`import KnotLab.Gluing
import Mathlib.Combinatorics.SimpleGraph.Acyclic
import Mathlib.Combinatorics.SimpleGraph.DegreeSum

/-! # Boundary ends of open stack components
The matching and seam edges form a simple graph. A component with an exposed
endpoint has two of them: the connected edge lower bound gives at most two,
and the degree-sum parity condition rules out one.
-/

namespace KnotLab.Gluing

open Tangle
open scoped BigOperators

/-- A seam edge joins the upper and lower copies of a single column, in either direction. -/
theorem seamMate_some_iff {m n k : Nat} (v w : StackVertex m n k) :
    seamMate v = some w ↔ ∃ i : Fin n,
      (v = seamUpper i ∧ w = seamLower i) ∨ (v = seamLower i ∧ w = seamUpper i) := by
  constructor
  · cases v with
    | inl v =>
      refine Fin.addCases (fun a h => ?_) (fun b h => ?_) v
      · simp [seamMate] at h
      · have hw : seamLower b.rev = w := Option.some.inj (by simpa [seamMate, Fin.addCases_right] using h)
        exact ⟨b.rev, Or.inl ⟨by simp [seamUpper], hw.symm⟩⟩
    | inr v =>
      refine Fin.addCases (fun a h => ?_) (fun b h => ?_) v
      · have hw : seamUpper a = w := Option.some.inj (by simpa [seamMate] using h)
        exact ⟨a, Or.inr ⟨rfl, hw.symm⟩⟩
      · simp [seamMate, Fin.addCases_right] at h
  · rintro ⟨i, ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩⟩ <;> simp

private theorem stackPartner_involutive {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Function.Involutive (stackPartner upper lower) := by
  intro v
  cases v with
  | inl i => exact congrArg Sum.inl (upper.involutive i)
  | inr j => exact congrArg Sum.inr (lower.involutive j)

/-- The finite undirected graph of a vertical gluing before closure. -/
def stackGraph {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : SimpleGraph (StackVertex m n k) where
  Adj v w := stackPartner upper lower v = w ∨ seamMate v = some w
  symm := by
    intro v w h
    rcases h with h | h
    · exact Or.inl (h ▸ stackPartner_involutive upper lower v)
    · obtain ⟨i, h | h⟩ := (seamMate_some_iff v w).mp h
      exact Or.inr ((seamMate_some_iff w v).mpr ⟨i, Or.inr h.symm⟩)
      exact Or.inr ((seamMate_some_iff w v).mpr ⟨i, Or.inl h.symm⟩)
  loopless := by
    intro v h
    rcases h with h | h
    · cases v with
      | inl i => exact upper.fixedPointFree i (Sum.inl.inj h)
      | inr j => exact lower.fixedPointFree j (Sum.inr.inj h)
    · obtain ⟨i, h | h⟩ := (seamMate_some_iff v v).mp h
      · have e := h.1.symm.trans h.2
        simp [seamUpper, seamLower] at e
      · have e := h.1.symm.trans h.2
        simp [seamUpper, seamLower] at e

instance {m n k : Nat} (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k)) :
    DecidableRel (stackGraph upper lower).Adj := fun v w =>
  inferInstanceAs (Decidable (stackPartner upper lower v = w ∨ seamMate v = some w))

/-- Reachability in the graph agrees with the \`stackSetoid\` used in closure compression. -/
theorem stackGraph_reachable_iff {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v w : StackVertex m n k) :
    (stackGraph upper lower).Reachable v w ↔ (stackSetoid upper lower).r v w := by
  change (stackGraph upper lower).Reachable v w ↔ Relation.EqvGen (stackGraph upper lower).Adj v w
  constructor
  · rw [SimpleGraph.reachable_iff_reflTransGen]
    intro h
    induction h with
    | refl => exact .refl _
    | tail _ hadj ih => exact .trans _ _ _ ih (.rel _ _ hadj)
  · intro h
    induction h with
    | rel _ _ hadj => exact SimpleGraph.Adj.reachable hadj
    | refl v => exact SimpleGraph.Reachable.refl v
    | symm _ _ _ ih => exact ih.symm
    | trans _ _ _ _ _ ih₁ ih₂ => exact ih₁.trans ih₂

/-- Graph degree agrees with the directly counted stack degree. -/
theorem stackGraph_degree {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v : StackVertex m n k) :
    (stackGraph upper lower).degree v = stackDegree upper lower v := by
  classical
  rw [SimpleGraph.degree, stackDegree]
  congr 1
  ext w
  simp [stackGraph]

/-- A finite connected graph with degree one on its exposed vertices and degree two elsewhere has
two exposed vertices whenever it has any. -/
theorem connected_exposed_count {V : Type} [Fintype V] (G : SimpleGraph V) [DecidableRel G.Adj]
    (connected : G.Connected) (exposed : V → Prop) [DecidablePred exposed]
    (deg : ∀ v, G.degree v = if exposed v then 1 else 2) (v : V) (visible : exposed v) :
    Nat.card {w // exposed w} = 2 := by
  classical
  let ends := Finset.univ.filter exposed
  have positive : 0 < ends.card := Finset.card_pos.mpr ⟨v, by simp [ends, visible]⟩
  have oddEnds : (Finset.univ.filter fun w => Odd (G.degree w)) = ends := by
    ext w
    simp only [ends, Finset.mem_filter, Finset.mem_univ, true_and, deg w]
    by_cases h : exposed w <;> simp [h]
  have even : Even ends.card := by
    rw [← oddEnds]
    exact G.even_card_odd_degree_vertices
  have indicator : (∑ w : V, if exposed w then 1 else 0) = ends.card := by
    rw [← Finset.sum_filter]
    simp [ends]
  have degreeSum : (∑ w, G.degree w) + ends.card = 2 * Fintype.card V := by
    rw [← indicator, ← Finset.sum_add_distrib]
    calc
      _ = ∑ _w : V, (2 : Nat) := by
        apply Finset.sum_congr rfl
        intro w _
        rw [deg]
        by_cases h : exposed w <;> simp [h]
      _ = _ := by simp [mul_comm]
  have edgeLower : Fintype.card V ≤ G.edgeFinset.card + 1 := by
    simpa [Nat.card_eq_fintype_card, ← SimpleGraph.edgeFinset_card] using
      connected.card_vert_le_card_edgeSet_add_one
  rw [G.sum_degrees_eq_twice_card_edges] at degreeSum
  rw [Nat.card_eq_fintype_card, Fintype.card_subtype]
  change ends.card = 2
  obtain ⟨k, hk⟩ := even
  omega

private noncomputable def endsEquiv {B V : Type} (map : B → V) (inj : Function.Injective map)
    (component : Set V) : {i // map i ∈ component} ≃ {v : component // v.val ∈ Set.range map} :=
  Equiv.ofBijective (fun i => ⟨⟨map i, i.property⟩, ⟨i, rfl⟩⟩) (by
    constructor
    · intro i j h
      exact Subtype.ext (inj (congrArg (fun v : {v : component // v.val ∈ Set.range map} => v.val.val) h))
    · intro v
      obtain ⟨i, hi⟩ := v.property
      exact ⟨⟨i, hi ▸ v.val.property⟩, Subtype.ext (Subtype.ext hi)⟩)

/-- Each class of the induced exterior partition has exactly two distinct boundary endpoints. -/
theorem boundaryClass_card_eq_two {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i : Fin (m + k)) :
    Nat.card {j // (boundarySetoid upper lower).r i j} = 2 := by
  classical
  let G := stackGraph upper lower
  let c := G.connectedComponentMk (outer i)
  letI : Fintype c := Fintype.ofFinite c
  letI : DecidableRel c.toSimpleGraph.Adj := inferInstanceAs (DecidableRel (G.induce c.supp).Adj)
  have comp : ∀ j : Fin (m + k), (boundarySetoid upper lower).r i j ↔ outer j ∈ c.supp := by
    intro j
    rw [SimpleGraph.ConnectedComponent.mem_supp_iff]
    change (stackSetoid upper lower).r (outer i) (outer j) ↔ G.connectedComponentMk (outer j) =
      G.connectedComponentMk (outer i)
    rw [SimpleGraph.ConnectedComponent.eq, SimpleGraph.reachable_comm]
    exact (stackGraph_reachable_iff upper lower (outer i) (outer j)).symm
  let exposed : c → Prop := fun v => v.val ∈ Set.range (@outer m n k)
  have degree : ∀ v : c, c.toSimpleGraph.degree v = if exposed v then 1 else 2 := by
    intro v
    have neighbors : G.neighborSet v ⊆ c.supp := fun _ h => c.mem_supp_of_adj_mem_supp v.property h
    calc
      c.toSimpleGraph.degree v = Fintype.card (c.toSimpleGraph.neighborSet v) :=
        (SimpleGraph.card_neighborSet_eq_degree _ _).symm
      _ = Fintype.card (G.neighborSet v.val) := Fintype.card_congr
        { toFun := fun w => ⟨w.val.val, w.property⟩
          invFun := fun w => ⟨⟨w.val, neighbors w.property⟩, w.property⟩
          left_inv := fun _ => rfl
          right_inv := fun _ => rfl }
      _ = G.degree v.val := SimpleGraph.card_neighborSet_eq_degree _ _
      _ = _ := (stackGraph_degree upper lower v.val).trans (stackDegree_eq upper lower v.val)
  let toEnds : {j // (boundarySetoid upper lower).r i j} ≃ {v : c // exposed v} :=
    (Equiv.subtypeEquivRight comp).trans (endsEquiv outer outer_injective c.supp)
  rw [Nat.card_congr toEnds]
  exact connected_exposed_count c.toSimpleGraph c.connected_toSimpleGraph exposed degree
    ⟨outer i, rfl⟩ ⟨i, rfl⟩

/-- A boundary endpoint is connected to a unique other exposed endpoint. -/
theorem boundaryMate_existsUnique {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i : Fin (m + k)) :
    ∃! j, (boundarySetoid upper lower).r i j ∧ j ≠ i := by
  let s := boundarySetoid upper lower
  let first : {j // s.r i j} := ⟨i, s.refl i⟩
  obtain ⟨partner, different, unique⟩ :=
    (Nat.card_eq_two_iff' first).mp (boundaryClass_card_eq_two upper lower i)
  refine ⟨partner.val, ⟨partner.property, fun equal => different (Subtype.ext equal)⟩, ?_⟩
  intro j hj
  exact congrArg Subtype.val (unique (⟨j, hj.1⟩ : {j // s.r i j})
    (fun equal => hj.2 (congrArg Subtype.val equal)))

/-- Read off the other endpoint of each open component. -/
noncomputable def exteriorPartner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i : Fin (m + k)) : Fin (m + k) :=
  Classical.choose (boundaryMate_existsUnique upper lower i)

/-- The exterior partner realizes exactly the connections of the compressed boundary. -/
theorem boundarySetoid_iff_exteriorPartner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i j : Fin (m + k)) :
    (boundarySetoid upper lower).r i j ↔ i = j ∨ exteriorPartner upper lower i = j := by
  classical
  have spec := Classical.choose_spec (boundaryMate_existsUnique upper lower i)
  constructor
  · intro h
    by_cases equal : i = j
    · exact .inl equal
    · exact .inr (spec.2 j ⟨h, Ne.symm equal⟩).symm
  · rintro (rfl | h)
    · exact (boundarySetoid upper lower).refl i
    · subst j
      exact spec.1.1

/-- Every exterior partner is genuinely a different endpoint. -/
theorem exteriorPartner_ne {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i : Fin (m + k)) : exteriorPartner upper lower i ≠ i :=
  (Classical.choose_spec (boundaryMate_existsUnique upper lower i)).1.2

/-- Following the compressed matching twice returns to the initial endpoint. -/
theorem exteriorPartner_involutive {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : Function.Involutive (exteriorPartner upper lower) := by
  intro i
  have spec := Classical.choose_spec (boundaryMate_existsUnique upper lower i)
  have reversed := (boundarySetoid upper lower).symm spec.1.1
  rcases (boundarySetoid_iff_exteriorPartner upper lower (exteriorPartner upper lower i) i).mp reversed with h | h
  · exact (exteriorPartner_ne upper lower i h).elim
  · exact h

end KnotLab.Gluing
`;export{e as default};