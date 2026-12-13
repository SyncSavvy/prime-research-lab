import Mathlib.NumberTheory.Divisors
import Mathlib.Data.Nat.Prime.Basic
import Mathlib.Data.Nat.Choose.Sum
import Mathlib.Tactic.Linarith
import PrimeLab.Geometry.DivisorCount

/-!
# Geometric Divisor Moments (`DEF-0008`, `THM-0006`, `THM-0008`)

Formalizes the finite arithmetic core of the Geometric Divisor Moments theory
(ingested from GitHub Issue #8 / `INB-0005` and reviewed in `REV-0005`):

* `divisorPairsLe n` models the lower-half divisor set `{d | n : d² ≤ n}`
* `divisorMoment k n` models `M_k(n) = ∑_{d | n, d² ≤ n} (d² + (n/d)²)^k`
* `orderedDivisorMoment k n` models `S_k(n) = ∑_{d | n} (d² + (n/d)²)^k`
* `excessMoment k n` models `G_k(n) = M_k(n) - (1 + n²)^k`

Certified theorems (zero `sorry`, standard axioms only):
1. `divisorMoment_at_one` & `excessMoment_at_one`: boundary values at `n = 1`.
2. `two_mul_divisorMoment_eq`: exact involution + diagonal identity
   `2 * M_k(n) = S_k(n) + (if IsSquare n then (2*n)^k else 0)`.
3. `two_mul_divisorMoment_eq_binom`: full binomial expansion in `ℕ` (`THM-0006`).
4. `divisorMoment_zero_eq_cFun`: `M_0(n) = c(n)` (linking `DEF-0008` and `DEF-0005`).
5. `composite_excessMoment_ge` & `excessMoment_eq_zero_iff_prime`:
   composite AM-GM lower bound `G_k(n) ≥ (2n)^k` and primality criterion `G_k(n) = 0 ↔ Nat.Prime n`
   for `n ≥ 2` (`THM-0008`).
-/

open scoped BigOperators
open scoped Classical

namespace PrimeLab.Geometry

/-- Lower-half divisor set `{d ∣ n : d² ≤ n}` indexing unordered divisor pairs (`DEF-0008`). -/
def divisorPairsLe (n : ℕ) : Finset ℕ :=
  n.divisors.filter (fun d => d * d ≤ n)

/-- Geometric divisor moment of order `k`: `M_k(n) = ∑_{d ∣ n, d² ≤ n} (d² + (n/d)²)^k` (`DEF-0008`). -/
def divisorMoment (k n : ℕ) : ℕ :=
  ∑ d ∈ divisorPairsLe n, (d ^ 2 + (n / d) ^ 2) ^ k

/-- Ordered divisor moment sum: `S_k(n) = ∑_{d ∣ n} (d² + (n/d)²)^k`. -/
def orderedDivisorMoment (k n : ℕ) : ℕ :=
  ∑ d ∈ n.divisors, (d ^ 2 + (n / d) ^ 2) ^ k

/-- Excess geometric moment `G_k(n) = M_k(n) - (1 + n²)^k` (`DEF-0008`, `THM-0008`). -/
def excessMoment (k n : ℕ) : ℕ :=
  divisorMoment k n - (1 + n ^ 2) ^ k

/-- Boundary value at `n = 1`: `M_k(1) = 2^k` (`THM-0006`). -/
theorem divisorMoment_at_one (k : ℕ) : divisorMoment k 1 = 2 ^ k := by
  have hset : divisorPairsLe 1 = {1} := by decide
  rw [divisorMoment, hset, Finset.sum_singleton]
  norm_num

/-- Boundary value at `n = 1`: `G_k(1) = 0` (even though `1` is not prime, `THM-0008`). -/
theorem excessMoment_at_one (k : ℕ) : excessMoment k 1 = 0 := by
  rw [excessMoment, divisorMoment_at_one]
  norm_num

/-- Involution symmetry: the strictly-lower and strictly-upper divisor halves have equal moment sums. -/
private theorem sum_divisors_lt_eq_gt (k n : ℕ) :
    ∑ d ∈ n.divisors.filter (fun d => d * d < n), (d ^ 2 + (n / d) ^ 2) ^ k =
      ∑ d ∈ n.divisors.filter (fun d => n < d * d), (d ^ 2 + (n / d) ^ 2) ^ k := by
  refine Finset.sum_bij (fun d _ => n / d) ?_ ?_ ?_ ?_
  · intro d hd
    simp only [Finset.mem_filter, Nat.mem_divisors] at hd ⊢
    obtain ⟨⟨hdvd, hn0⟩, hlt⟩ := hd
    have hmul : d * (n / d) = n := Nat.mul_div_cancel' hdvd
    have hd_lt : d < n / d := by nlinarith
    refine ⟨⟨Nat.div_dvd_of_dvd hdvd, hn0⟩, ?_⟩
    nlinarith
  · intro d₁ hd₁ d₂ hd₂ heq
    dsimp only at heq
    simp only [Finset.mem_filter, Nat.mem_divisors] at hd₁ hd₂
    have h1 : d₁ * (n / d₁) = n := Nat.mul_div_cancel' hd₁.1.1
    have h2 : d₂ * (n / d₂) = n := Nat.mul_div_cancel' hd₂.1.1
    have hq_pos : 0 < n / d₁ := Nat.pos_of_ne_zero fun hq0 => by
      rw [hq0, mul_zero] at h1
      exact hd₁.1.2 h1.symm
    rw [heq] at h1
    rw [heq] at hq_pos
    exact Nat.eq_of_mul_eq_mul_right hq_pos (h1.trans h2.symm)
  · intro b hb
    simp only [Finset.mem_filter, Nat.mem_divisors] at hb
    obtain ⟨⟨hb_dvd, hn0⟩, hgt⟩ := hb
    refine ⟨n / b, ?_, Nat.div_div_self hb_dvd hn0⟩
    simp only [Finset.mem_filter, Nat.mem_divisors]
    have hmul : b * (n / b) = n := Nat.mul_div_cancel' hb_dvd
    have hq_pos : 0 < n / b := Nat.pos_of_ne_zero fun hq0 => by
      rw [hq0, mul_zero] at hmul
      exact hn0 hmul.symm
    have ha_lt : n / b < b := by nlinarith
    refine ⟨⟨Nat.div_dvd_of_dvd hb_dvd, hn0⟩, ?_⟩
    nlinarith
  · intro d hd
    simp only [Finset.mem_filter, Nat.mem_divisors] at hd
    rw [Nat.div_div_self hd.1.1 hd.1.2, add_comm]

/-- Diagonal divisor contribution equals `(2 * n)^k` when `n` is a perfect square, else `0`. -/
private theorem sum_divisors_eq_sq {k n : ℕ} (hn : 1 ≤ n) :
    ∑ d ∈ n.divisors.filter (fun d => d * d = n), (d ^ 2 + (n / d) ^ 2) ^ k =
      if IsSquare n then (2 * n) ^ k else 0 := by
  have hn0 : n ≠ 0 := by omega
  by_cases hsq : IsSquare n
  · rw [if_pos hsq]
    obtain ⟨r, hr⟩ := hsq
    have hr_dvd : r ∣ n := ⟨r, hr⟩
    have hr_pos : 0 < r := by
      by_contra h0
      have hr0 : r = 0 := by omega
      rw [hr0, mul_zero] at hr
      omega
    have hset : n.divisors.filter (fun d => d * d = n) = {r} := by
      ext d
      simp only [Finset.mem_filter, Nat.mem_divisors, Finset.mem_singleton]
      constructor
      · intro ⟨_, hd2⟩
        nlinarith
      · rintro rfl
        exact ⟨⟨hr_dvd, hn0⟩, hr.symm⟩
    rw [hset, Finset.sum_singleton]
    have hdiv : n / r = r := by
      rw [hr, Nat.mul_div_cancel_left r hr_pos]
    rw [hdiv]
    congr 1
    nlinarith
  · rw [if_neg hsq]
    have hset : n.divisors.filter (fun d => d * d = n) = ∅ := by
      ext d
      simp only [Finset.mem_filter, Finset.not_mem_empty, iff_false]
      intro ⟨_, hd2⟩
      exact hsq ⟨d, hd2.symm⟩
    rw [hset, Finset.sum_empty]

/-- Master involution + diagonal identity: `2 * M_k(n) = S_k(n) + (2*n)^k * I_square(n)` (`THM-0006`). -/
theorem two_mul_divisorMoment_eq {k n : ℕ} (hn : 1 ≤ n) :
    2 * divisorMoment k n =
      orderedDivisorMoment k n + (if IsSquare n then (2 * n) ^ k else 0) := by
  set f : ℕ → ℕ := fun d => (d ^ 2 + (n / d) ^ 2) ^ k
  set A := n.divisors.filter (fun d => d * d < n)
  set E := n.divisors.filter (fun d => d * d = n)
  set B := n.divisors.filter (fun d => n < d * d)
  have hAE_disj : Disjoint A E := by
    rw [Finset.disjoint_filter]
    intro d _ h1 h2
    omega
  have hLe_eq : divisorPairsLe n = A ∪ E := by
    ext d
    simp only [divisorPairsLe, A, E, Finset.mem_union, Finset.mem_filter]
    constructor
    · intro ⟨hd, hle⟩
      rcases lt_or_eq_of_le hle with hlt | heq
      · exact Or.inl ⟨hd, hlt⟩
      · exact Or.inr ⟨hd, heq⟩
    · rintro (⟨hd, hlt⟩ | ⟨hd, heq⟩)
      · exact ⟨hd, le_of_lt hlt⟩
      · exact ⟨hd, le_of_eq heq⟩
  have hLeB_disj : Disjoint (divisorPairsLe n) B := by
    unfold divisorPairsLe
    rw [Finset.disjoint_filter]
    intro d _ h1 h2
    omega
  have hDiv_eq : n.divisors = divisorPairsLe n ∪ B := by
    ext d
    simp only [divisorPairsLe, B, Finset.mem_union, Finset.mem_filter]
    constructor
    · intro hd
      by_cases hle : d * d ≤ n
      · exact Or.inl ⟨hd, hle⟩
      · exact Or.inr ⟨hd, by omega⟩
    · rintro (⟨hd, _⟩ | ⟨hd, _⟩) <;> exact hd
  have hM : divisorMoment k n = (∑ d ∈ A, f d) + (∑ d ∈ E, f d) := by
    rw [divisorMoment, hLe_eq, Finset.sum_union hAE_disj]
  have hS : orderedDivisorMoment k n = (∑ d ∈ A, f d) + (∑ d ∈ E, f d) + (∑ d ∈ B, f d) := by
    rw [orderedDivisorMoment, hDiv_eq, Finset.sum_union hLeB_disj, hLe_eq, Finset.sum_union hAE_disj]
  have hAB : ∑ d ∈ A, f d = ∑ d ∈ B, f d := sum_divisors_lt_eq_gt k n
  have hE : ∑ d ∈ E, f d = if IsSquare n then (2 * n) ^ k else 0 := sum_divisors_eq_sq hn
  omega

/-- Binomial expansion of the ordered divisor moment sum in `ℕ` (`THM-0006`). -/
theorem orderedDivisorMoment_eq_binom_sum (k n : ℕ) :
    orderedDivisorMoment k n =
      ∑ j ∈ Finset.range (k + 1),
        Nat.choose k j * ∑ d ∈ n.divisors, d ^ (2 * (k - j)) * (n / d) ^ (2 * j) := by
  unfold orderedDivisorMoment
  have hterm : ∀ d ∈ n.divisors,
      (d ^ 2 + (n / d) ^ 2) ^ k =
        ∑ j ∈ Finset.range (k + 1),
          Nat.choose k j * (d ^ (2 * (k - j)) * (n / d) ^ (2 * j)) := by
    intro d _
    rw [add_comm (d ^ 2) ((n / d) ^ 2), add_pow]
    refine Finset.sum_congr rfl ?_
    intro j _
    simp only [Nat.cast_id]
    rw [← pow_mul, ← pow_mul, mul_comm 2 (k - j), mul_comm 2 j]
    ring
  rw [Finset.sum_congr rfl hterm, Finset.sum_comm]
  refine Finset.sum_congr rfl ?_
  intro j _
  rw [Finset.mul_sum]

/-- Full exact arithmetic identity for geometric divisor moments (`THM-0006`). -/
theorem two_mul_divisorMoment_eq_binom {k n : ℕ} (hn : 1 ≤ n) :
    2 * divisorMoment k n =
      (∑ j ∈ Finset.range (k + 1),
        Nat.choose k j * ∑ d ∈ n.divisors, d ^ (2 * (k - j)) * (n / d) ^ (2 * j)) +
        (if IsSquare n then (2 * n) ^ k else 0) := by
  rw [two_mul_divisorMoment_eq hn, orderedDivisorMoment_eq_binom_sum]

/-- Order-0 geometric moment recovers the divisor-pair count `M_0(n) = c(n)` (`DEF-0008`, `DEF-0005`). -/
theorem divisorMoment_zero_eq_cFun {n : ℕ} (hn : 1 ≤ n) :
    divisorMoment 0 n = cFun n := by
  have h := two_mul_divisorMoment_eq (k := 0) hn
  simp only [orderedDivisorMoment, pow_zero, Finset.sum_const, smul_eq_mul, mul_one] at h
  unfold cFun
  by_cases hsq : IsSquare n
  · rw [if_pos hsq] at h
    omega
  · rw [if_neg hsq] at h
    omega

/-- Helper: `1` always belongs to `divisorPairsLe n` for `n ≥ 1`. -/
private theorem one_mem_divisorPairsLe {n : ℕ} (hn : 1 ≤ n) : 1 ∈ divisorPairsLe n := by
  simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
  exact ⟨⟨one_dvd n, by omega⟩, by omega⟩

/-- Excess moment equals the sum over all non-trivial lower-half divisor pairs `d > 1`. -/
theorem excessMoment_eq_sum_erase {k n : ℕ} (hn : 1 ≤ n) :
    excessMoment k n =
      ∑ d ∈ (divisorPairsLe n).erase 1, (d ^ 2 + (n / d) ^ 2) ^ k := by
  unfold excessMoment divisorMoment
  have hmem := one_mem_divisorPairsLe hn
  have hsplit := Finset.add_sum_erase (divisorPairsLe n) (fun d => (d ^ 2 + (n / d) ^ 2) ^ k) hmem
  simp only [one_pow, Nat.div_one] at hsplit
  rw [← hsplit, Nat.add_sub_cancel_left]

/-- Elementary AM-GM lower bound in `ℕ`: for `d ∣ n`, `2 * n ≤ d² + (n/d)²`. -/
private theorem two_mul_n_le_sq_add_div_sq {d n : ℕ} (hd : d ∣ n) :
    2 * n ≤ d ^ 2 + (n / d) ^ 2 := by
  have hmul : d * (n / d) = n := Nat.mul_div_cancel' hd
  have h2 : 2 * (d * (n / d)) ≤ d ^ 2 + (n / d) ^ 2 := by
    zify
    nlinarith [sq_nonneg ((d : ℤ) - (n / d : ℤ))]
  rwa [hmul] at h2

/-- Composite AM-GM lower bound: for composite `n ≥ 2`, `G_k(n) ≥ (2 * n)^k` (`THM-0008`). -/
theorem composite_excessMoment_ge {k n : ℕ} (hn : 2 ≤ n) (hnp : ¬ Nat.Prime n) :
    (2 * n) ^ k ≤ excessMoment k n := by
  rw [excessMoment_eq_sum_erase (by omega)]
  set p := n.minFac
  have hp_prime : Nat.Prime p := Nat.minFac_prime (by omega)
  have hp_dvd : p ∣ n := Nat.minFac_dvd n
  have hp_sq : p * p ≤ n := by
    simpa only [sq] using Nat.minFac_sq_le_self (by omega) hnp
  have hp_ne1 : p ≠ 1 := hp_prime.ne_one
  have hp_mem : p ∈ (divisorPairsLe n).erase 1 := by
    rw [Finset.mem_erase]
    refine ⟨hp_ne1, ?_⟩
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
    exact ⟨⟨hp_dvd, by omega⟩, hp_sq⟩
  calc
    (2 * n) ^ k ≤ (p ^ 2 + (n / p) ^ 2) ^ k :=
      Nat.pow_le_pow_left (two_mul_n_le_sq_add_div_sq hp_dvd) k
    _ ≤ ∑ d ∈ (divisorPairsLe n).erase 1, (d ^ 2 + (n / d) ^ 2) ^ k :=
      Finset.single_le_sum (f := fun d => (d ^ 2 + (n / d) ^ 2) ^ k) (fun _ _ => Nat.zero_le _) hp_mem

/-- Primality criterion via geometric excess moment: for `n ≥ 2`, `G_k(n) = 0 ↔ Nat.Prime n` (`THM-0008`). -/
theorem excessMoment_eq_zero_iff_prime {k n : ℕ} (hn : 2 ≤ n) :
    excessMoment k n = 0 ↔ Nat.Prime n := by
  constructor
  · intro h0
    by_contra hnp
    have hlb := composite_excessMoment_ge (k := k) hn hnp
    have hpos : 1 ≤ (2 * n) ^ k := Nat.one_le_pow k (2 * n) (by omega)
    omega
  · intro hp
    rw [excessMoment_eq_sum_erase (by omega)]
    have hempty : (divisorPairsLe n).erase 1 = ∅ := by
      ext d
      simp only [Finset.mem_erase, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors,
        Finset.not_mem_empty, iff_false]
      rintro ⟨hd1, ⟨hd_dvd, _⟩, hd_sq⟩
      rcases (Nat.dvd_prime hp).mp hd_dvd with rfl | rfl
      · exact hd1 rfl
      · nlinarith
    rw [hempty, Finset.sum_empty]

/-- Order-0 sharpness boundary (`REV-0006` / Issue #11): for `n ≥ 2`, `G_0(n) = 1 ↔ τ(n) ∈ {3, 4}`. -/
theorem excessMoment_zero_eq_one_iff {n : ℕ} (hn : 2 ≤ n) :
    excessMoment 0 n = 1 ↔ n.divisors.card = 3 ∨ n.divisors.card = 4 := by
  unfold excessMoment
  rw [divisorMoment_zero_eq_cFun (by omega), pow_zero]
  unfold cFun
  omega

/-- Sharpness attainment at prime squares: for prime `p`, `G_k(p²) = (2 * p²)^k` (`THM-0008`). -/
theorem excessMoment_prime_sq {k p : ℕ} (hp : Nat.Prime p) :
    excessMoment k (p ^ 2) = (2 * p ^ 2) ^ k := by
  have hp2 : 2 ≤ p := hp.two_le
  have hn1 : 1 ≤ p ^ 2 := by nlinarith
  rw [excessMoment_eq_sum_erase hn1]
  have hset : (divisorPairsLe (p ^ 2)).erase 1 = {p} := by
    ext d
    simp only [Finset.mem_erase, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors,
      Finset.mem_singleton]
    constructor
    · rintro ⟨hd1, ⟨hd_dvd, _⟩, hd_sq⟩
      rcases (Nat.dvd_prime_pow hp).mp hd_dvd with ⟨i, hi, rfl⟩
      have hi' : i = 0 ∨ i = 1 ∨ i = 2 := by omega
      rcases hi' with rfl | rfl | rfl
      · exact absurd rfl hd1
      · simp
      · simp only [pow_two] at hd_sq
        nlinarith
    · rintro rfl
      refine ⟨hp.ne_one, ⟨⟨d, by ring⟩, by nlinarith⟩, by nlinarith⟩
  rw [hset, Finset.sum_singleton]
  have hdiv : p ^ 2 / p = p := by
    rw [pow_two, Nat.mul_div_cancel_left p (by omega)]
  rw [hdiv]
  congr 1
  ring

end PrimeLab.Geometry
