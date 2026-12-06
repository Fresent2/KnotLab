var e=`import KnotLab.TwoStrand
import Mathlib.Data.Fintype.Card
import Mathlib.LinearAlgebra.Finsupp.LSum
import Mathlib.Tactic.FinCases

/-! # Closing planar boundary matchings

Keep the endpoints in their cyclic order and represent each arc by its two ends.
Gluing two matchings gives a union of alternating circles, including a two-edge circle
when both matchings connect the same pair. Connectivity forgets edge multiplicities,
which do not affect the number of circles. A closed circle that is already disjoint
from the boundary contributes its factor of \`δ\` separately.
-/

namespace KnotLab.Tangle

/-- A chord matching of the cyclically ordered boundary of a disk. -/
@[ext] structure BoundaryMatching (n : Nat) where
  partner : Fin n → Fin n
  involutive : Function.Involutive partner
  fixedPointFree : ∀ i, partner i ≠ i
  noncrossing : ∀ i j k l, i < j → j < k → k < l → partner i = k → partner j ≠ l

/-- Connectivity after gluing the two disks along their numbered endpoints. -/
def Connected {n : Nat} (inside outside : BoundaryMatching n) : Fin n → Fin n → Prop :=
  Relation.EqvGen fun i j => inside.partner i = j ∨ outside.partner i = j

private def componentSetoid {n : Nat} (inside outside : BoundaryMatching n) : Setoid (Fin n) where
  r := Connected inside outside
  iseqv := ⟨Relation.EqvGen.refl, fun h => Relation.EqvGen.symm _ _ h,
    fun h k => Relation.EqvGen.trans _ _ _ h k⟩

/-- Components of the glued one-manifold with an endpoint on the common boundary. -/
def Components {n : Nat} (inside outside : BoundaryMatching n) :=
  Quotient (componentSetoid inside outside)

/-- The glued components form a finite quotient of the boundary endpoints. -/
noncomputable def componentFintype {n : Nat} (inside outside : BoundaryMatching n) :
    Fintype (Components inside outside) := by
  classical
  exact Fintype.ofSurjective (Quotient.mk _ : Fin n → Components inside outside)
    (by intro q; induction q using Quotient.inductionOn; exact ⟨_, rfl⟩)

/-- Number of closed circles created by gluing the two boundary matchings. -/
noncomputable def loopCount {n : Nat} (inside outside : BoundaryMatching n) : Nat :=
  @Fintype.card _ (componentFintype inside outside)

/-- Another presentation of the same endpoint relation gives an equivalent component type. -/
def componentsEquivOfSetoid {n : Nat} (inside outside : BoundaryMatching n) (s : Setoid (Fin n))
    (h : ∀ i j, s.r i j ↔ Connected inside outside i j) : Quotient s ≃ Components inside outside := by
  have equal : s = componentSetoid inside outside := Setoid.ext h
  subst s
  exact Equiv.refl _

/-- Closing across a nonempty boundary produces at least one circle. -/
theorem loopCount_pos {n : Nat} (inside outside : BoundaryMatching (n + 1)) :
    0 < loopCount inside outside := by
  letI := componentFintype inside outside
  letI : Nonempty (Components inside outside) := ⟨Quotient.mk _ 0⟩
  exact Fintype.card_pos

private theorem connected_swap {n : Nat} (inside outside : BoundaryMatching n) {i j : Fin n}
    (h : Connected inside outside i j) : Connected outside inside i j := by
  induction h with
  | rel i j h => exact .rel i j h.symm
  | refl i => exact .refl i
  | symm i j _ ih => exact .symm i j ih
  | trans i j k _ _ hij hjk => exact .trans i j k hij hjk

/-- Exchanging the two sides of a gluing preserves the circle count. -/
theorem loopCount_comm {n : Nat} (inside outside : BoundaryMatching n) :
    loopCount inside outside = loopCount outside inside := by
  letI := componentFintype inside outside
  letI := componentFintype outside inside
  let swap : Components inside outside ≃ Components outside inside :=
    { toFun := Quotient.map' id (fun _ _ h => connected_swap inside outside h)
      invFun := Quotient.map' id (fun _ _ h => connected_swap outside inside h)
      left_inv := by intro q; induction q using Quotient.inductionOn; rfl
      right_inv := by intro q; induction q using Quotient.inductionOn; rfl }
  exact Fintype.card_congr swap

/-- Renumbering two glued matchings by the same equivalence preserves their circle count. -/
theorem loopCount_of_equiv {n m : Nat} (number : Fin n ≃ Fin m)
    (inside outside : BoundaryMatching n) (newInside newOutside : BoundaryMatching m)
    (inside_eq : ∀ i, number (inside.partner i) = newInside.partner (number i))
    (outside_eq : ∀ i, number (outside.partner i) = newOutside.partner (number i)) :
    loopCount inside outside = loopCount newInside newOutside := by
  have transport {p q : Nat} (f : Fin p → Fin q) (a b : BoundaryMatching p)
      (a' b' : BoundaryMatching q) (ha : ∀ i, f (a.partner i) = a'.partner (f i))
      (hb : ∀ i, f (b.partner i) = b'.partner (f i)) {i j : Fin p}
      (path : Connected a b i j) : Connected a' b' (f i) (f j) := by
    induction path with
    | rel i j h =>
      rcases h with h | h
      · exact .rel _ _ (.inl ((ha i).symm.trans (congrArg f h)))
      · exact .rel _ _ (.inr ((hb i).symm.trans (congrArg f h)))
    | refl => exact .refl _
    | symm _ _ _ ih => exact .symm _ _ ih
    | trans _ _ _ _ _ ih₁ ih₂ => exact .trans _ _ _ ih₁ ih₂
  have undo (a : BoundaryMatching n) (a' : BoundaryMatching m)
      (same : ∀ i, number (a.partner i) = a'.partner (number i)) (i : Fin m) :
      number.symm (a'.partner i) = a.partner (number.symm i) := by
    apply number.injective
    rw [number.apply_symm_apply, same, number.apply_symm_apply]
  let components : Components inside outside ≃ Components newInside newOutside :=
    Quotient.congr number fun i j => ⟨transport number inside outside newInside newOutside inside_eq outside_eq,
      fun h => by
        simpa only [Equiv.symm_apply_apply] using
          transport number.symm newInside newOutside inside outside (undo inside newInside inside_eq)
            (undo outside newOutside outside_eq) h⟩
  letI := componentFintype inside outside
  letI := componentFintype newInside newOutside
  exact Fintype.card_congr components

/-- A finite linear combination of crossingless boundary matchings. -/
abbrev Expansion (R : Type) [Zero R] (n : Nat) := BoundaryMatching n →₀ R

/-- Normalized bracket of a basis gluing, with exactly one circle assigned the value one. -/
noncomputable def closeBasis {R : Type} [CommRing R] {n : Nat} (δ : R)
    (inside outside : BoundaryMatching (n + 1)) : R :=
  δ ^ (loopCount inside outside - 1)

/-- Existing disjoint circles contribute their usual factor on top of a basis gluing. -/
theorem closeBasis_extraLoops {R : Type} [CommRing R] {n : Nat} (δ : R)
    (inside outside : BoundaryMatching (n + 1)) (circles : Nat) :
    δ ^ circles * closeBasis δ inside outside = δ ^ (circles + loopCount inside outside - 1) := by
  rw [closeBasis, ← pow_add]
  have := loopCount_pos inside outside
  congr 1
  omega

/-- Close an expansion against one exterior matching by extending basis evaluation linearly. -/
noncomputable def close {R : Type} [CommRing R] {n : Nat} (δ : R)
    (outside : BoundaryMatching (n + 1)) : Expansion R (n + 1) →ₗ[R] R :=
  Finsupp.lsum R fun inside => LinearMap.toSpanSingleton R R (closeBasis δ inside outside)

/-- A term with coefficient \`c\` contributes \`c\` times the normalized bracket of its gluing. -/
theorem close_single {R : Type} [CommRing R] {n : Nat} (δ : R)
    (inside outside : BoundaryMatching (n + 1)) (c : R) :
    close δ outside (Finsupp.single inside c) = c * closeBasis δ inside outside := by
  rw [close, Finsupp.lsum_single]
  simp [smul_eq_mul]

/-- Close two expansions by bilinear extension of the basis closure. -/
noncomputable def closeAgainst {R : Type} [CommRing R] {n : Nat} (δ : R) :
    Expansion R (n + 1) →ₗ[R] (Expansion R (n + 1) →ₗ[R] R) :=
  Finsupp.lsum R fun outside =>
    LinearMap.toSpanSingleton R (Expansion R (n + 1) →ₗ[R] R) (close δ outside)

/-- Replacing a local expansion with coefficientwise equal terms preserves every closed value. -/
theorem closeAgainst_congr {R : Type} [CommRing R] {n : Nat} (δ : R)
    (outside inside alternative : Expansion R (n + 1))
    (h : ∀ matching, inside matching = alternative matching) :
    closeAgainst δ outside inside = closeAgainst δ outside alternative := by
  exact congrArg (closeAgainst δ outside) (Finsupp.ext h)

/-- The through matching in cyclic order top-left, top-right, bottom-right, bottom-left. -/
def through : BoundaryMatching 4 where
  partner := ![3, 2, 1, 0]
  involutive := by unfold Function.Involutive; decide
  fixedPointFree := by decide
  noncrossing := by decide

/-- The cap-cup matching in the same cyclic order. -/
def turn : BoundaryMatching 4 where
  partner := ![1, 0, 3, 2]
  involutive := by unfold Function.Involutive; decide
  fixedPointFree := by decide
  noncrossing := by decide

private theorem connected_self_iff {n : Nat} (matching : BoundaryMatching n) (i j : Fin n) :
    Connected matching matching i j ↔ i = j ∨ matching.partner i = j := by
  constructor
  · intro h
    induction h with
    | rel i j h => exact Or.inr (h.elim id id)
    | refl i => exact Or.inl rfl
    | symm i j _ ih =>
      rcases ih with rfl | hij
      · exact Or.inl rfl
      · exact Or.inr (by rw [← hij, matching.involutive i])
    | trans i j k _ _ hij hjk =>
      rcases hij with rfl | hij
      · exact hjk
      · rcases hjk with rfl | hjk
        · exact Or.inr hij
        · exact Or.inl (by rw [← hjk, ← hij, matching.involutive i])
  · rintro (rfl | h)
    · exact .refl _
    · exact .rel _ _ (Or.inl h)

/-- A surjective labelling whose fibers are the connected components computes the closure loop count. -/
theorem loopCount_of_colors {n k : Nat} (inside outside : BoundaryMatching n)
    (color : Fin n → Fin k) (surjective : Function.Surjective color)
    (fibers : ∀ i j, Connected inside outside i j ↔ color i = color j) :
    loopCount inside outside = k := by
  letI := componentFintype inside outside
  let label : Components inside outside → Fin k :=
    Quotient.lift color (fun i j h => (fibers i j).mp h)
  have injective : Function.Injective label := by
    intro p q
    induction p, q using Quotient.inductionOn₂ with
    | _ i j => exact fun h => Quotient.sound ((fibers i j).mpr h)
  have onto : Function.Surjective label := by
    intro c
    obtain ⟨i, hi⟩ := surjective c
    exact ⟨Quotient.mk _ i, hi⟩
  change Fintype.card (Components inside outside) = k
  rw [Fintype.card_congr (Equiv.ofBijective label ⟨injective, onto⟩), Fintype.card_fin]

private def throughColor (i : Fin 4) : Fin 2 := if i = 0 ∨ i = 3 then 0 else 1

private def turnColor (i : Fin 4) : Fin 2 := if i < 2 then 0 else 1

/-- The two through matchings close to two circles. -/
theorem loopCount_through_through : loopCount through through = 2 := by
  apply loopCount_of_colors through through throughColor
  · intro c
    fin_cases c
    · exact ⟨0, rfl⟩
    · exact ⟨1, rfl⟩
  · have h : ∀ i j : Fin 4, (i = j ∨ through.partner i = j) ↔ throughColor i = throughColor j := by
      decide
    intro i j
    exact (connected_self_iff through i j).trans (h i j)

/-- The two cap-cup matchings close to two circles. -/
theorem loopCount_turn_turn : loopCount turn turn = 2 := by
  apply loopCount_of_colors turn turn turnColor
  · intro c
    fin_cases c
    · exact ⟨0, rfl⟩
    · exact ⟨2, rfl⟩
  · have h : ∀ i j : Fin 4, (i = j ∨ turn.partner i = j) ↔ turnColor i = turnColor j := by
      decide
    intro i j
    exact (connected_self_iff turn i j).trans (h i j)

private theorem through_turn_reachable (i : Fin 4) : Connected through turn 0 i := by
  have h01 : Connected through turn 0 1 := .rel 0 1 (Or.inr (by decide))
  have h12 : Connected through turn 1 2 := .rel 1 2 (Or.inl (by decide))
  have h03 : Connected through turn 0 3 := .rel 0 3 (Or.inl (by decide))
  fin_cases i
  · exact .refl 0
  · exact h01
  · exact .trans 0 1 2 h01 h12
  · exact h03

/-- A through matching and a cap-cup matching glue to one circle. -/
theorem loopCount_through_turn : loopCount through turn = 1 := by
  apply loopCount_of_colors through turn (fun _ => (0 : Fin 1))
  · intro c
    fin_cases c
    exact ⟨0, rfl⟩
  · intro i j
    constructor
    · intro _; rfl
    · intro _
      exact .trans i 0 j (.symm 0 i (through_turn_reachable i)) (through_turn_reachable j)

/-- Interpret the two local bracket coordinates as formal sums of concrete matchings. -/
noncomputable def fromPairing {R : Type} [CommRing R] (x : TL.Pairing R) : Expansion R 4 :=
  Finsupp.single through x.through + Finsupp.single turn x.turn

/-- The two-coordinate local expansion embeds faithfully into the matching module. -/
theorem fromPairing_injective {R : Type} [CommRing R] : Function.Injective (fromPairing (R := R)) := by
  have different : through ≠ turn := by
    intro equal
    have endpoint := congrArg (fun matching : BoundaryMatching 4 => matching.partner 0) equal
    exact (by decide : (3 : Fin 4) ≠ 1) endpoint
  intro x y equal
  ext
  · have coordinate := congrArg (fun f : Expansion R 4 => f through) equal
    simpa [fromPairing, Finsupp.single_eq_of_ne different] using coordinate
  · have coordinate := congrArg (fun f : Expansion R 4 => f turn) equal
    simpa [fromPairing, Finsupp.single_eq_of_ne different.symm] using coordinate

/-- The normalized annular closure multiplies the through coefficient by \`δ\`. -/
theorem close_pairing_through {R : Type} [CommRing R] (δ : R) (x : TL.Pairing R) :
    close δ through (fromPairing x) = δ * x.through + x.turn := by
  rw [fromPairing, map_add, close_single, close_single, closeBasis, closeBasis,
    loopCount_through_through, loopCount_comm turn through, loopCount_through_turn]
  simp [mul_comm]

/-- The normalized cap-cup closure multiplies the cap-cup coefficient by \`δ\`. -/
theorem close_pairing_turn {R : Type} [CommRing R] (δ : R) (x : TL.Pairing R) :
    close δ turn (fromPairing x) = x.through + δ * x.turn := by
  rw [fromPairing, map_add, close_single, close_single, closeBasis, closeBasis,
    loopCount_through_turn, loopCount_turn_turn]
  simp [mul_comm]

/-- A singleton exterior contributes its coefficient times the corresponding closure. -/
theorem closeAgainst_single {R : Type} [CommRing R] {n : Nat} (δ : R)
    (outside : BoundaryMatching (n + 1)) (coefficient : R) (inside : Expansion R (n + 1)) :
    closeAgainst δ (Finsupp.single outside coefficient) inside = coefficient * close δ outside inside := by
  rw [closeAgainst, Finsupp.lsum_single]
  simp [smul_eq_mul]

/-- Closing against a through exterior is the two-strand annular bracket trace. -/
theorem closeAgainst_through_eq_twoStrand_close (x : TL.Pairing (LaurentPolynomial ℤ)) :
    closeAgainst TwoStrand.delta (Finsupp.single through 1) (fromPairing x) = TwoStrand.close x := by
  rw [closeAgainst_single, one_mul, close_pairing_through, TwoStrand.close]

/-- The positive-negative RII Laurent expansion can be replaced in any four-end exterior expansion. -/
theorem close_r2_laurent (outside : Expansion (LaurentPolynomial ℤ) 4) :
    let a := TL.weight 1
    let b := TL.weight (-1)
    let δ := TL.loopValue a b
    closeAgainst δ outside (fromPairing (TL.stack δ (TL.crossing a b) (TL.crossing b a))) =
      closeAgainst δ outside (fromPairing TL.unit) := by
  dsimp only
  rw [TL.r2_laurent]

/-- Both orders of oppositely signed crossings may be removed against any four-end expansion. -/
theorem close_generator_inverse (outside : Expansion (LaurentPolynomial ℤ) 4) {g : Int}
    (valid : Braid.GeneratorValid 2 g) :
    closeAgainst TwoStrand.delta outside
        (fromPairing (TL.stack TwoStrand.delta (TwoStrand.generator g) (TwoStrand.generator (-g)))) =
      closeAgainst TwoStrand.delta outside (fromPairing TL.unit) := by
  rw [TwoStrand.generator_inverse valid]

end KnotLab.Tangle
`;export{e as default};