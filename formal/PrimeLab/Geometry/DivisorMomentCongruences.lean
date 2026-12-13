import Mathlib.NumberTheory.Divisors
import Mathlib.Data.Nat.Prime.Basic
import Mathlib.Tactic.Linarith
import PrimeLab.Geometry.DivisorMoments

/-!
# Congruential Obstructions for Prime–Composite Collisions of `M_2` (`LEM-0010`, `LEM-0011`, `QST-0005`)

Formalizes the finite modular obstructions proposed in GitHub Issue #22 (`INB-0008`, `REV-0008`)
for the open injectivity question `QST-0005` (`M_2(n) = M_2(p)` with `n` composite and `p` prime):

1. **Order / prime-value preliminaries:**
   * `divisorMoment_prime`: `M_k(p) = (1 + p²)^k` for prime `p`.
   * `composite_lt_prime_of_divisorMoment_eq`: if `k ≥ 1`, `n ≥ 2` composite, `p` prime, and
     `M_k(n) = M_k(p)`, then `n < p` (hence `5 ≤ p` and `Odd p`).
2. **Lemma A (`LEM-0010`, odd `n`):**
   * `sq_add_sq_sq_mod_32_of_odd`: for odd `a, b`, `(a² + b²)² % 32 = 4`.
   * `divisorMoment_two_odd_mod_32`: for odd `n ≥ 1`, `M_2(n) % 32 = (4 * c(n)) % 32`.
   * `odd_prime_composite_collision_cFun_mod_8`: if `n ≥ 2` is odd composite, `p` prime, and
     `M_2(n) = M_2(p)`, then `c(n) % 8 = 1`.
   * `odd_prime_pow_cFun_mod_8_iff` & `odd_prime_pow_collision_mod_16`:
     for an odd **prime** `q` (explicit hypothesis recorded in `REV-0008`),
     `c(q^e) % 8 = 1 ↔ e % 16 = 0 ∨ e % 16 = 1`, so any composite `q^e` (`e ≥ 2`) colliding
     with a prime satisfies `e % 16 = 0 ∨ e % 16 = 1` and `16 ≤ e`.
3. **Lemma B (`LEM-0011`, even `n = 2^v * m`, `m` odd, `v ≥ 1`):**
   * `mixedParityDivisorPairs_card_eq_tau`: exact bijection between `m.divisors` and unordered
     mixed-parity divisor pairs of `2^v * m`.
   * `divisorMoment_two_even_v1_mod_16`: `M_2(2 * m) % 16 = (9 * τ(m)) % 16` for odd `m`.
   * `divisorMoment_two_even_vge2_mod_16`: `M_2(2^v * m) % 16 = τ(m) % 16` for `v ≥ 2` and odd `m`.
   * `even_prime_composite_collision_tau_mod_16`: if `n = 2^v * m` (`v ≥ 1`, `m` odd) is composite,
     `p` prime, and `M_2(n) = M_2(p)`, then `τ(m) % 16 = 4`.
   * `no_prime_collision_pow_two`: for every `v ≥ 2` and prime `p`, `M_2(2^v) ≠ M_2(p)`.

Zero `sorry`, zero `admit`, standard axioms only.
-/

open scoped BigOperators
open scoped Classical

namespace PrimeLab.Geometry

/-- Exact value of the geometric divisor moment at a prime `p`: `M_k(p) = (1 + p²)^k`. -/
theorem divisorMoment_prime {k p : ℕ} (hp : Nat.Prime p) :
    divisorMoment k p = (1 + p ^ 2) ^ k := by
  have h1 : 1 ≤ p := hp.one_le
  have hmem : 1 ∈ divisorPairsLe p := by
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
    exact ⟨⟨one_dvd p, hp.ne_zero⟩, by omega⟩
  have hset : divisorPairsLe p = {1} := by
    ext d
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors, Finset.mem_singleton]
    constructor
    · rintro ⟨⟨hdvd, _⟩, hsq⟩
      rcases (Nat.dvd_prime hp).mp hdvd with rfl | rfl
      · rfl
      · have hp2 : 2 ≤ d := hp.two_le
        nlinarith
    · rintro rfl
      exact ⟨⟨one_dvd p, hp.ne_zero⟩, by omega⟩
  rw [divisorMoment, hset, Finset.sum_singleton]
  simp only [one_pow, Nat.div_one]

/-- If `n ≥ 2` is composite, `p` is prime, and `M_k(n) = M_k(p)`, then `n < p`. -/
theorem composite_lt_prime_of_divisorMoment_eq {k n p : ℕ}
    (hn : 2 ≤ n) (hnp : ¬ Nat.Prime n) (hp : Nat.Prime p)
    (heq : divisorMoment k n = divisorMoment k p) : n < p := by
  have h1 : 1 ≤ n := by omega
  have hsplit : divisorMoment k n = (1 + n ^ 2) ^ k + excessMoment k n := by
    unfold excessMoment
    have hmem : 1 ∈ divisorPairsLe n := by
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
      exact ⟨⟨one_dvd n, by omega⟩, by omega⟩
    have hle : (1 + n ^ 2) ^ k ≤ divisorMoment k n := by
      unfold divisorMoment
      have hs := Finset.single_le_sum (f := fun d => (d ^ 2 + (n / d) ^ 2) ^ k)
        (fun _ _ => Nat.zero_le _) hmem
      simpa only [one_pow, Nat.div_one] using hs
    omega
  have hlb : (2 * n) ^ k ≤ excessMoment k n := composite_excessMoment_ge hn hnp
  have hpos : 1 ≤ (2 * n) ^ k := Nat.one_le_pow k (2 * n) (by omega)
  have hgt : (1 + n ^ 2) ^ k < (1 + p ^ 2) ^ k := by
    rw [← divisorMoment_prime hp, ← heq, hsplit]
    omega
  have hbase : 1 + n ^ 2 < 1 + p ^ 2 := by
    by_contra hle
    push_neg at hle
    have hpow : (1 + p ^ 2) ^ k ≤ (1 + n ^ 2) ^ k := Nat.pow_le_pow_left hle k
    omega
  nlinarith

/-- Any composite `n ≥ 2` colliding with a prime `p` under `M_k` forces `p` to be odd (`p ≥ 5`). -/
private theorem collision_prime_odd {k n p : ℕ}
    (hn : 2 ≤ n) (hnp : ¬ Nat.Prime n) (hp : Nat.Prime p)
    (heq : divisorMoment k n = divisorMoment k p) : Odd p := by
  have hlt : n < p := composite_lt_prime_of_divisorMoment_eq hn hnp hp heq
  have hp_ne_two : p ≠ 2 := by omega
  exact hp.odd_of_ne_two hp_ne_two

/-- Elementary helper: any divisor of an odd natural number is odd. -/
private theorem odd_of_dvd {a b : ℕ} (hb : Odd b) (hd : a ∣ b) : Odd a := by
  rcases hd with ⟨c, rfl⟩
  exact (Nat.odd_mul.mp hb).1

/-- Elementary modular step of Lemma A: for odd `a` and `b`, `(a² + b²)² % 32 = 4`. -/
theorem sq_add_sq_sq_mod_32_of_odd {a b : ℕ} (ha : Odd a) (hb : Odd b) :
    (a ^ 2 + b ^ 2) ^ 2 % 32 = 4 := by
  rcases ha with ⟨x, rfl⟩
  rcases hb with ⟨y, rfl⟩
  have hx : 2 ∣ x * (x + 1) := by
    rcases Nat.even_or_odd x with ⟨t, rfl⟩ | ⟨t, rfl⟩
    · exact ⟨t * (t + t + 1), by ring⟩
    · exact ⟨(2 * t + 1) * (t + 1), by ring⟩
  have hy : 2 ∣ y * (y + 1) := by
    rcases Nat.even_or_odd y with ⟨t, rfl⟩ | ⟨t, rfl⟩
    · exact ⟨t * (t + t + 1), by ring⟩
    · exact ⟨(2 * t + 1) * (t + 1), by ring⟩
  rcases hx with ⟨u, hu⟩
  rcases hy with ⟨w, hw⟩
  have hsum : (2 * x + 1) ^ 2 + (2 * y + 1) ^ 2 = 8 * (u + w) + 2 := by
    nlinarith [hu, hw]
  rw [hsum]
  have hexp : (8 * (u + w) + 2) ^ 2 = 4 + 32 * (2 * (u + w) ^ 2 + (u + w)) := by ring
  rw [hexp]
  omega

/-- **Lemma A (`LEM-0010`):** for every odd `n ≥ 1`, `M_2(n) ≡ 4 · c(n) (mod 32)`. -/
theorem divisorMoment_two_odd_mod_32 {n : ℕ} (hn : 1 ≤ n) (hodd : Odd n) :
    divisorMoment 2 n % 32 = (4 * cFun n) % 32 := by
  unfold divisorMoment
  rw [Finset.sum_nat_mod]
  have hterm : ∀ d ∈ divisorPairsLe n, (d ^ 2 + (n / d) ^ 2) ^ 2 % 32 = 4 := by
    intro d hd
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hd
    have hd_dvd : d ∣ n := hd.1.1
    have hq_dvd : n / d ∣ n := Nat.div_dvd_of_dvd hd_dvd
    have hd_odd : Odd d := odd_of_dvd hodd hd_dvd
    have hq_odd : Odd (n / d) := odd_of_dvd hodd hq_dvd
    exact sq_add_sq_sq_mod_32_of_odd hd_odd hq_odd
  rw [Finset.sum_congr rfl hterm, Finset.sum_const, smul_eq_mul]
  have hcard : (divisorPairsLe n).card = cFun n := by
    have h0 := divisorMoment_zero_eq_cFun hn
    simpa only [divisorMoment, pow_zero, Finset.sum_const, smul_eq_mul, mul_one] using h0
  rw [hcard, mul_comm]

/-- **Lemma A collision obstruction (`LEM-0010`):**
If `n ≥ 2` is odd composite, `p` is prime, and `M_2(n) = M_2(p)`, then `c(n) ≡ 1 (mod 8)`. -/
theorem odd_prime_composite_collision_cFun_mod_8 {n p : ℕ}
    (hn : 2 ≤ n) (hnp : ¬ Nat.Prime n) (hodd : Odd n) (hp : Nat.Prime p)
    (heq : divisorMoment 2 n = divisorMoment 2 p) :
    cFun n % 8 = 1 := by
  have hp_odd : Odd p := collision_prime_odd hn hnp hp heq
  have hmod_n := divisorMoment_two_odd_mod_32 (by omega) hodd
  have hmod_p := divisorMoment_two_odd_mod_32 hp.one_le hp_odd
  rw [cFun_prime hp] at hmod_p
  rw [heq] at hmod_n
  have h4 : (4 * cFun n) % 32 = 4 := by
    rw [← hmod_n, hmod_p]
  omega

/-- **Lemma A prime-power characterization (`LEM-0010`, hypothesis `Nat.Prime q` explicit):**
For any prime `q` and `e : ℕ`, `c(q^e) % 8 = 1 ↔ e % 16 = 0 ∨ e % 16 = 1`. -/
theorem odd_prime_pow_cFun_mod_8_iff {q e : ℕ} (hq : Nat.Prime q) :
    cFun (q ^ e) % 8 = 1 ↔ e % 16 = 0 ∨ e % 16 = 1 := by
  unfold cFun
  rw [Nat.divisors_prime_pow hq, Finset.card_map, Finset.card_range]
  omega

/-- **Lemma A prime-power collision corollary (`LEM-0010`):**
If `q` is an odd prime, `e ≥ 2`, `p` is prime, and `M_2(q^e) = M_2(p)`, then
`(e % 16 = 0 ∨ e % 16 = 1)` and `16 ≤ e`. -/
theorem odd_prime_pow_collision_mod_16 {q e p : ℕ}
    (hq : Nat.Prime q) (hq_odd : Odd q) (he : 2 ≤ e) (hp : Nat.Prime p)
    (heq : divisorMoment 2 (q ^ e) = divisorMoment 2 p) :
    (e % 16 = 0 ∨ e % 16 = 1) ∧ 16 ≤ e := by
  have hqe_ge2 : 2 ≤ q ^ e := by
    have hq2 : 2 ≤ q := hq.two_le
    calc
      2 ≤ q := hq2
      _ = q ^ 1 := (pow_one q).symm
      _ ≤ q ^ e := Nat.pow_le_pow_right hq.pos (by omega)
  have hqe_not_prime : ¬ Nat.Prime (q ^ e) := by
    intro hpr
    have hsub := hpr.eq_one_or_self_of_dvd q (dvd_pow_self q (by omega))
    rcases hsub with h1 | hself
    · exact hq.ne_one h1
    · have hq2 : 2 ≤ q := hq.two_le
      have hgt : q < q ^ e := by
        calc
          q = q ^ 1 := (pow_one q).symm
          _ < q ^ e := Nat.pow_lt_pow_right (by omega) (by omega)
      omega
  have hqe_odd : Odd (q ^ e) := hq_odd.pow
  have hc := odd_prime_composite_collision_cFun_mod_8 hqe_ge2 hqe_not_prime hqe_odd hp heq
  have hmod := (odd_prime_pow_cFun_mod_8_iff hq).mp hc
  exact ⟨hmod, by omega⟩

/-! ### Lemma B (`LEM-0011`, even `n = 2^v * m`, `m` odd, `v ≥ 1`) -/

/-- Even-even divisor pairs contribute `0 (mod 16)` to `M_2(n)`. -/
private theorem sq_add_sq_sq_mod_16_of_even_even {a b : ℕ} (ha : Even a) (hb : Even b) :
    (a ^ 2 + b ^ 2) ^ 2 % 16 = 0 := by
  rcases ha with ⟨x, rfl⟩
  rcases hb with ⟨y, rfl⟩
  have hexp : ((x + x) ^ 2 + (y + y) ^ 2) ^ 2 = 16 * (x ^ 2 + y ^ 2) ^ 2 := by ring
  rw [hexp]
  omega

/-- Mixed-parity pair with `v = 1` (`a` odd, `b = 2 * k` with `k` odd): `(a² + b²)² % 16 = 9`. -/
private theorem sq_add_sq_sq_mod_16_of_odd_two_odd {a k : ℕ} (ha : Odd a) (hk : Odd k) :
    (a ^ 2 + (2 * k) ^ 2) ^ 2 % 16 = 9 := by
  rcases ha with ⟨x, rfl⟩
  rcases hk with ⟨y, rfl⟩
  have hx : 2 ∣ x * (x + 1) := by
    rcases Nat.even_or_odd x with ⟨t, rfl⟩ | ⟨t, rfl⟩
    · exact ⟨t * (t + t + 1), by ring⟩
    · exact ⟨(2 * t + 1) * (t + 1), by ring⟩
  have hy : 2 ∣ y * (y + 1) := by
    rcases Nat.even_or_odd y with ⟨t, rfl⟩ | ⟨t, rfl⟩
    · exact ⟨t * (t + t + 1), by ring⟩
    · exact ⟨(2 * t + 1) * (t + 1), by ring⟩
  rcases hx with ⟨u, hu⟩
  rcases hy with ⟨w, hw⟩
  have h1 : (2 * x + 1) ^ 2 = 8 * u + 1 := by nlinarith [hu]
  have h2 : (2 * (2 * y + 1)) ^ 2 = 32 * w + 4 := by nlinarith [hw]
  rw [h1, h2]
  have hexp : (8 * u + 1 + (32 * w + 4)) ^ 2 =
      9 + 16 * (4 * u ^ 2 + 32 * u * w + 64 * w ^ 2 + 5 * u + 20 * w + 1) := by ring
  rw [hexp]
  omega

/-- Mixed-parity pair with `v ≥ 2` (`a` odd, `4 ∣ b`): `(a² + b²)² % 16 = 1`. -/
private theorem sq_add_sq_sq_mod_16_of_odd_four_dvd {a b : ℕ} (ha : Odd a) (hb : 4 ∣ b) :
    (a ^ 2 + b ^ 2) ^ 2 % 16 = 1 := by
  rcases ha with ⟨x, rfl⟩
  rcases hb with ⟨y, rfl⟩
  have hx : 2 ∣ x * (x + 1) := by
    rcases Nat.even_or_odd x with ⟨t, rfl⟩ | ⟨t, rfl⟩
    · exact ⟨t * (t + t + 1), by ring⟩
    · exact ⟨(2 * t + 1) * (t + 1), by ring⟩
  rcases hx with ⟨u, hu⟩
  have h1 : (2 * x + 1) ^ 2 = 8 * u + 1 := by nlinarith [hu]
  rw [h1]
  have hexp : (8 * u + 1 + (4 * y) ^ 2) ^ 2 =
      1 + 16 * (4 * u ^ 2 + u + 16 * u * y ^ 2 + 2 * y ^ 2 + 16 * y ^ 4) := by ring
  rw [hexp]
  omega

/-- Lower-half mixed-parity divisor pairs of `n`: pairs `{d, n/d}` where `d` and `n/d` are not both even. -/
def mixedParityDivisorPairs (n : ℕ) : Finset ℕ :=
  (divisorPairsLe n).filter (fun d => ¬ (Even d ∧ Even (n / d)))

/-- Helper: odd `u` is coprime to `2^v`. -/
private theorem coprime_pow_two_of_odd {v u : ℕ} (hu : Odd u) : Nat.Coprime u (2 ^ v) := by
  have h2 : Nat.Coprime u 2 := by
    rw [Nat.coprime_two_right]
    exact hu
  exact h2.pow_right v

/-- **Bijection of Lemma B (`LEM-0011`):**
For `n = 2^v * m` (`v ≥ 1`, `m` odd), the mixed-parity lower-half divisor pairs of `n`
are in exact bijection with `m.divisors`, hence `#mixedParityDivisorPairs(2^v * m) = τ(m)`. -/
theorem mixedParityDivisorPairs_card_eq_tau {v m : ℕ} (hv : 1 ≤ v) (hm : Odd m) :
    (mixedParityDivisorPairs (2 ^ v * m)).card = m.divisors.card := by
  set n := 2 ^ v * m
  have hm_pos : 1 ≤ m := by
    rcases hm with ⟨k, rfl⟩
    omega
  have hn_pos : 1 ≤ n := Nat.mul_pos (Nat.pos_of_ne_zero (by positivity)) hm_pos
  have hn_ne0 : n ≠ 0 := by omega
  have hm_ne0 : m ≠ 0 := by omega
  have h2v_even : Even (2 ^ v) := by
    rw [Nat.even_pow]
    exact ⟨even_two, by omega⟩
  have hn_even : Even n := h2v_even.mul_right m
  symm
  refine Finset.card_bij (fun u _ => min u (n / u)) ?_ ?_ ?_
  · -- Maps `u ∈ m.divisors` into `mixedParityDivisorPairs n`
    intro u hu
    simp only [Nat.mem_divisors] at hu
    have hu_dvd_m : u ∣ m := hu.1
    have hu_odd : Odd u := odd_of_dvd hm hu_dvd_m
    have hu_dvd_n : u ∣ n := dvd_mul_of_dvd_right hu_dvd_m (2 ^ v)
    have hq_eq : n / u = 2 ^ v * (m / u) := by
      have hmul : u * (2 ^ v * (m / u)) = n := by
        calc
          u * (2 ^ v * (m / u)) = 2 ^ v * (u * (m / u)) := by ring
          _ = 2 ^ v * m := by rw [Nat.mul_div_cancel' hu_dvd_m]
      exact (Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hu_dvd_m hm_pos) hmul.symm)
    have hq_even : Even (n / u) := by
      rw [hq_eq]
      exact h2v_even.mul_right (m / u)
    have hu_not_even : ¬ Even u := Nat.not_even_iff_odd.mpr hu_odd
    simp only [mixedParityDivisorPairs, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
    by_cases hle : u ≤ n / u
    · rw [min_eq_left hle]
      refine ⟨⟨⟨hu_dvd_n, hn_ne0⟩, ?_⟩, ?_⟩
      · calc
          u * u ≤ u * (n / u) := Nat.mul_le_mul_left u hle
          _ = n := Nat.mul_div_cancel' hu_dvd_n
      · rintro ⟨he, _⟩
        exact hu_not_even he
    · push_neg at hle
      rw [min_eq_right (le_of_lt hle)]
      have hq_dvd_n : n / u ∣ n := Nat.div_dvd_of_dvd hu_dvd_n
      have hdiv_back : n / (n / u) = u := Nat.div_div_self hu_dvd_n hn_ne0
      refine ⟨⟨⟨hq_dvd_n, hn_ne0⟩, ?_⟩, ?_⟩
      · calc
          (n / u) * (n / u) ≤ (n / u) * u := Nat.mul_le_mul_left (n / u) (le_of_lt hle)
          _ = u * (n / u) := mul_comm _ _
          _ = n := Nat.mul_div_cancel' hu_dvd_n
      · rw [hdiv_back]
        rintro ⟨_, he⟩
        exact hu_not_even he
  · -- Injectivity: `u` is uniquely recovered as the odd element of `{min u (n/u), max u (n/u)}`
    intro u₁ hu₁ u₂ hu₂ heq
    dsimp only at heq
    simp only [Nat.mem_divisors] at hu₁ hu₂
    have hu₁_odd : Odd u₁ := odd_of_dvd hm hu₁.1
    have hu₂_odd : Odd u₂ := odd_of_dvd hm hu₂.1
    have hu₁_dvd_n : u₁ ∣ n := dvd_mul_of_dvd_right hu₁.1 (2 ^ v)
    have hu₂_dvd_n : u₂ ∣ n := dvd_mul_of_dvd_right hu₂.1 (2 ^ v)
    have hq₁_even : Even (n / u₁) := by
      have hmul : u₁ * (2 ^ v * (m / u₁)) = n := by
        calc
          u₁ * (2 ^ v * (m / u₁)) = 2 ^ v * (u₁ * (m / u₁)) := by ring
          _ = 2 ^ v * m := by rw [Nat.mul_div_cancel' hu₁.1]
      rw [Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hu₁.1 hm_pos) hmul.symm]
      exact h2v_even.mul_right (m / u₁)
    have hq₂_even : Even (n / u₂) := by
      have hmul : u₂ * (2 ^ v * (m / u₂)) = n := by
        calc
          u₂ * (2 ^ v * (m / u₂)) = 2 ^ v * (u₂ * (m / u₂)) := by ring
          _ = 2 ^ v * m := by rw [Nat.mul_div_cancel' hu₂.1]
      rw [Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hu₂.1 hm_pos) hmul.symm]
      exact h2v_even.mul_right (m / u₂)
    by_cases h1 : u₁ ≤ n / u₁ <;> by_cases h2 : u₂ ≤ n / u₂
    · rwa [min_eq_left h1, min_eq_left h2] at heq
    · rw [min_eq_left h1, min_eq_right (le_of_not_ge h2)] at heq
      rw [← heq] at hq₂_even
      exact absurd hq₂_even (Nat.not_even_iff_odd.mpr hu₁_odd)
    · rw [min_eq_right (le_of_not_ge h1), min_eq_left h2] at heq
      rw [heq] at hq₁_even
      exact absurd hq₁_even (Nat.not_even_iff_odd.mpr hu₂_odd)
    · rw [min_eq_right (le_of_not_ge h1), min_eq_right (le_of_not_ge h2)] at heq
      have hdiv₁ := Nat.div_div_self hu₁_dvd_n hn_ne0
      have hdiv₂ := Nat.div_div_self hu₂_dvd_n hn_ne0
      rw [← hdiv₁, heq, hdiv₂]
  · -- Surjectivity: pick the unique odd entry `u ∈ {d, n / d}`
    intro d hd
    simp only [mixedParityDivisorPairs, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hd
    obtain ⟨⟨⟨hd_dvd, _⟩, hd_sq⟩, hnot_both⟩ := hd
    have hmul : d * (n / d) = n := Nat.mul_div_cancel' hd_dvd
    have hd_pos : 0 < d := Nat.pos_of_dvd_of_pos hd_dvd hn_pos
    have hd_le_q : d ≤ n / d := by nlinarith
    rcases Nat.even_or_odd d with hd_even | hd_odd
    · have hq_odd : Odd (n / d) := by
        rw [← Nat.not_even_iff_odd]
        intro hq_even
        exact hnot_both ⟨hd_even, hq_even⟩
      have hq_dvd_n : n / d ∣ 2 ^ v * m := Nat.div_dvd_of_dvd hd_dvd
      have hq_dvd_m : n / d ∣ m :=
        (coprime_pow_two_of_odd hq_odd).dvd_of_dvd_mul_left hq_dvd_n
      refine ⟨n / d, Nat.mem_divisors.mpr ⟨hq_dvd_m, hm_ne0⟩, ?_⟩
      dsimp only
      rw [Nat.div_div_self hd_dvd hn_ne0, min_eq_right hd_le_q]
    · have hd_dvd_m : d ∣ m :=
        (coprime_pow_two_of_odd hd_odd).dvd_of_dvd_mul_left hd_dvd
      refine ⟨d, Nat.mem_divisors.mpr ⟨hd_dvd_m, hm_ne0⟩, ?_⟩
      dsimp only
      exact min_eq_left hd_le_q

/-- Helper: splitting `divisorMoment 2 n % 16` drops all even-even pairs. -/
private theorem divisorMoment_two_mod_16_eq_mixed (n : ℕ) :
    divisorMoment 2 n % 16 =
      (∑ d ∈ mixedParityDivisorPairs n, (d ^ 2 + (n / d) ^ 2) ^ 2) % 16 := by
  unfold divisorMoment mixedParityDivisorPairs
  set f : ℕ → ℕ := fun d => (d ^ 2 + (n / d) ^ 2) ^ 2
  have hpart := (Finset.sum_filter_add_sum_filter_not (divisorPairsLe n)
    (fun d => Even d ∧ Even (n / d)) f).symm
  rw [hpart, Nat.add_mod]
  have heven_zero :
      (∑ d ∈ (divisorPairsLe n).filter (fun d => Even d ∧ Even (n / d)), f d) % 16 = 0 := by
    rw [Finset.sum_nat_mod]
    have hz : ∀ d ∈ (divisorPairsLe n).filter (fun d => Even d ∧ Even (n / d)), f d % 16 = 0 := by
      intro d hd
      simp only [Finset.mem_filter] at hd
      exact sq_add_sq_sq_mod_16_of_even_even hd.2.1 hd.2.2
    rw [Finset.sum_congr rfl hz, Finset.sum_const_zero]
    rfl
  rw [heven_zero, zero_add, Nat.mod_mod]

/-- **Lemma B (`LEM-0011`, case `v = 1`):** for odd `m`, `M_2(2 * m) ≡ 9 · τ(m) (mod 16)`. -/
theorem divisorMoment_two_even_v1_mod_16 {m : ℕ} (hm : Odd m) :
    divisorMoment 2 (2 * m) % 16 = (9 * m.divisors.card) % 16 := by
  rw [divisorMoment_two_mod_16_eq_mixed (2 * m), Finset.sum_nat_mod]
  have hterm : ∀ d ∈ mixedParityDivisorPairs (2 * m),
      (d ^ 2 + (2 * m / d) ^ 2) ^ 2 % 16 = 9 := by
    intro d hd
    simp only [mixedParityDivisorPairs, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hd
    obtain ⟨⟨⟨hd_dvd, _⟩, _⟩, hnot_both⟩ := hd
    have hmul : d * (2 * m / d) = 2 * m := Nat.mul_div_cancel' hd_dvd
    rcases Nat.even_or_odd d with hd_even | hd_odd
    · have hq_odd : Odd (2 * m / d) := by
        rw [← Nat.not_even_iff_odd]
        intro hq_even
        exact hnot_both ⟨hd_even, hq_even⟩
      rcases hd_even with ⟨k, hk⟩
      have hk_eq : d = 2 * k := by omega
      have hkm : k * (2 * m / (2 * k)) = m := by
        rw [hk_eq] at hmul
        linarith
      have hk_odd : Odd k := odd_of_dvd hm ⟨2 * m / (2 * k), hkm.symm⟩
      have hq_odd' : Odd (2 * m / (2 * k)) := by rwa [← hk_eq]
      rw [hk_eq, add_comm]
      exact sq_add_sq_sq_mod_16_of_odd_two_odd hq_odd' hk_odd
    · have hq_even : Even (2 * m / d) := by
        rcases Nat.even_or_odd (2 * m / d) with he | ho
        · exact he
        · have hodd_prod : Odd (d * (2 * m / d)) := hd_odd.mul ho
          rw [hmul] at hodd_prod
          exact absurd ⟨m, by omega⟩ (Nat.not_even_iff_odd.mpr hodd_prod)
      rcases hq_even with ⟨k, hk⟩
      have hk_eq : 2 * m / d = 2 * k := by omega
      have hkm : d * k = m := by
        rw [hk_eq] at hmul
        linarith
      have hk_odd : Odd k := odd_of_dvd hm ⟨d, by linarith⟩
      rw [hk_eq]
      exact sq_add_sq_sq_mod_16_of_odd_two_odd hd_odd hk_odd
  rw [Finset.sum_congr rfl hterm, Finset.sum_const, smul_eq_mul]
  have hcard : (mixedParityDivisorPairs (2 * m)).card = m.divisors.card := by
    simpa only [pow_one] using mixedParityDivisorPairs_card_eq_tau (v := 1) (by omega) hm
  rw [hcard, mul_comm]

/-- **Lemma B (`LEM-0011`, case `v ≥ 2`):** for `v ≥ 2` and odd `m`, `M_2(2^v * m) ≡ τ(m) (mod 16)`. -/
theorem divisorMoment_two_even_vge2_mod_16 {v m : ℕ} (hv : 2 ≤ v) (hm : Odd m) :
    divisorMoment 2 (2 ^ v * m) % 16 = m.divisors.card % 16 := by
  set n := 2 ^ v * m
  have h4_dvd_n : 4 ∣ n := by
    have h4 : 4 ∣ 2 ^ v := by
      have hv' : v = (v - 2) + 2 := by omega
      rw [hv', pow_add]
      exact ⟨2 ^ (v - 2), by ring⟩
    exact dvd_mul_of_dvd_left h4 m
  rw [divisorMoment_two_mod_16_eq_mixed n, Finset.sum_nat_mod]
  have hterm : ∀ d ∈ mixedParityDivisorPairs n,
      (d ^ 2 + (n / d) ^ 2) ^ 2 % 16 = 1 := by
    intro d hd
    simp only [mixedParityDivisorPairs, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hd
    obtain ⟨⟨⟨hd_dvd, _⟩, _⟩, hnot_both⟩ := hd
    have hmul : d * (n / d) = n := Nat.mul_div_cancel' hd_dvd
    rcases Nat.even_or_odd d with hd_even | hd_odd
    · have hq_odd : Odd (n / d) := by
        rw [← Nat.not_even_iff_odd]
        intro hq_even
        exact hnot_both ⟨hd_even, hq_even⟩
      have h4_dvd_d : 4 ∣ d := by
        have hcop : Nat.Coprime 4 (n / d) := by
          have h2 : Nat.Coprime 2 (n / d) := Nat.coprime_two_left.mpr hq_odd
          simpa using h2.pow_left 2
        rw [← hmul] at h4_dvd_n
        exact hcop.dvd_of_dvd_mul_right h4_dvd_n
      rw [add_comm]
      exact sq_add_sq_sq_mod_16_of_odd_four_dvd hq_odd h4_dvd_d
    · have h4_dvd_q : 4 ∣ n / d := by
        have hcop : Nat.Coprime 4 d := by
          have h2 : Nat.Coprime 2 d := Nat.coprime_two_left.mpr hd_odd
          simpa using h2.pow_left 2
        rw [← hmul] at h4_dvd_n
        exact hcop.dvd_of_dvd_mul_left h4_dvd_n
      exact sq_add_sq_sq_mod_16_of_odd_four_dvd hd_odd h4_dvd_q
  rw [Finset.sum_congr rfl hterm, Finset.sum_const, smul_eq_mul, mul_one]
  rw [mixedParityDivisorPairs_card_eq_tau (by omega) hm]

/-- **Lemma B collision obstruction (`LEM-0011`):**
If `n = 2^v * m` (`v ≥ 1`, `m` odd) is composite, `p` is prime, and `M_2(n) = M_2(p)`,
then `τ(m) ≡ 4 (mod 16)`. -/
theorem even_prime_composite_collision_tau_mod_16 {v m p : ℕ}
    (hv : 1 ≤ v) (hm : Odd m) (hn : 2 ≤ 2 ^ v * m) (hnp : ¬ Nat.Prime (2 ^ v * m))
    (hp : Nat.Prime p) (heq : divisorMoment 2 (2 ^ v * m) = divisorMoment 2 p) :
    m.divisors.card % 16 = 4 := by
  have hp_odd : Odd p := collision_prime_odd hn hnp hp heq
  have hp_mod32 : divisorMoment 2 p % 32 = 4 := by
    rw [divisorMoment_two_odd_mod_32 hp.one_le hp_odd, cFun_prime hp]
  have hp_mod16 : divisorMoment 2 p % 16 = 4 := by omega
  rcases Nat.eq_or_lt_of_le hv with rfl | hgt
  · have hmod := divisorMoment_two_even_v1_mod_16 hm
    simp only [pow_one] at heq
    rw [heq, hp_mod16] at hmod
    omega
  · have hmod := divisorMoment_two_even_vge2_mod_16 (v := v) (by omega) hm
    rw [heq, hp_mod16] at hmod
    omega

/-- **Lemma B power-of-two corollary (`LEM-0011`):**
For every `v ≥ 2` and prime `p`, `M_2(2^v) ≠ M_2(p)` (no power of 2 collides with any prime). -/
theorem no_prime_collision_pow_two {v p : ℕ} (hv : 2 ≤ v) (hp : Nat.Prime p) :
    divisorMoment 2 (2 ^ v) ≠ divisorMoment 2 p := by
  intro heq
  have h2v_ge4 : 4 ≤ 2 ^ v := by
    calc
      4 = 2 ^ 2 := by norm_num
      _ ≤ 2 ^ v := Nat.pow_le_pow_right (by omega) hv
  have h2v_not_prime : ¬ Nat.Prime (2 ^ v) := by
    intro hpr
    have hsub := hpr.eq_one_or_self_of_dvd 2 (dvd_pow_self 2 (by omega))
    rcases hsub with h1 | hself
    · omega
    · omega
  have heq' : divisorMoment 2 (2 ^ v * 1) = divisorMoment 2 p := by
    simpa only [mul_one] using heq
  have htau := even_prime_composite_collision_tau_mod_16 (v := v) (m := 1)
    (by omega) odd_one (by simpa only [mul_one] using (by omega : 2 ≤ 2 ^ v))
    (by simpa only [mul_one] using h2v_not_prime) hp heq'
  have h1 : (1 : ℕ).divisors.card = 1 := by decide
  rw [h1] at htau
  omega

end PrimeLab.Geometry
