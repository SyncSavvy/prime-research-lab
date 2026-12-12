import Mathlib.Data.PNat.Basic
import Mathlib.Data.Nat.Prime.Basic

/-!
# Foundations: Positive Naturals and Primality (`DEF-0001`)

Establishes the positive integer domain `PosNat` (`ℕ+`) used across the
Prime Research Lab formalization modules.
-/

namespace PrimeLab.Foundations

/-- Positive integers `ℤ_{>0}` modeled via Mathlib's `PNat`. -/
abbrev PosNat := ℕ+

/-- The multiplicative unit `1` is not prime (`DEF-0001`). -/
theorem one_not_prime : ¬ Nat.Prime 1 := Nat.not_prime_one

/-- Every prime number is at least `2`. -/
theorem prime_ge_two {p : ℕ} (hp : Nat.Prime p) : 2 ≤ p := hp.two_le

end PrimeLab.Foundations
