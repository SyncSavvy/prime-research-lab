import Mathlib.Data.Nat.Factorization.Basic
import PrimeLab.Foundations.PositiveNaturals

/-!
# Free Commutative Monoid of Prime Exponents (`THM-0001`, `DEF-0002`, `THM-0002`, `DEF-0003`, `LEM-0001`)

Models the multiplicative geometry of positive integers via finitely supported
functions `ℕ →₀ ℕ` (`Nat.factorization`), where:
* `expVec n := n.factorization` represents `v(n) = (ν_p(n))_p`
* `primeTrans p a := a + Finsupp.single p 1` represents `T_p(a) = a + e_p`
* `mulPrime p n := p * n` represents `S_p(n) = p · n`

NOTE: `ℕ →₀ ℕ` is a free commutative monoid, NOT a vector space over a field.
-/

namespace PrimeLab.Primes

/-- Canonical prime-exponent vector `v(n) = (ν_p(n))_p` of finite support (`DEF-0002`). -/
def expVec (n : ℕ) : ℕ →₀ ℕ := n.factorization

/-- Canonical basis vector `e_p` supported at `p` (`DEF-0003`). -/
def basisVec (p : ℕ) : ℕ →₀ ℕ := Finsupp.single p 1

/-- Elementary prime translation operator `T_p(a) = a + e_p` (`DEF-0003`). -/
def primeTrans (p : ℕ) (a : ℕ →₀ ℕ) : ℕ →₀ ℕ := a + basisVec p

/-- Multiplication by prime `S_p(n) = p * n` (`DEF-0003`). -/
def mulPrime (p n : ℕ) : ℕ := p * n

/-- Fundamental Theorem of Arithmetic reconstruction (`THM-0001`). -/
theorem prod_expVec_eq_self {n : ℕ} (hn : n ≠ 0) :
    (expVec n).prod (fun p k => p ^ k) = n := by
  simpa [expVec] using Nat.factorization_prod_pow_eq_self hn

/-- Origin identity `v(1) = 0` (`THM-0002`). -/
theorem expVec_one : expVec 1 = 0 := by
  simp [expVec]

/-- Monoid homomorphism `v(m * n) = v(m) + v(n)` for positive `m, n` (`THM-0002`). -/
theorem expVec_mul {m n : ℕ} (hm : m ≠ 0) (hn : n ≠ 0) :
    expVec (m * n) = expVec m + expVec n := by
  simpa [expVec] using Nat.factorization_mul hm hn

/-- Prime vector identity `v(p) = e_p` for prime `p`. -/
theorem expVec_prime {p : ℕ} (hp : Nat.Prime p) :
    expVec p = basisVec p := by
  simpa [expVec, basisVec] using hp.factorization

/-- Conjugation `v(S_p(n)) = T_p(v(n))` (`LEM-0001` part 1). -/
theorem expVec_mulPrime {p n : ℕ} (hp : Nat.Prime p) (hn : n ≠ 0) :
    expVec (mulPrime p n) = primeTrans p (expVec n) := by
  unfold mulPrime primeTrans
  rw [expVec_mul hp.ne_zero hn, expVec_prime hp, add_comm]

/-- Commutativity of elementary translations `T_p ∘ T_q = T_q ∘ T_p` (`LEM-0001` part 3). -/
theorem primeTrans_comm (p q : ℕ) (a : ℕ →₀ ℕ) :
    primeTrans p (primeTrans q a) = primeTrans q (primeTrans p a) := by
  unfold primeTrans
  rw [add_assoc, add_comm (basisVec q) (basisVec p), ← add_assoc]

/-- Iteration formula `T_p^[k](a) = a + k • e_p` (`LEM-0001` part 2). -/
theorem primeTrans_iterate (p k : ℕ) (a : ℕ →₀ ℕ) :
    (primeTrans p)^[k] a = a + k • basisVec p := by
  induction k generalizing a with
  | zero =>
    simp
  | succ k ih =>
    rw [Function.iterate_succ_apply, ih]
    unfold primeTrans
    rw [succ_nsmul, add_assoc, add_comm (basisVec p) (k • basisVec p), ← add_assoc]

end PrimeLab.Primes
