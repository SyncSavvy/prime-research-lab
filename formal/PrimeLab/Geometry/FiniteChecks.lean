import PrimeLab.Geometry.DivisorMomentCongruences
import Mathlib.Tactic.Ring
import Mathlib.Data.Real.Basic

open scoped BigOperators

namespace PrimeLab.Geometry

/-- Necessary residue condition. The bound on prime factors of d is
expressed as the equivalent requirement on primes above n. -/
theorem collision_unit_residue {n p d : ℕ} (hn : 2 ≤ n)
    (hc : ¬ Nat.Prime n) (hp : Nat.Prime p)
    (hd : ∀ q : ℕ, Nat.Prime q → n < q → Nat.Coprime q d)
    (he : divisorMoment 2 n = divisorMoment 2 p) :
    ∃ x : ℕ, Nat.Coprime x d ∧ divisorMoment 2 n % d = (1 + x ^ 2) ^ 2 % d := by
  refine ⟨p, hd p hp (composite_lt_prime_of_divisorMoment_eq hn hc hp he), ?_⟩
  rw [he, divisorMoment_prime hp]

/-- The branch of the mod-three obstruction where 3 does not divide n. -/
theorem moment_two_mod_three {n : ℕ} (hn : 1 ≤ n) (h : ¬ 3 ∣ n) :
    divisorMoment 2 n % 3 = cFun n % 3 := by
  have hs : ∀ a : ℕ, a ∣ n → a ^ 2 % 3 = 1 := by
    intro a ha
    have hx : a % 3 ≠ 0 := fun hz => h (dvd_trans (Nat.dvd_of_mod_eq_zero hz) ha)
    rw [pow_two, Nat.mul_mod]
    have hr : a % 3 = 1 ∨ a % 3 = 2 := by omega
    rcases hr with h1 | h2
    · rw [h1]
    · rw [h2]
  have ht : ∀ a ∈ divisorPairsLe n, (a ^ 2 + (n / a) ^ 2) ^ 2 % 3 = 1 := by
    intro a ha
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
    have hd : a ∣ n := ha.1.1
    have hu : (a ^ 2 + (n / a) ^ 2) % 3 = 2 := by
      rw [Nat.add_mod, hs a hd, hs _ (Nat.div_dvd_of_dvd hd)]
    rw [pow_two (a ^ 2 + (n / a) ^ 2), Nat.mul_mod, hu]
  have hcard : (divisorPairsLe n).card = cFun n := by
    simpa only [divisorMoment, pow_zero, Finset.sum_const, smul_eq_mul, mul_one]
      using divisorMoment_zero_eq_cFun hn
  unfold divisorMoment
  rw [Finset.sum_nat_mod, Finset.sum_congr rfl ht, Finset.sum_const, smul_eq_mul,
    mul_one, hcard]

/-- Finite variance gap after clearing denominators. The probabilistic
interpretation and the logarithmic weights are separate from this identity. -/
theorem variance_gap_sum (s : Finset ℕ) (a w : ℕ → ℝ) :
    (∑ i ∈ s, 3 * a i ^ 2 * w i ^ 2) - (∑ i ∈ s, a i * (a i + 2) * w i ^ 2) =
      ∑ i ∈ s, 2 * a i * (a i - 1) * w i ^ 2 := by
  rw [← Finset.sum_sub_distrib]
  apply Finset.sum_congr rfl
  intro i _
  ring

end PrimeLab.Geometry
