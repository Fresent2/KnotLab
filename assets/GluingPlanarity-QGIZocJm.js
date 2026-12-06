var e=`import KnotLab.GluingClosure
import KnotLab.MatchingConnectivity
import KnotLab.MatchingSurgery

/-! # Planarity of vertical composition
List the two boundary blocks consecutively. The innermost seam connects adjacent
endpoints and can be compressed by surgery. All other seam pairs retain their
order, so an induction constructs the matching on the exposed boundary.
-/

namespace KnotLab.Gluing

open Tangle MatchingSurgery

private abbrev Strip (m n k : Nat) := Fin (m + k + 2 * n)

private def stripSeam {m n k : Nat} (v w : Strip m n k) : Prop :=
  m ≤ v.val ∧ v.val < m + n ∧ v.val + w.val + 1 = 2 * (m + n)

private def stripOuter {m n k : Nat} (i : Fin (m + k)) : Strip m n k :=
  ⟨if i.val < m then i.val else i.val + 2 * n, by split <;> omega⟩

private def stripConnected {m n k : Nat} (p : BoundaryMatching (m + k + 2 * n)) :
    Strip m n k → Strip m n k → Prop :=
  Relation.EqvGen fun v w => (matchingSetoid p).r v w ∨ stripSeam (m := m) (n := n) (k := k) v w

private def nextUpper (m n k : Nat) : Strip m (n + 1) k := ⟨m + n, by omega⟩
private def nextLower (m n k : Nat) : Strip m (n + 1) k := ⟨m + n + 1, by omega⟩

private theorem next_lt (m n k : Nat) : nextUpper m n k < nextLower m n k := by
  change m + n < m + n + 1
  omega

private theorem next_adjacent (m n k : Nat) (x : Strip m (n + 1) k) :
    ¬ (nextUpper m n k < x ∧ x < nextLower m n k) := by
  change ¬ (m + n < x.val ∧ x.val < m + n + 1)
  omega

private def remainingNumber (m n k : Nat) : Strip m n k ≃o Remaining (nextUpper m n k) (nextLower m n k) :=
  adjacentNumbering (by omega) rfl

private def keep {m n k : Nat} (v : Strip m n k) : Strip m (n + 1) k :=
  (remainingNumber m n k v).1

private theorem keep_val {m n k : Nat} (v : Strip m n k) :
    (keep v).val = if v.val < m + n then v.val else v.val + 2 :=
  adjacentNumbering_val _ rfl v

private theorem keep_stripOuter {m n k : Nat} (i : Fin (m + k)) :
    keep (stripOuter (m := m) (n := n) (k := k) i) = stripOuter (n := n + 1) i := by
  apply Fin.ext
  rw [keep_val]
  change (if (if i.val < m then i.val else i.val + 2 * n) < m + n
    then (if i.val < m then i.val else i.val + 2 * n)
    else (if i.val < m then i.val else i.val + 2 * n) + 2) =
      (if i.val < m then i.val else i.val + 2 * (n + 1))
  split <;> split <;> omega

private theorem keep_stripSeam_iff {m n k : Nat} (v w : Strip m n k) :
    stripSeam (m := m) (n := n + 1) (k := k) (keep v) (keep w) ↔
      stripSeam (m := m) (n := n) (k := k) v w := by
  unfold stripSeam
  rw [keep_val, keep_val]
  split <;> split <;> omega

private theorem stripSeam_step {m n k : Nat} (v w : Strip m (n + 1) k) :
    stripSeam (m := m) (n := n + 1) (k := k) v w ↔
      (v = nextUpper m n k ∧ w = nextLower m n k) ∨
        attached (@keep m n k) (@stripSeam m n k) v w := by
  constructor
  · intro edge
    by_cases middle : v.val = m + n
    · left
      unfold stripSeam at edge
      exact ⟨Fin.ext middle, Fin.ext (by change w.val = m + n + 1; omega)⟩
    · right
      have vGood : v ∈ Set.range (@keep m n k) := by
        have h₁ : v ≠ nextUpper m n k := fun h => middle (congrArg Fin.val h)
        have h₂ : v ≠ nextLower m n k := by
          intro h
          have hv := congrArg Fin.val h
          change v.val = m + n + 1 at hv
          unfold stripSeam at edge
          omega
        let v' : Remaining (nextUpper m n k) (nextLower m n k) := ⟨v, h₁, h₂⟩
        exact ⟨(remainingNumber m n k).symm v',
          congrArg Subtype.val ((remainingNumber m n k).apply_symm_apply v')⟩
      have wGood : w ∈ Set.range (@keep m n k) := by
        have h₁ : w ≠ nextUpper m n k := by
          intro h
          have hw := congrArg Fin.val h
          change w.val = m + n at hw
          unfold stripSeam at edge
          omega
        have h₂ : w ≠ nextLower m n k := by
          intro h
          have hw := congrArg Fin.val h
          change w.val = m + n + 1 at hw
          unfold stripSeam at edge
          omega
        let w' : Remaining (nextUpper m n k) (nextLower m n k) := ⟨w, h₁, h₂⟩
        exact ⟨(remainingNumber m n k).symm w',
          congrArg Subtype.val ((remainingNumber m n k).apply_symm_apply w')⟩
      obtain ⟨i, rfl⟩ := vGood
      obtain ⟨j, rfl⟩ := wGood
      exact ⟨i, j, rfl, rfl, (keep_stripSeam_iff i j).mp edge⟩
  · rintro (⟨rfl, rfl⟩ | ⟨i, j, rfl, rfl, h⟩)
    · change m ≤ m + n ∧ m + n < m + (n + 1) ∧ m + n + (m + n + 1) + 1 = 2 * (m + (n + 1))
      omega
    · exact (keep_stripSeam_iff i j).mpr h

private def joinPairSetoid {V : Type} (s : Setoid V) (a b : V) : Setoid V where
  r := Relation.EqvGen fun v w => s.r v w ∨ (v = a ∧ w = b)
  iseqv := Relation.EqvGen.is_equivalence _

private def nextMatching {m n k : Nat} (p : BoundaryMatching (m + k + 2 * (n + 1))) :
    BoundaryMatching (m + k + 2 * n) :=
  spliceMatching p (next_lt m n k) (next_adjacent m n k) (remainingNumber m n k)

private theorem nextPartner_val {m n k : Nat} (p : BoundaryMatching (m + k + 2 * (n + 1)))
    (i : Strip m n k) : keep ((nextMatching p).partner i) =
      if p.partner (keep i) = nextUpper m n k then p.partner (nextLower m n k)
      else if p.partner (keep i) = nextLower m n k then p.partner (nextUpper m n k)
      else p.partner (keep i) := by
  exact congrArg Subtype.val (spliceMatching_partner p (next_lt m n k)
    (next_adjacent m n k) (remainingNumber m n k) i)

private theorem keep_injective {m n k : Nat} : Function.Injective (@keep m n k) := by
  intro i j h
  exact (remainingNumber m n k).injective (Subtype.ext h)

private theorem joinPair_exact {m n k : Nat} (p : BoundaryMatching (m + k + 2 * (n + 1)))
    (i j : Strip m n k) :
    (joinPairSetoid (matchingSetoid p) (nextUpper m n k) (nextLower m n k)).r (keep i) (keep j) ↔
      (matchingSetoid (nextMatching p)).r i j := by
  change Relation.EqvGen _ (keep i) (keep j) ↔ i = j ∨ (nextMatching p).partner i = j
  have hi : keep i ≠ nextUpper m n k ∧ keep i ≠ nextLower m n k := (remainingNumber m n k i).property
  have hj : keep j ≠ nextUpper m n k ∧ keep j ≠ nextLower m n k := (remainingNumber m n k j).property
  have eqPair : keep ((nextMatching p).partner i) = keep j ↔ (nextMatching p).partner i = j :=
    keep_injective.eq_iff
  have eqPoint : keep i = keep j ↔ i = j := keep_injective.eq_iff
  rw [addPair_matching_iff p _ _ _ _ hi.1 hi.2 hj.1 hj.2, ← eqPair, nextPartner_val, eqPoint]
  by_cases ia : p.partner (keep i) = nextUpper m n k
  · have jb : p.partner (keep j) = nextLower m n k ↔ p.partner (nextLower m n k) = keep j := by
      constructor <;> intro h
      · rw [← h, p.involutive]
      · rw [← h, p.involutive]
    simp [ia, hj.1.symm, (next_lt m n k).ne, jb]
  · by_cases ib : p.partner (keep i) = nextLower m n k
    · have ja : p.partner (keep j) = nextUpper m n k ↔ p.partner (nextUpper m n k) = keep j := by
        constructor <;> intro h
        · rw [← h, p.involutive]
        · rw [← h, p.involutive]
      simp [ib, hj.2.symm, (next_lt m n k).ne.symm, ja]
    · simp [ia, ib]

private theorem stripConnected_step {m n k : Nat} (p : BoundaryMatching (m + k + 2 * (n + 1)))
    (i j : Strip m n k) : stripConnected p (keep i) (keep j) ↔ stripConnected (nextMatching p) i j := by
  let s := joinPairSetoid (matchingSetoid p) (nextUpper m n k) (nextLower m n k)
  let r : Strip m n k → Strip m n k → Prop := stripSeam (m := m) (n := n) (k := k)
  have full : ∀ v w : Strip m (n + 1) k, stripConnected p v w ↔
      (closeSetoid s (@keep m n k) r).r v w := by
    intro v w
    change Relation.EqvGen (fun x y => (matchingSetoid p).r x y ∨ stripSeam x y) v w ↔
      Relation.EqvGen (fun x y => s.r x y ∨ attached (@keep m n k) r x y) v w
    constructor
    · apply Relation.EqvGen.mono
      intro x y h
      rcases h with h | h
      · exact .inl (.rel _ _ (.inl h))
      · exact (stripSeam_step x y).mp h |>.imp (fun h => .rel _ _ (.inr h)) id
    · intro h
      induction h with
      | rel x y h =>
        rcases h with h | h
        · exact Relation.EqvGen.mono (fun v w h => h.imp_right fun e =>
            (stripSeam_step v w).mpr (.inl e)) h
        · exact .rel _ _ (.inr ((stripSeam_step x y).mpr (.inr h)))
      | refl => exact .refl _
      | symm _ _ _ ih => exact .symm _ _ ih
      | trans _ _ _ _ _ ih₁ ih₂ => exact .trans _ _ _ ih₁ ih₂
  rw [full, closeSetoid_boundary_iff]
  change Relation.EqvGen (fun x y => s.r (keep x) (keep y) ∨ r x y) i j ↔ _
  have relEq : (fun x y => s.r (keep x) (keep y) ∨ r x y) =
      fun x y => (matchingSetoid (nextMatching p)).r x y ∨ r x y := by
    funext x y
    exact propext ((joinPair_exact p x y).or Iff.rfl)
  rw [relEq]
  rfl

private def stackOnStrip (m n k : Nat) (p : BoundaryMatching (m + k + 2 * n)) : BoundaryMatching (m + k) :=
  match n with
  | 0 => p
  | n + 1 => stackOnStrip m n k (nextMatching p)

private theorem stackOnStrip_exact (m n k : Nat) (p : BoundaryMatching (m + k + 2 * n))
    (i j : Fin (m + k)) :
    stripConnected p (stripOuter i) (stripOuter j) ↔ (matchingSetoid (stackOnStrip m n k p)).r i j := by
  induction n with
  | zero =>
    have outerZero (i : Fin (m + k)) : stripOuter (n := 0) i = i := by
      apply Fin.ext
      change (if i.val < m then i.val else i.val + 2 * 0) = i.val
      simp
    rw [outerZero, outerZero]
    change Relation.EqvGen (fun x y => (matchingSetoid p).r x y ∨ stripSeam (n := 0) x y) i j ↔
      (matchingSetoid p).r i j
    have none (x y : Strip m 0 k) : ¬ stripSeam (m := m) (n := 0) x y := by
      unfold stripSeam
      omega
    simp only [none, or_false, (matchingSetoid p).iseqv.eqvGen_iff]
  | succ n ih =>
    change _ ↔ (matchingSetoid (stackOnStrip m n k (nextMatching p))).r i j
    rw [← keep_stripOuter, ← keep_stripOuter, stripConnected_step]
    exact ih (nextMatching p)

private theorem strip_size (m n k : Nat) : m + n + (n + k) = m + k + 2 * n := by omega

private def flatten {m n k : Nat} : StackVertex m n k ≃ Strip m n k :=
  finSumFinEquiv.trans (Fin.castOrderIso (strip_size m n k)).toEquiv

private theorem flatten_left {m n k : Nat} (i : Fin (m + n)) :
    (flatten (m := m) (n := n) (k := k) (.inl i)).val = i.val := rfl

private theorem flatten_right {m n k : Nat} (i : Fin (n + k)) :
    (flatten (m := m) (n := n) (k := k) (.inr i)).val = m + n + i.val := rfl

private theorem flatten_outer {m n k : Nat} (i : Fin (m + k)) :
    flatten (outer (m := m) (n := n) (k := k) i) = stripOuter i := by
  apply Fin.ext
  refine Fin.addCases (fun a => ?_) (fun b => ?_) i
  · simp only [outer, Fin.addCases_left, flatten_left]
    change a.val = if a.val < m then a.val else a.val + 2 * n
    rw [if_pos a.isLt]
  · simp only [outer, Fin.addCases_right, flatten_right]
    change m + n + (n + b.val) = if m + b.val < m then m + b.val else m + b.val + 2 * n
    rw [if_neg (by omega)]
    omega

private theorem stripSeam_flatten {m n k : Nat} (v w : StackVertex m n k) :
    stripSeam (flatten v) (flatten w) ↔ ∃ i : Fin n, v = seamUpper i ∧ w = seamLower i := by
  constructor
  · intro edge
    let left := (flatten v).val
    let right := (flatten w).val
    change m ≤ left ∧ left < m + n ∧ left + right + 1 = 2 * (m + n) at edge
    have indexBound : m + n - 1 - left < n := by omega
    let index : Fin n := ⟨m + n - 1 - left, indexBound⟩
    have leftEq : left = m + (n - 1 - index.val) := by dsimp [index]; omega
    have rightEq : right = m + n + index.val := by dsimp [index]; omega
    refine ⟨index, ?_, ?_⟩ <;> apply flatten.injective <;> apply Fin.ext
    · change left = m + index.rev.val
      rw [Fin.val_rev]
      omega
    · simpa only [seamLower, flatten_right] using rightEq
  · rintro ⟨i, rfl, rfl⟩
    change m ≤ m + i.rev.val ∧ m + i.rev.val < m + n ∧
      m + i.rev.val + (m + n + i.val) + 1 = 2 * (m + n)
    simp only [Fin.val_rev]
    omega

private def flatMatching {m n k : Nat} (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k)) :
    BoundaryMatching (m + k + 2 * n) :=
  cast (congrArg BoundaryMatching (strip_size m n k)) (disjoint upper lower)

private theorem castMatching_partner {p q : Nat} (h : p = q) (matching : BoundaryMatching p) (i : Fin p) :
    (cast (congrArg BoundaryMatching h) matching).partner (Fin.cast h i) = Fin.cast h (matching.partner i) := by
  subst q
  rfl

private theorem flatMatching_partner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v : StackVertex m n k) :
    (flatMatching upper lower).partner (flatten v) = flatten (stackPartner upper lower v) := by
  change (cast (congrArg BoundaryMatching (strip_size m n k)) (disjoint upper lower)).partner
    (Fin.cast (strip_size m n k) (finSumFinEquiv v)) = _
  rw [castMatching_partner]
  cases v <;> simp [flatten, stackPartner, Fin.castOrderIso]

private theorem mapPaths {V W : Type} (f : V → W) {r : V → V → Prop} {s : W → W → Prop}
    (liftEdge : ∀ x y, r x y → Relation.EqvGen s (f x) (f y)) {x y : V}
    (path : Relation.EqvGen r x y) : Relation.EqvGen s (f x) (f y) := by
  induction path with
  | rel x y edge => exact liftEdge x y edge
  | refl => exact .refl _
  | symm _ _ _ ih => exact .symm _ _ ih
  | trans _ _ _ _ _ ih₁ ih₂ => exact .trans _ _ _ ih₁ ih₂

private theorem flatten_connected {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (v w : StackVertex m n k) :
    (stackSetoid upper lower).r v w ↔ stripConnected (flatMatching upper lower) (flatten v) (flatten w) := by
  change Relation.EqvGen _ v w ↔ Relation.EqvGen _ (flatten v) (flatten w)
  constructor
  · apply mapPaths flatten
    intro a b edge
    rcases edge with h | h
    · exact .rel _ _ (.inl (.inr ((flatMatching_partner upper lower a).trans (congrArg flatten h))))
    · obtain ⟨i, ⟨rfl, rfl⟩ | ⟨rfl, rfl⟩⟩ := (seamMate_some_iff a b).mp h
      · exact .rel _ _ (.inr ((stripSeam_flatten _ _).mpr ⟨i, rfl, rfl⟩))
      · exact .symm _ _ (.rel _ _ (.inr ((stripSeam_flatten _ _).mpr ⟨i, rfl, rfl⟩)))
  · intro path
    simpa only [Equiv.symm_apply_apply] using
      (mapPaths (flatten (m := m) (n := n) (k := k)).symm (fun a b edge => by
        let va := (flatten (m := m) (n := n) (k := k)).symm a
        let vb := (flatten (m := m) (n := n) (k := k)).symm b
        have ha : flatten va = a := flatten.apply_symm_apply a
        have hb : flatten vb = b := flatten.apply_symm_apply b
        rcases edge with (heq | hp) | hs
        · change a = b at heq
          rw [← heq]
          exact .refl _
        · have links : flatten (stackPartner upper lower va) = flatten vb := by
            rw [← flatMatching_partner, ha, hb, hp]
          exact .rel _ _ (.inl (flatten.injective links))
        · have h : stripSeam (flatten va) (flatten vb) := by rw [ha, hb]; exact hs
          obtain ⟨i, hi, hj⟩ := (stripSeam_flatten va vb).mp h
          exact .rel _ _ (.inr ((seamMate_some_iff va vb).mpr ⟨i, .inl ⟨hi, hj⟩⟩))) path)

/-- Compute the exposed noncrossing matching of any compatible stack by adjacent seam surgery. -/
def verticalMatching {m n k : Nat} (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k)) :
    BoundaryMatching (m + k) :=
  stackOnStrip m n k (flatMatching upper lower)

/-- Surgery preserves exactly the connections between all exposed endpoints of the open graph. -/
theorem verticalMatching_represents {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : RepresentsBoundary (boundarySetoid upper lower) (verticalMatching upper lower) := by
  intro i j
  change (stackSetoid upper lower).r (outer i) (outer j) ↔ _
  rw [flatten_connected, flatten_outer, flatten_outer]
  exact stackOnStrip_exact m n k (flatMatching upper lower) i j

/-- The partner derived from open components agrees with the computable surgery. -/
theorem verticalMatching_partner {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) (i : Fin (m + k)) :
    (verticalMatching upper lower).partner i = exteriorPartner upper lower i := by
  have connected := (boundarySetoid_iff_exteriorPartner upper lower i (exteriorPartner upper lower i)).mpr (.inr rfl)
  exact ((verticalMatching_represents upper lower) i _ |>.mp connected).resolve_left
    (exteriorPartner_ne upper lower i).symm

/-- The exterior involution of a vertical stack is noncrossing for all three widths. -/
theorem exteriorNoncrossing {m n k : Nat} (upper : BoundaryMatching (m + n))
    (lower : BoundaryMatching (n + k)) : ExteriorNoncrossing upper lower := by
  intro i j a b ij ja ab hi
  rw [← verticalMatching_partner upper lower i] at hi
  rw [← verticalMatching_partner upper lower j]
  exact (verticalMatching upper lower).noncrossing i j a b ij ja ab hi

/-- The normalized closure weight of a nonempty boundary is obtained from the computed planar
matching and one factor of \`δ\` for each component already closed in the stack. -/
theorem verticalClosedWeight_eq {R : Type} [Monoid R] {m n k : Nat} (δ : R)
    (upper : BoundaryMatching (m + n)) (lower : BoundaryMatching (n + k))
    (outside : BoundaryMatching (m + k)) (nonempty : 0 < m + k) :
    δ ^ (Nat.card (Quotient (closeSetoid (stackSetoid upper lower) outer
      (fun i j => outside.partner i = j))) - 1) =
      δ ^ Nat.card (InternalComponents (stackSetoid upper lower) outer) *
        δ ^ (loopCount (verticalMatching upper lower) outside - 1) :=
  stackClosedWeight_eq δ upper lower (verticalMatching upper lower) outside nonempty
    (verticalMatching_represents upper lower)

example : ∀ i : Fin 4, (verticalMatching (m := 2) (n := 2) (k := 2) turn through).partner i =
    turn.partner i := by decide

example : ∀ i : Fin 4, (verticalMatching (m := 2) (n := 2) (k := 2) turn turn).partner i =
    turn.partner i := by decide

end KnotLab.Gluing
`;export{e as default};