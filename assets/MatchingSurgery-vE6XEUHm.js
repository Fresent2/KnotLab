var e=`import KnotLab.Tangle

/-! # Joining adjacent boundary endpoints
The two endpoints are removed. Their previous partners are joined, or an already
matched endpoint pair disappears into a closed component. The order inherited
by the other endpoints still has no interleaving pairs.
-/

namespace KnotLab.MatchingSurgery

open Tangle

/-- Boundary endpoints other than the two ends being joined. -/
abbrev Remaining {n : Nat} (a b : Fin n) := {i : Fin n // i ≠ a ∧ i ≠ b}

/-- Follow the old arc, continuing along the second old arc if it hits the new join. -/
def splice {n : Nat} (matching : BoundaryMatching n) (a b : Fin n) (_distinct : a ≠ b)
    (i : Remaining a b) : Remaining a b := by
  refine ⟨if matching.partner i.val = a then matching.partner b
    else if matching.partner i.val = b then matching.partner a else matching.partner i.val, ?_⟩
  split
  · rename_i hi
    exact ⟨fun h => i.property.2 (matching.involutive.injective (h.trans hi.symm)).symm,
      matching.fixedPointFree b⟩
  · rename_i hia
    split
    · rename_i hi
      exact ⟨matching.fixedPointFree a,
        fun h => i.property.1 (matching.involutive.injective (h.trans hi.symm)).symm⟩
    · rename_i hib
      exact ⟨hia, hib⟩

/-- The retained partner is computed by the two possible seam continuations. -/
theorem splice_val {n : Nat} (matching : BoundaryMatching n) (a b : Fin n) (distinct : a ≠ b)
    (i : Remaining a b) : (splice matching a b distinct i).val =
      if matching.partner i.val = a then matching.partner b
      else if matching.partner i.val = b then matching.partner a else matching.partner i.val :=
  rfl

/-- The reverse of a spliced arc follows the same continuation. -/
theorem splice_involutive {n : Nat} (matching : BoundaryMatching n) (a b : Fin n)
    (distinct : a ≠ b) : Function.Involutive (splice matching a b distinct) := by
  intro i
  apply Subtype.ext
  rw [splice_val, splice_val]
  by_cases hia : matching.partner i.val = a
  · have h := congrArg matching.partner hia
    rw [matching.involutive _] at h
    rw [if_pos hia, matching.involutive b, if_neg distinct.symm, if_pos rfl]
    exact h.symm
  · by_cases hib : matching.partner i.val = b
    · have h := congrArg matching.partner hib
      rw [matching.involutive _] at h
      rw [if_neg hia, if_pos hib, matching.involutive a, if_pos rfl]
      exact h.symm
    · simp [hia, hib, matching.involutive _, i.property.1, i.property.2]

/-- No retained endpoint is its own partner after the join. -/
theorem splice_ne {n : Nat} (matching : BoundaryMatching n) (a b : Fin n) (distinct : a ≠ b)
    (i : Remaining a b) : splice matching a b distinct i ≠ i := by
  intro equal
  have h := congrArg Subtype.val equal
  rw [splice_val] at h
  split at h
  · rename_i hi
    exact distinct (hi.symm.trans (by rw [← h, matching.involutive _]))
  · split at h
    · rename_i hi
      exact distinct (hi.symm.trans (by rw [← h, matching.involutive _])).symm
    · exact matching.fixedPointFree _ h

private def Inside {n : Nat} (left right point : Fin n) : Prop := left < point ∧ point < right

private theorem inside_partner_iff {n : Nat} (matching : BoundaryMatching n) {left right x : Fin n}
    (arc : matching.partner left = right) (xl : x ≠ left)
    (xr : x ≠ right) : Inside left right x ↔ Inside left right (matching.partner x) := by
  have reverseArc : matching.partner right = left := by rw [← arc, matching.involutive]
  have partner_left : matching.partner x ≠ left := by
    intro equal
    exact xr (matching.involutive.injective (equal.trans reverseArc.symm))
  have partner_right : matching.partner x ≠ right := by
    intro equal
    exact xl (matching.involutive.injective (equal.trans arc.symm))
  have forward : ∀ x, Inside left right x → matching.partner x ≠ left →
      matching.partner x ≠ right → Inside left right (matching.partner x) := by
    intro x hx hl hr
    constructor
    · by_contra! outside
      exact matching.noncrossing _ _ _ _ (lt_of_le_of_ne outside hl) hx.1 hx.2
        (matching.involutive x) arc
    · by_contra! outside
      exact matching.noncrossing _ _ _ _ hx.1 hx.2 (lt_of_le_of_ne outside hr.symm) arc rfl
  exact ⟨fun h => forward x h partner_left partner_right, fun h => by
    simpa only [matching.involutive x] using forward (matching.partner x) h
      (by rw [matching.involutive x]; exact xl) (by rw [matching.involutive x]; exact xr)⟩

private theorem adjacent_same_side {n : Nat} {a b left right : Fin n} (ab : a < b)
    (adjacent : ∀ x : Fin n, ¬ Inside a b x) (la : left ≠ a) (rb : right ≠ b) :
    Inside left right a ↔ Inside left right b := by
  constructor
  · intro h
    exact ⟨h.1.trans ab, by
      by_contra! hr
      exact adjacent right ⟨h.2, lt_of_le_of_ne hr rb⟩⟩
  · intro h
    exact ⟨by
      by_contra! hl
      exact adjacent left ⟨lt_of_le_of_ne hl la.symm, h.1⟩, ab.trans h.2⟩

private theorem splice_same_side {n : Nat} (matching : BoundaryMatching n) {a b : Fin n}
    (ab : a < b) (adjacent : ∀ x : Fin n, ¬ Inside a b x) (left right x : Remaining a b)
    (arc : matching.partner left.val = right.val)
    (xl : x ≠ left) (xr : x ≠ right) : Inside left.val right.val x.val ↔
      Inside left.val right.val (splice matching a b ab.ne x).val := by
  have xLeft : x.val ≠ left.val := fun h => xl (Subtype.ext h)
  have xRight : x.val ≠ right.val := fun h => xr (Subtype.ext h)
  have original := inside_partner_iff matching arc xLeft xRight
  have same := adjacent_same_side ab adjacent left.property.1 right.property.2
  rw [splice_val]
  split
  · rename_i hi
    rw [hi] at original
    exact original.trans (same.trans (inside_partner_iff matching arc
      left.property.2.symm right.property.2.symm))
  · split
    · rename_i hi
      rw [hi] at original
      exact original.trans (same.symm.trans (inside_partner_iff matching arc
        left.property.1.symm right.property.1.symm))
    · exact original

private theorem splice_changed {n : Nat} (matching : BoundaryMatching n) {a b : Fin n}
    (distinct : a ≠ b) {i j : Remaining a b} (h : splice matching a b distinct i = j) :
    matching.partner i.val = j.val ∨
      (i.val = matching.partner a ∧ j.val = matching.partner b) ∨
      (i.val = matching.partner b ∧ j.val = matching.partner a) := by
  have h := congrArg Subtype.val h
  rw [splice_val] at h
  split at h
  · rename_i hi
    exact .inr (.inl ⟨by simpa only [matching.involutive i.val] using congrArg matching.partner hi,
      h.symm⟩)
  · split at h
    · rename_i hi
      exact .inr (.inr ⟨by simpa only [matching.involutive i.val] using congrArg matching.partner hi,
        h.symm⟩)
    · exact .inl h

/-- Joining two consecutive endpoints preserves no-interleaving in the inherited order. -/
theorem splice_noncrossing {n : Nat} (matching : BoundaryMatching n) {a b : Fin n}
    (ab : a < b) (adjacent : ∀ x : Fin n, ¬ (a < x ∧ x < b))
    (i j k l : Remaining a b) (ij : i < j) (jk : j < k) (kl : k < l)
    (ik : splice matching a b ab.ne i = k) : splice matching a b ab.ne j ≠ l := by
  intro jl
  rcases splice_changed matching ab.ne ik with old | firstNew
  · have same := splice_same_side matching ab adjacent i k j old ij.ne.symm jk.ne
    rw [jl] at same
    exact kl.asymm ((same.mp ⟨ij, jk⟩).2)
  · rcases splice_changed matching ab.ne jl with old | secondNew
    · have same := splice_same_side matching ab adjacent j l i old ij.ne (ij.trans (jk.trans kl)).ne
      rw [ik] at same
      exact ij.asymm ((same.mpr ⟨jk, kl⟩).1)
    · rcases firstNew with ⟨ikA, ikB⟩ | ⟨ikB, ikA⟩ <;>
        rcases secondNew with ⟨jlA, _⟩ | ⟨jlB, _⟩
      · exact ij.ne (Subtype.ext (ikA.trans jlA.symm))
      · exact jk.ne (Subtype.ext (jlB.trans ikB.symm))
      · exact jk.ne (Subtype.ext (jlA.trans ikA.symm))
      · exact ij.ne (Subtype.ext (ikB.trans jlB.symm))

/-- Give the spliced matching a consecutive numbering of the retained boundary. -/
def spliceMatching {n k : Nat} (matching : BoundaryMatching n) {a b : Fin n} (ab : a < b)
    (adjacent : ∀ x : Fin n, ¬ (a < x ∧ x < b)) (number : Fin k ≃o Remaining a b) :
    BoundaryMatching k where
  partner i := number.symm (splice matching a b ab.ne (number i))
  involutive i := by
    change number.symm (splice matching a b ab.ne
      (number (number.symm (splice matching a b ab.ne (number i))))) = i
    rw [number.apply_symm_apply, splice_involutive matching a b ab.ne _, number.symm_apply_apply]
  fixedPointFree i h := splice_ne matching a b ab.ne (number i) (by
    simpa only [number.apply_symm_apply] using congrArg number h)
  noncrossing i j k l ij jk kl ik jl := by
    apply splice_noncrossing matching ab adjacent (number i) (number j) (number k) (number l)
      (number.strictMono ij) (number.strictMono jk) (number.strictMono kl)
    · simpa only [number.apply_symm_apply] using congrArg number ik
    · simpa only [number.apply_symm_apply] using congrArg number jl

/-- Evaluating a numbered partner agrees with the inherited-order splice. -/
theorem spliceMatching_partner {n k : Nat} (matching : BoundaryMatching n) {a b : Fin n} (ab : a < b)
    (adjacent : ∀ x : Fin n, ¬ (a < x ∧ x < b)) (number : Fin k ≃o Remaining a b) (i : Fin k) :
    number ((spliceMatching matching ab adjacent number).partner i) =
      splice matching a b ab.ne (number i) :=
  number.apply_symm_apply _

/-- Canonically number the points left after removing an adjacent pair. -/
def adjacentNumbering {n k : Nat} (size : n = k + 2) {a b : Fin n} (consecutive : b.val = a.val + 1) :
    Fin k ≃o Remaining a b where
  toFun i := ⟨⟨if i.val < a.val then i.val else i.val + 2, by
    have := i.isLt
    split <;> omega⟩, by
    constructor <;> intro equal <;> have h := congrArg Fin.val equal <;>
      dsimp at h <;> split at h <;> omega⟩
  invFun i := ⟨if i.val.val < a.val then i.val.val else i.val.val - 2, by
    have endpoint := b.isLt
    have bound := i.val.isLt
    split <;> omega⟩
  left_inv i := by
    apply Fin.ext
    dsimp
    split
    · rfl
    · split <;> omega
  right_inv i := by
    apply Subtype.ext
    apply Fin.ext
    have notA : i.val.val ≠ a.val := fun h => i.property.1 (Fin.ext h)
    have notB : i.val.val ≠ b.val := fun h => i.property.2 (Fin.ext h)
    dsimp
    split
    · rfl
    · split <;> omega
  map_rel_iff' := by
    intro i j
    change (if i.val < a.val then i.val else i.val + 2) ≤
      (if j.val < a.val then j.val else j.val + 2) ↔ i.val ≤ j.val
    split <;> split <;> omega

/-- The canonical numbering skips both deleted positions. -/
theorem adjacentNumbering_val {n k : Nat} (size : n = k + 2) {a b : Fin n}
    (consecutive : b.val = a.val + 1) (i : Fin k) :
    (adjacentNumbering size consecutive i).val.val =
      if i.val < a.val then i.val else i.val + 2 :=
  rfl

private def disjointPartner {m n : Nat} (left : BoundaryMatching m) (right : BoundaryMatching n) :
    Fin (m + n) → Fin (m + n) :=
  Fin.addCases (fun i => Fin.castAdd n (left.partner i)) (fun j => Fin.natAdd m (right.partner j))

private theorem disjointPartner_isLeft {m n : Nat} (left : BoundaryMatching m)
    (right : BoundaryMatching n) (i : Fin (m + n)) :
    (disjointPartner left right i).val < m ↔ i.val < m := by
  refine Fin.addCases (fun j => ?_) (fun j => ?_) i
  · simpa only [disjointPartner, Fin.addCases_left] using
      iff_of_true (left.partner j).isLt j.isLt
  · simp [disjointPartner, Fin.addCases_right]

private theorem noncrossing_on_range {m n : Nat} (matching : BoundaryMatching m)
    (embed : Fin m → Fin n) (increasing : StrictMono embed) (partner : Fin n → Fin n)
    (commute : ∀ x, partner (embed x) = embed (matching.partner x))
    {i j k l : Fin n} (ij : i < j) (jk : j < k) (kl : k < l)
    (ik : partner i = k) (jl : partner j = l)
    (hi : i ∈ Set.range embed) (hj : j ∈ Set.range embed)
    (hk : k ∈ Set.range embed) (hl : l ∈ Set.range embed) : False := by
  obtain ⟨i, rfl⟩ := hi
  obtain ⟨j, rfl⟩ := hj
  obtain ⟨k, rfl⟩ := hk
  obtain ⟨l, rfl⟩ := hl
  exact matching.noncrossing i j k l (increasing.lt_iff_lt.mp ij) (increasing.lt_iff_lt.mp jk)
    (increasing.lt_iff_lt.mp kl) (increasing.injective ((commute i).symm.trans ik))
    (increasing.injective ((commute j).symm.trans jl))

/-- Place two disks consecutively along a common boundary without joining any endpoints. -/
def disjoint {m n : Nat} (left : BoundaryMatching m) (right : BoundaryMatching n) :
    BoundaryMatching (m + n) where
  partner := disjointPartner left right
  involutive i := by
    refine Fin.addCases (fun j => ?_) (fun j => ?_) i
    · simpa [disjointPartner] using left.involutive j
    · simpa [disjointPartner, Fin.addCases_right] using right.involutive j
  fixedPointFree i := by
    refine Fin.addCases (fun j h => ?_) (fun j h => ?_) i
    · exact left.fixedPointFree j (by simpa [disjointPartner] using h)
    · apply right.fixedPointFree j
      apply Fin.ext
      have equal : m + (right.partner j).val = m + j.val := by
        simpa [disjointPartner, Fin.addCases_right] using congrArg Fin.val h
      exact Nat.add_left_cancel equal
  noncrossing i j k l ij jk kl ik jl := by
    have leftRange : ∀ x : Fin (m + n), x.val < m → x ∈ Set.range (Fin.castAdd n) := by
      intro x hx
      exact ⟨⟨x.val, hx⟩, Fin.ext rfl⟩
    have rightRange : ∀ x : Fin (m + n), m ≤ x.val → x ∈ Set.range (Fin.natAdd m) := by
      intro x hx
      have := x.isLt
      exact ⟨⟨x.val - m, by omega⟩, Fin.ext (by simp; omega)⟩
    by_cases hasLeft : i.val < m
    · have leftK : k.val < m := ik ▸ (disjointPartner_isLeft left right i).mpr hasLeft
      have leftJ : j.val < m := Nat.lt_trans (show j.val < k.val from jk) leftK
      have leftL : l.val < m := jl ▸ (disjointPartner_isLeft left right j).mpr leftJ
      apply noncrossing_on_range left (Fin.castAdd n) (fun _ _ h => h) (disjointPartner left right)
        (by intro x; simp [disjointPartner]) ij jk kl ik jl
      exacts [leftRange i hasLeft, leftRange j leftJ, leftRange k leftK, leftRange l leftL]
    · have rightI := Nat.le_of_not_gt hasLeft
      have rightJ := rightI.trans (Fin.le_of_lt ij)
      have rightK := rightJ.trans (Fin.le_of_lt jk)
      have rightL := rightK.trans (Fin.le_of_lt kl)
      apply noncrossing_on_range right (Fin.natAdd m) (by
        intro x y xy
        exact Nat.add_lt_add_left xy m) (disjointPartner left right)
        (by intro x; simp [disjointPartner, Fin.addCases_right]) ij jk kl ik jl
      exacts [rightRange i rightI, rightRange j rightJ, rightRange k rightK, rightRange l rightL]

/-- The first disk retains each of its pairs in the consecutive placement. -/
@[simp] theorem disjoint_partner_left {m n : Nat} (left : BoundaryMatching m)
    (right : BoundaryMatching n) (i : Fin m) :
    (disjoint left right).partner (Fin.castAdd n i) = Fin.castAdd n (left.partner i) := by
  simp [disjoint, disjointPartner]

/-- The second disk retains each of its pairs in the consecutive placement. -/
@[simp] theorem disjoint_partner_right {m n : Nat} (left : BoundaryMatching m)
    (right : BoundaryMatching n) (j : Fin n) :
    (disjoint left right).partner (Fin.natAdd m j) = Fin.natAdd m (right.partner j) := by
  simp [disjoint, disjointPartner, Fin.addCases_right]

end KnotLab.MatchingSurgery
`;export{e as default};