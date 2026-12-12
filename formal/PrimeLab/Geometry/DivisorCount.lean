import Mathlib.NumberTheory.Divisors
import Mathlib.Data.Nat.Prime.Basic
import Mathlib.Tactic.Ring

/-!
# Divisor Geometry and Counting Function `c(n)` (`DEF-0005`, `THM-0003`, `LEM-0003`)

Formalizes the unordered divisor-pair count `cFun n := (n.divisors.card + 1) / 2`,
its boundary value at `n = 1`, its primality criterion for `n ≥ 2`, and the
algebraic identities underlying `k² - h² = 4n` and `k² + h² = 2(d² + q²)`.
-/

namespace PrimeLab.Geometry

/-- Unordered divisor-pair count `c(n) = ⌈τ(n)/2⌉` (`DEF-0005`). -/
def cFun (n : ℕ) : ℕ := (n.divisors.card + 1) / 2

/-- Boundary case `c(1) = 1` (witness that `⌊1/c(n)⌋ = 1` includes `n = 1`, `THM-0003`). -/
theorem cFun_one : cFun 1 = 1 := by
  decide

/-- For prime `p`, `c(p) = 1` (`THM-0003`). -/
theorem cFun_prime {p : ℕ} (hp : Nat.Prime p) : cFun p = 1 := by
  unfold cFun
  rw [hp.divisors, Finset.card_pair hp.ne_one.symm]

/-- For `n ≥ 2`, `c(n) = 1 ↔ Nat.Prime n` (`THM-0003`). -/
theorem cFun_eq_one_iff_prime {n : ℕ} (hn : 2 ≤ n) :
    cFun n = 1 ↔ Nat.Prime n := by
  constructor
  · intro hc
    have hpos : n ≠ 0 := by omega
    have h1 : 1 ∈ n.divisors := Nat.one_mem_divisors.mpr hpos
    have hn_mem : n ∈ n.divisors := Nat.mem_divisors_self n hpos
    have hne : (1 : ℕ) ≠ n := by omega
    have hsub : ({1, n} : Finset ℕ) ⊆ n.divisors := by
      intro x hx
      simp only [Finset.mem_insert, Finset.mem_singleton] at hx
      rcases hx with rfl | rfl
      · exact h1
      · exact hn_mem
    have hcard : ({1, n} : Finset ℕ).card = 2 := Finset.card_pair hne
    have hge2 : 2 ≤ n.divisors.card := by
      calc
        2 = ({1, n} : Finset ℕ).card := hcard.symm
        _ ≤ n.divisors.card := Finset.card_le_card hsub
    have hle2 : n.divisors.card ≤ 2 := by
      unfold cFun at hc
      omega
    have hcard2 : n.divisors.card = 2 := le_antisymm hle2 hge2
    have hdiv_eq : n.divisors = {1, n} :=
      (Finset.eq_of_subset_of_card_le hsub (by omega)).symm
    rw [Nat.prime_def]
    refine ⟨hn, ?_⟩
    intro d hd
    have hmem : d ∈ n.divisors := Nat.mem_divisors.mpr ⟨hd, hpos⟩
    rw [hdiv_eq] at hmem
    simpa only [Finset.mem_insert, Finset.mem_singleton] using hmem
  · intro hp
    exact cFun_prime hp

/-- Algebraic Fermat identity `(q + d)² - (q - d)² = 4 * (d * q)` (`LEM-0003`). -/
theorem fermat_diff_squares (d q : ℤ) :
    (q + d) ^ 2 - (q - d) ^ 2 = 4 * (d * q) := by
  ring

/-- Circle-radius identity `(q + d)² + (q - d)² = 2 * (d² + q²)` (`LEM-0003`). -/
theorem fermat_sum_squares (d q : ℤ) :
    (q + d) ^ 2 + (q - d) ^ 2 = 2 * (d ^ 2 + q ^ 2) := by
  ring

end PrimeLab.Geometry
