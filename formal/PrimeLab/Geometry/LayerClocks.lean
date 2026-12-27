import Mathlib.Data.Nat.Prime.Defs

/-!
# QST-0004 · Clocks and the ordered moving chain

The departure column is n, the arrival column is n+1. Exact phases use ticks
of π/(2j). Held and transported directions use quarter turns. No approximation
or interpolation occurs. The only arrow at column 1 is the base.
-/

namespace PrimeLab.Geometry.LayerClocks

/-- Phase of a born layer in units of π/(2j). -/
def tick (n j : ℕ) : ℕ := (n - j * j) % (4 * j)

/-- Local arrow shown between two consecutive multiples of j. -/
def held (n j : ℕ) : ℕ := (n / j - j) % 4

/-- Number of base steps until the next local turn, including that step. -/
def waitSteps (n j : ℕ) : ℕ := j - n % j

def Birth (n : ℕ) : Prop := n.sqrt < (n + 1).sqrt

theorem birth_iff_square (n : ℕ) :
    Birth n ↔ n + 1 = (n.sqrt + 1) * (n.sqrt + 1) := by
  have h := Nat.lt_succ_sqrt n
  change n < (n.sqrt + 1) * (n.sqrt + 1) at h
  change n.sqrt + 1 ≤ (n + 1).sqrt ↔ _
  rw [Nat.le_sqrt]
  omega

theorem birth_iff_half (n : ℕ) :
    Birth n ↔ n = n.sqrt * n.sqrt + 2 * n.sqrt := by
  rw [birth_iff_square, Nat.succ_mul, Nat.mul_succ]
  omega

theorem tick_step {n j : ℕ} (hj : j ≤ n.sqrt) :
    tick (n + 1) j = (tick n j + 1) % (4 * j) := by
  have h := Nat.le_sqrt.mp hj
  unfold tick
  rw [Nat.mod_add_mod, show n + 1 - j * j = n - j * j + 1 by omega]

theorem tick_at_birth (j : ℕ) : tick (j * j) j = 0 := by
  simp [tick]

theorem last_tick (n : ℕ) : tick n n.sqrt = n - n.sqrt * n.sqrt := by
  by_cases h : n = 0
  · subst n
    rfl
  have hp := mt Nat.sqrt_eq_zero.mp h
  have hb := Nat.sqrt_le_add n
  exact Nat.mod_eq_of_lt (by omega)

theorem recover_column (n : ℕ) : n.sqrt * n.sqrt + tick n n.sqrt = n := by
  rw [last_tick, Nat.add_sub_of_le (Nat.sqrt_le n)]

theorem recover_injective {n m : ℕ} (ha : n.sqrt = m.sqrt)
    (ht : tick n n.sqrt = tick m m.sqrt) : n = m := by
  have he := recover_column n
  rw [ht, ha] at he
  exact he.symm.trans (recover_column m)

theorem birth_iff_tick (n : ℕ) : Birth n ↔ tick n n.sqrt = 2 * n.sqrt := by
  rw [birth_iff_half, last_tick]
  have hl := Nat.sqrt_le n
  omega

/-- At n=0 the tuple is empty. From every positive column the *last local*
arrow points west exactly one step before a birth. -/
theorem birth_iff_held {n : ℕ} (hn : 0 < n) : Birth n ↔ held n n.sqrt = 2 := by
  have hp : 0 < n.sqrt := Nat.pos_of_ne_zero (mt Nat.sqrt_eq_zero.mp hn.ne')
  have hu := Nat.sqrt_le_add n
  have h2 := Nat.le_div_iff_mul_le (x := n.sqrt + 2) (y := n) hp
  have h3 := Nat.le_div_iff_mul_le (x := n.sqrt + 3) (y := n) hp
  rw [Nat.add_mul, Nat.two_mul] at h2
  rw [Nat.add_mul, Nat.succ_mul 2, Nat.two_mul] at h3
  rw [birth_iff_half, held, Nat.mod_eq_of_lt (show n / n.sqrt - n.sqrt < 4 by omega)]
  omega

/-- Read the local arrow and its next tick directly from the exact phase. -/
theorem held_from_tick {n j : ℕ} (hp : 0 < j) (hj : j ≤ n.sqrt) :
    held n j = tick n j / j := by
  have he : n - j * j + j * j = n := Nat.sub_add_cancel (Nat.le_sqrt.mp hj)
  have hd := Nat.add_mul_div_right (n-j*j) j hp
  rw [he] at hd
  rw [held, hd, Nat.add_sub_cancel, tick, Nat.mul_comm 4 j, Nat.mod_mul_right_div_self]

theorem wait_from_tick {n j : ℕ} (hj : j ≤ n.sqrt) :
    waitSteps n j = j - tick n j % j := by
  have h := Nat.add_mul_mod_self_right (n-j*j) j j
  rw [Nat.sub_add_cancel (Nat.le_sqrt.mp hj)] at h
  rw [waitSteps, tick, Nat.mod_mul_left_mod, h]

/-- The invisible future layer, extended one step backwards. The +4 avoids
truncated subtraction. This is a local phase, not the old last arrow. -/
theorem future_phase {j : ℕ} (hj : 0 < j) :
    ((j * j - 1) / j + 4 - j) % 4 = 3 := by
  have hp := Nat.mul_pos hj hj
  have he : j * j - 1 + 1 = j * j := by omega
  have hd : j ∣ j * j - 1 + 1 := by rw [he]; exact dvd_mul_right _ _
  have h := Nat.succ_div_of_dvd hd
  rw [he, Nat.mul_div_cancel_left j hj] at h
  omega

/-- The same hypothetical arrow already points south for an entire
interval of j columns. This angle alone does not identify the last one. -/
theorem future_plateau {j n : ℕ} (hj : 0 < j) (hl : j*j-j ≤ n) (hu : n < j*j) :
    (n / j + 4 - j) % 4 = 3 := by
  have he : n / j = j-1 := by
    apply Nat.div_eq_of_lt_le
    · rwa [Nat.sub_mul, Nat.one_mul]
    · rwa [Nat.sub_add_cancel hj]
  omega

theorem wait_one_iff (n : ℕ) {j : ℕ} (hj : 0 < j) :
    waitSteps n j = 1 ↔ j ∣ n + 1 := by
  have hm := Nat.mod_lt n hj
  rw [waitSteps, Nat.dvd_iff_mod_eq_zero, ← Nat.mod_add_mod n j 1]
  by_cases h : n % j + 1 < j
  · rw [Nat.mod_eq_of_lt h]
    omega
  · rw [show n % j + 1 = j by omega, Nat.mod_self]
    omega

/-- The distance to the next square can be read from the last clock alone
when the number of clocks is known. At zero the next birth is one step away. -/
def toBirth (n : ℕ) := 2 * n.sqrt + 1 - tick n n.sqrt

theorem next_square (n : ℕ) : n + toBirth n = (n.sqrt + 1) * (n.sqrt + 1) := by
  have hl := Nat.sqrt_le n
  have hu := Nat.sqrt_le_add n
  rw [toBirth, last_tick, Nat.mul_succ (n.sqrt+1) n.sqrt, Nat.succ_mul n.sqrt n.sqrt]
  omega

theorem toBirth_one (n : ℕ) : toBirth n = 1 ↔ Birth n := by
  rw [birth_iff_square, ← next_square]
  omega

theorem last_held_le_two {n : ℕ} (hn : 0 < n) : held n n.sqrt ≤ 2 := by
  have hp : 0 < n.sqrt := Nat.pos_of_ne_zero (mt Nat.sqrt_eq_zero.mp hn.ne')
  have hu := Nat.sqrt_le_add n
  have h3 := Nat.le_div_iff_mul_le (x := n.sqrt + 3) (y := n) hp
  rw [Nat.add_mul, Nat.succ_mul 2, Nat.two_mul] at h3
  unfold held
  omega

theorem wait_step (n : ℕ) {j : ℕ} (hj : 0 < j) :
    waitSteps (n+1) j = if waitSteps n j = 1 then j else waitSteps n j - 1 := by
  have hm := Nat.mod_lt n hj
  unfold waitSteps
  rw [← Nat.mod_add_mod n j 1]
  split
  · rw [show n % j + 1 = j by omega, Nat.mod_self]; omega
  · rw [Nat.mod_eq_of_lt (show n % j + 1 < j by omega)]; omega

/-- At any positive offset h, the clock rings iff h is congruent to the
waiting time. A full period j represents zero modulo j. -/
theorem wait_hit (n h : ℕ) {j : ℕ} (hj : 0 < j) :
    h % j = waitSteps n j % j ↔ j ∣ n + h := by
  have hn := Nat.mod_lt n hj
  have hh := Nat.mod_lt h hj
  rw [waitSteps, Nat.dvd_iff_mod_eq_zero, Nat.add_mod]
  by_cases z : n % j = 0
  · rw [z, Nat.sub_zero, Nat.mod_self, Nat.zero_add, Nat.mod_eq_of_lt hh]
  rw [Nat.mod_eq_of_lt (show j - n % j < j by omega)]
  by_cases lt : n % j + h % j < j
  · rw [Nat.mod_eq_of_lt lt]; omega
  rw [Nat.mod_eq_sub_mod (by omega : j ≤ n % j + h % j),
    Nat.mod_eq_of_lt (show n % j + h % j - j < j by omega)]
  omega

/-- Anchor every local waiting time to the next birth. Adding the square
to the wait avoids any subtraction of natural numbers below zero. -/
theorem clock_alignment (n : ℕ) {j : ℕ} (hj : 0 < j) :
    (waitSteps n j + (n.sqrt + 1) * (n.sqrt + 1)) % j = toBirth n % j := by
  have hd := (wait_hit n (waitSteps n j) hj).mp rfl
  rw [← next_square n, ← Nat.add_assoc, Nat.add_comm (waitSteps n j) n,
    ← Nat.mod_add_mod, Nat.mod_eq_zero_of_dvd hd, Nat.zero_add]

/-- The reference phase at birth is subtracted separately for each arrow. -/
def floors (n : ℕ) : ℕ → ℕ
  | 0 => 0
  | a + 1 => floors n a + n / (a + 1)

def heading (n a : ℕ) : Fin 4 :=
  ⟨(floors n a - floors (a*a) a) % 4, by omega⟩

/-- Number of turns in the prefix including the base. -/
def turns (n : ℕ) : ℕ → ℕ
  | 0 => 0
  | a + 1 => turns n a + if a + 1 ∣ n + 1 then 1 else 0

theorem floors_mono {u v : ℕ} (hu : u ≤ v) (a : ℕ) : floors u a ≤ floors v a := by
  induction a with
  | zero => exact le_rfl
  | succ a ih => exact Nat.add_le_add ih (Nat.div_le_div_right hu)

theorem floors_step (n a : ℕ) : floors (n+1) a = floors n a + turns n a := by
  induction a with
  | zero => rfl
  | succ a ih =>
    rw [floors, floors, turns, ih, Nat.succ_div]
    omega

theorem heading_step {n a : ℕ} (ha : a ≤ n.sqrt) :
    (heading (n+1) a).val = ((heading n a).val + turns n a) % 4 := by
  have hl := floors_mono (Nat.le_sqrt.mp ha) a
  simp only [heading, floors_step]
  omega

/-- All previous arrows turn by one quarter, possibly with a new arrow. -/
def OldRigid (n : ℕ) : Prop :=
  ∀ a, 1 ≤ a → a ≤ n.sqrt →
    (heading (n+1) a).val = ((heading n a).val + 1) % 4

/-- Ordered rigidity also requires the same length. -/
def Rigid (n : ℕ) : Prop := ¬ Birth n ∧ OldRigid n

theorem only_base {n a : ℕ} (ha : 1 ≤ a)
    (hn : ∀ j, 2 ≤ j → j ≤ a → ¬ j ∣ n + 1) : turns n a = 1 := by
  induction a with
  | zero => omega
  | succ a ih =>
    by_cases z : a = 0
    · subst a; simp [turns]
    rw [turns, if_neg (hn (a+1) (by omega) le_rfl),
      ih (by omega) (fun j hj h => hn j hj (by omega)), Nat.add_zero]

theorem old_iff_no_hits (n : ℕ) :
    OldRigid n ↔ ∀ j, 2 ≤ j → j ≤ n.sqrt → ¬ j ∣ n + 1 := by
  constructor
  · intro h j hj hj' hd
    -- Two consecutive prefixes cannot both preserve the reference direction
    -- when a joint contributes a further quarter turn.
    have h₀ := h (j-1) (by omega) (by omega)
    have h₁ := h j (by omega) hj'
    rw [heading_step (by omega)] at h₀
    rw [heading_step hj'] at h₁
    have ht : turns n j = turns n (j-1) + 1 := by
      conv => lhs; rw [← Nat.sub_add_cancel (by omega : 1 ≤ j), turns]
      rw [Nat.sub_add_cancel (by omega : 1 ≤ j), if_pos hd]
    omega
  · intro h a ha ha'
    rw [heading_step ha', only_base ha (fun j hj hja => h j hj (hja.trans ha'))]

theorem rigid_iff_no_hits (n : ℕ) :
    Rigid n ↔ ¬ Birth n ∧ ∀ j, 2 ≤ j → j ≤ n.sqrt → ¬ j ∣ n + 1 := by
  rw [Rigid, old_iff_no_hits]

/-- Dropping the newborn arrow creates precisely the prime-square exceptions. -/
theorem old_at_birth {n : ℕ} (hn : 0 < n) (hb : Birth n) :
    OldRigid n ↔ Nat.Prime (n.sqrt + 1) := by
  have ha : 0 < n.sqrt := Nat.pos_of_ne_zero (mt Nat.sqrt_eq_zero.mp hn.ne')
  rw [old_iff_no_hits, (birth_iff_square n).mp hb]
  constructor
  · intro h
    apply Nat.prime_def_lt'.mpr
    exact ⟨by omega, fun j hj hj' hd => h j hj (by omega)
      (dvd_trans hd (dvd_mul_right _ _))⟩
  · intro hp j hj hj' hd
    have hm := Nat.minFac_prime (by omega : j ≠ 1)
    have hmj := Nat.minFac_dvd j
    have hd' := (hm.dvd_mul.mp (dvd_trans hmj hd)).elim id id
    have he := hp.eq_one_or_self_of_dvd _ hd'
    have hl := hm.two_le
    have hu := Nat.le_of_dvd (by omega : 0 < j) hmj
    omega

theorem rigid_iff_prime {n : ℕ} (hn : 0 < n) : Rigid n ↔ Nat.Prime (n+1) := by
  rw [rigid_iff_no_hits, Nat.prime_def_le_sqrt]
  have hmono := Nat.sqrt_le_sqrt (Nat.le_succ n)
  constructor
  · rintro ⟨hb, h⟩
    unfold Birth at hb
    exact ⟨by omega, fun j hj h' => h j hj (by omega)⟩
  · rintro ⟨_, hp⟩
    have ha : 0 < n.sqrt := Nat.pos_of_ne_zero (mt Nat.sqrt_eq_zero.mp hn.ne')
    refine ⟨fun hb => hp (n.sqrt + 1) (by omega) hb ?_, fun j hj h => hp j hj (h.trans hmono)⟩
    rw [(birth_iff_square n).mp hb]
    exact dvd_mul_right _ _

theorem rigid_iff_clocks {n : ℕ} (hn : 0 < n) :
    Rigid n ↔ held n n.sqrt ≠ 2 ∧ ∀ j, 2 ≤ j → j ≤ n.sqrt → waitSteps n j ≠ 1 := by
  rw [rigid_iff_no_hits, birth_iff_held hn]
  refine and_congr_right fun _ => ?_
  constructor <;> intro h j hj hj' <;> simpa only [ne_eq, wait_one_iff n (by omega : 0 < j)] using h j hj hj'

/-- Integer unit vectors with the same orientation as the settled drawing. -/
def xy (u : Fin 4) : ℤ × ℤ :=
  match u.val with
  | 0 => (1,0)
  | 1 => (0,1)
  | 2 => (-1,0)
  | _ => (0,-1)

/-- Squared distance to the old vector after its counterclockwise 90° turn. -/
def edgeCost (u v : Fin 4) : ℕ :=
  ((xy v).1 + (xy u).2).natAbs ^ 2 + ((xy v).2 - (xy u).1).natAbs ^ 2

theorem edgeCost_zero : ∀ u v : Fin 4, edgeCost u v = 0 ↔ v.val = (u.val + 1) % 4 := by
  decide

def costSum (n : ℕ) : ℕ → ℕ
  | 0 => 0
  | a + 1 => costSum n a + edgeCost (heading n (a+1)) (heading (n+1) (a+1))

/-- D is indexed by the *arrival* column, as in compareLayerChains. -/
def D (k : ℕ) : ℕ := (k.sqrt - (k-1).sqrt) + costSum (k-1) (k-1).sqrt

theorem costSum_zero (n m : ℕ) :
    costSum n m = 0 ↔ ∀ a, 1 ≤ a → a ≤ m →
      (heading (n+1) a).val = ((heading n a).val + 1) % 4 := by
  induction m with
  | zero => exact ⟨fun _ a ha ha' => by omega, fun _ => rfl⟩
  | succ m ih =>
    rw [costSum, Nat.add_eq_zero_iff, ih, edgeCost_zero]
    constructor
    · rintro ⟨h,h'⟩ a ha ha'
      by_cases e : a = m+1
      · subst a; exact h'
      exact h a ha (by omega)
    · intro h
      exact ⟨fun a ha h' => h a ha (by omega), h (m+1) (by omega) le_rfl⟩

theorem edgeCost_ne_one : ∀ u v : Fin 4, edgeCost u v ≠ 1 := by
  decide

theorem costSum_ne_one (n m : ℕ) : costSum n m ≠ 1 := by
  induction m with
  | zero => simp [costSum]
  | succ m ih =>
    rw [costSum]
    have h := edgeCost_ne_one (heading n (m+1)) (heading (n+1) (m+1))
    omega

theorem D_one_iff {n : ℕ} (hn : 0 < n) :
    D (n+1) = 1 ↔ Birth n ∧ Nat.Prime (n.sqrt + 1) := by
  have h := costSum_ne_one n n.sqrt
  rw [D, Nat.add_sub_cancel]
  by_cases hb : Birth n
  · have he := (birth_iff_square n).mp hb
    have hs : (n+1).sqrt = n.sqrt + 1 := by rw [he, Nat.sqrt_eq]
    rw [hs, Nat.add_sub_cancel_left, and_iff_right hb, ← old_at_birth hn hb,
      OldRigid, ← costSum_zero]
    omega
  · unfold Birth at hb
    unfold Birth
    omega

theorem D_zero_iff_rigid (n : ℕ) : D (n+1) = 0 ↔ Rigid n := by
  rw [D, Nat.add_sub_cancel, Nat.add_eq_zero_iff, costSum_zero]
  unfold Rigid OldRigid Birth
  exact and_congr (by omega) Iff.rfl

theorem D_zero_iff_prime {k : ℕ} (hk : 2 ≤ k) : D k = 0 ↔ Nat.Prime k := by
  cases k with
  | zero => omega
  | succ n => exact (D_zero_iff_rigid n).trans (rigid_iff_prime (by omega))

theorem old_iff_prime_or_prime_square {n : ℕ} (hn : 0 < n) :
    OldRigid n ↔ Nat.Prime (n+1) ∨ (Birth n ∧ Nat.Prime (n.sqrt + 1)) := by
  rw [← rigid_iff_prime hn, Rigid]
  by_cases hb : Birth n
  · simp [hb, old_at_birth hn hb]
  · simp [hb]

/-- Each prospective arrival strictly before the next square is determined
by the current clocks. No assertion of a hit in each interval is needed. -/
def clearAt (n h : ℕ) : Prop :=
  ∀ j, 2 ≤ j → j ≤ n.sqrt → h % j ≠ waitSteps n j % j

theorem forecast_before_birth {n h : ℕ} (hn : 0 < n) (hh : 0 < h) (hb : h < toBirth n) :
    D (n+h) = 0 ↔ clearAt n h := by
  have he : (n+h).sqrt = n.sqrt := by
    have h₁ := Nat.sqrt_le_sqrt (Nat.le_add_right n h)
    have h₂ : (n+h).sqrt < n.sqrt+1 := Nat.sqrt_lt.mpr (by rw [← next_square]; omega)
    omega
  rw [D_zero_iff_prime (by omega), Nat.prime_def_le_sqrt, he, and_iff_right (by omega)]
  unfold clearAt
  constructor <;> intro f j hj hj' <;> simpa only [ne_eq, wait_hit n h (by omega : 0 < j)] using f j hj hj'

/-- Count backwards from the known square. No table of earlier arrows
is required, only the number of layers and the last exact tick. -/
theorem forecast_from_last {n h : ℕ} (hn : 0 < n) (hh : 0 < h) (hb : h < toBirth n) :
    D (n+h) = 0 ↔ ∀ j, 2 ≤ j → j ≤ n.sqrt →
      (toBirth n - h) % j ≠ ((n.sqrt + 1) * (n.sqrt + 1)) % j := by
  rw [forecast_before_birth hn hh hb]
  unfold clearAt
  have eq : (n.sqrt + 1) * (n.sqrt + 1) = n+h + (toBirth n - h) := by
    rw [← next_square]; omega
  have same (j : ℕ) (hj : 2 ≤ j) :
      h % j = waitSteps n j % j ↔
      (toBirth n - h) % j = ((n.sqrt + 1) * (n.sqrt + 1)) % j := by
    rw [wait_hit n h (by omega : 0 < j), eq, Nat.dvd_iff_mod_eq_zero]
    have hm := Nat.mod_lt (n+h) (by omega : 0 < j)
    have hr := Nat.mod_lt (toBirth n - h) (by omega : 0 < j)
    rw [Nat.add_mod (n+h) (toBirth n - h)]
    by_cases hlt : (n+h) % j + (toBirth n - h) % j < j
    · rw [Nat.mod_eq_of_lt hlt]; omega
    rw [Nat.mod_eq_sub_mod (by omega : j ≤ (n+h) % j + (toBirth n - h) % j),
      Nat.mod_eq_of_lt (show (n+h) % j + (toBirth n - h) % j - j < j by omega)]
    omega
  constructor
  · exact fun f j hj ha he => f j hj ha ((same j hj).mpr he)
  · exact fun f j hj ha he => f j hj ha ((same j hj).mp he)

theorem boundary_blocked {n : ℕ} (hn : 0 < n) : D (n + toBirth n) ≠ 0 := by
  have ha : 0 < n.sqrt := Nat.pos_of_ne_zero (mt Nat.sqrt_eq_zero.mp hn.ne')
  have ht := next_square n
  have hl : n < n + toBirth n := by rw [ht]; exact Nat.lt_succ_sqrt n
  intro hz
  have hp := (Nat.prime_def_le_sqrt.mp ((D_zero_iff_prime (by omega)).mp hz)).2
  rw [ht, Nat.sqrt_eq] at hp
  exact hp (n.sqrt+1) (by omega) le_rfl (dvd_mul_right _ _)

/-- The new arrow always starts east in the moving frame. -/
theorem heading_birth (j : ℕ) : (heading (j*j) j).val = 0 := by
  simp [heading]

/-- Exact witnesses covering both sides of a transition. Indices 2, 3
refer to the final OLD arrow, including after a birth. -/
theorem moving_examples :
    (Birth 8 ∧ (heading 8 2).val = 2 ∧ (heading 9 2).val = 3) ∧
    (Birth 15 ∧ (heading 15 3).val = 3 ∧ (heading 16 3).val = 1) ∧
    (¬ Birth 6 ∧ (heading 6 2).val = 3) ∧
    (¬ Birth 10 ∧ (heading 11 3).val = 3) := by
  have h8 : Nat.sqrt 8 = 2 := by symm; rw [Nat.eq_sqrt]; decide
  have h15 : Nat.sqrt 15 = 3 := by symm; rw [Nat.eq_sqrt]; decide
  have h6 : Nat.sqrt 6 = 2 := by symm; rw [Nat.eq_sqrt]; decide
  have h10 : Nat.sqrt 10 = 3 := by symm; rw [Nat.eq_sqrt]; decide
  simp only [birth_iff_square, h8, h15, h6, h10]
  decide

end PrimeLab.Geometry.LayerClocks
