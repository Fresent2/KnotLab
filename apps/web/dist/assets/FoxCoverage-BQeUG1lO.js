var e=`import Mathlib.Data.Finset.Card
import Mathlib.Data.List.Nodup

/-! # Finite arc and port ownership certificates
A finite list of (port,owner) pairs passes only when it has the expected size,
no duplicated port and all port indices lie in the permitted range. Counting
and finite-set inclusion then imply exact coverage and a unique owner.
-/
namespace KnotLab.FoxCoverage

/-- A finite coverage test, using only integer indices and equality. -/
def check (size : Nat) (assignments : List (Nat × Nat)) : Bool :=
  assignments.length == size && decide (assignments.map Prod.fst).Nodup &&
  assignments.all (fun p => p.1 < size)

/-- Every valid index occurs exactly once, in an arbitrary listing order. -/
theorem check_sound (size : Nat) (assignments : List (Nat × Nat))
    (h : check size assignments = true) :
    (assignments.map Prod.fst).Perm (List.range size) := by
  simp only [check, Bool.and_eq_true, beq_iff_eq, decide_eq_true_eq] at h
  obtain ⟨⟨hl,hn⟩,hb⟩ := h
  apply List.perm_of_nodup_nodup_toFinset_eq hn List.nodup_range
  apply Finset.eq_of_subset_of_card_le
  · intro p hp
    obtain ⟨a,ha,rfl⟩ := List.mem_map.mp (List.mem_toFinset.mp hp)
    have bound := List.all_eq_true.mp hb a ha
    simpa using bound
  · simp only [List.toFinset_card_of_nodup hn, List.toFinset_card_of_nodup List.nodup_range,
      List.length_map, List.length_range, hl, Nat.le_refl]

/-- In particular every port/arc in range belongs to one and only one owner. -/
theorem unique_owner (size : Nat) (assignments : List (Nat × Nat))
    (h : check size assignments = true) (p : Nat) (hp : p < size) :
    ∃! owner : Nat, (p,owner) ∈ assignments := by
  have perm := check_sound size assignments h
  have mem : p ∈ assignments.map Prod.fst := perm.mem_iff.mpr (List.mem_range.mpr hp)
  obtain ⟨⟨a,owner⟩,hpair,heq⟩ := List.mem_map.mp mem
  dsimp at heq
  subst a
  refine ⟨owner,hpair,?_⟩
  intro other hother
  have hn : (assignments.map Prod.fst).Nodup := by
    exact of_decide_eq_true (Bool.and_eq_true_iff.mp (Bool.and_eq_true_iff.mp h).1).2
  have hh : (p,other) = (p,owner) := List.inj_on_of_nodup_map hn hother hpair rfl
  exact congrArg Prod.snd hh

/-- A passed list has no incidences outside the declared port/arc universe. -/
theorem owner_in_range (size : Nat) (assignments : List (Nat × Nat))
    (h : check size assignments = true) {p owner : Nat} (hp : (p,owner) ∈ assignments) :
    p < size := by
  have perm := check_sound size assignments h
  exact List.mem_range.mp (perm.mem_iff.mp (List.mem_map.mpr ⟨(p,owner),hp,rfl⟩))

end KnotLab.FoxCoverage
`;export{e as default};