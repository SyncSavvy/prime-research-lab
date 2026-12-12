import Mathlib.Data.Nat.Factorization.Basic
import Mathlib.Data.Nat.Factorization.PrimePow
import PrimeLab.Primes.ExponentMonoid

/-!
# Transported Arithmetic Addition (`DEF-0004`, `LEM-0002`)

Formalizes the transported arithmetic addition `a ⊕ b := v(Φ(a) + Φ(b))` on
prime-supported exponent vectors (`PrimeSupported a : ∀ p ∈ a.support, Nat.Prime p`)
and proves the three parts of the independently reviewed `LEM-0002` (rev 2):

1. Ultrametric p-adic inequality:
   `min (expVec m p) (expVec n p) ≤ expVec (m + n) p`,
   with strict equality whenever `expVec m p ≠ expVec n p`.
2. Common-support factorization:
   `expVec (d * m' + d * n') = expVec d + expVec (m' + n')`.
3. Mandatory emergence of disjoint prime support:
   for coprime positive `m', n'`, `(expVec (m' + n')).support` is nonempty and
   disjoint from `(expVec m').support ∪ (expVec n').support`.
-/

namespace PrimeLab.Primes

/-- Predicate enforcing that a finitely supported exponent vector is supported only on primes. -/
def PrimeSupported (a : ℕ →₀ ℕ) : Prop :=
  ∀ p ∈ a.support, Nat.Prime p

/-- Reconstruction map `Φ(a) = ∏_{p ∈ supp(a)} p^{a_p}` (`DEF-0002`). -/
def phi (a : ℕ →₀ ℕ) : ℕ :=
  a.prod (fun p k => p ^ k)

/-- Transported arithmetic addition `a ⊕ b := v(Φ(a) + Φ(b))` (`DEF-0004`). -/
def transportedAdd (a b : ℕ →₀ ℕ) : ℕ →₀ ℕ :=
  expVec (phi a + phi b)

/-- Every prime-supported vector reconstructs to a positive integer `Φ(a) ≠ 0`. -/
theorem phi_ne_zero {a : ℕ →₀ ℕ} (ha : PrimeSupported a) : phi a ≠ 0 := by
  unfold phi Finsupp.prod
  refine Finset.prod_ne_zero_iff.mpr ?_
  intro p hp
  exact pow_ne_zero (a p) (ha p hp).ne_zero

/-- Left-inverse identity `v(Φ(a)) = a` for prime-supported vectors (`THM-0001` uniqueness / `THM-0002` inverse). -/
theorem expVec_phi {a : ℕ →₀ ℕ} (ha : PrimeSupported a) : expVec (phi a) = a := by
  induction a using Finsupp.induction with
  | h0 =>
    simp [phi, expVec]
  | ha p k b hpb hk ih =>
    have hp : Nat.Prime p := by
      apply ha p
      rw [Finsupp.mem_support_iff, Finsupp.add_apply, Finsupp.single_eq_same,
        Finsupp.not_mem_support_iff.mp hpb, add_zero]
      exact hk
    have hb : PrimeSupported b := by
      intro q hq
      apply ha q
      rw [Finsupp.mem_support_iff, Finsupp.add_apply]
      have hqb : b q ≠ 0 := Finsupp.mem_support_iff.mp hq
      omega
    have hphi_add : phi (Finsupp.single p k + b) = p ^ k * phi b := by
      unfold phi
      rw [Finsupp.prod_add_index' (fun _ => pow_zero _) (fun _ _ _ => pow_add _ _ _)]
      rw [Finsupp.prod_single_index (pow_zero p)]
    rw [hphi_add, expVec_mul (pow_ne_zero k hp.ne_zero) (phi_ne_zero hb), ih hb]
    have hpow : expVec (p ^ k) = Finsupp.single p k := by
      unfold expVec
      rw [Nat.factorization_pow, hp.factorization, Finsupp.smul_single, smul_eq_mul, mul_one]
    rw [hpow]

/-- Common-factor extraction in transported addition (`LEM-0002` part 2). -/
theorem expVec_mul_add_mul {d m' n' : ℕ} (hd : d ≠ 0) (hm : m' ≠ 0) (hn : n' ≠ 0) :
    expVec (d * m' + d * n') = expVec d + expVec (m' + n') := by
  have _ := hm
  have _ := hn
  have hsum : m' + n' ≠ 0 := by omega
  rw [← mul_add, expVec_mul hd hsum]

/-- Helper: non-prime indices always have zero exponent in `expVec`. -/
private theorem expVec_eq_zero_of_not_prime (n p : ℕ) (hnp : ¬ Nat.Prime p) :
    expVec n p = 0 := by
  apply Finsupp.not_mem_support_iff.mp
  intro hmem
  have hpf : p ∈ n.primeFactors := by
    rw [← Nat.support_factorization]
    exact hmem
  exact hnp (Nat.prime_of_mem_primeFactors hpf)

/-- Helper: prime divisibility of a sum with coprime summands excludes factors of either summand. -/
theorem coprime_add_not_dvd_left {m n p : ℕ} (hcop : Nat.Coprime m n) (hp : Nat.Prime p)
    (hdiv : p ∣ m + n) : ¬ (p ∣ m) := by
  intro hm
  have hn : p ∣ n := (Nat.dvd_add_right hm).mp hdiv
  have hg : p ∣ Nat.gcd m n := Nat.dvd_gcd hm hn
  rw [hcop.gcd_eq_one] at hg
  exact hp.not_dvd_one hg

/-- Mandatory disjointness of emergent support for coprime positive integers (`LEM-0002` part 3a). -/
theorem coprime_add_disjoint_support {m n p : ℕ} (hcop : Nat.Coprime m n)
    (hp_mem : p ∈ (expVec (m + n)).support) :
    p ∉ (expVec m).support ∧ p ∉ (expVec n).support := by
  have hp_pf : p ∈ (m + n).primeFactors := by
    rw [← Nat.support_factorization]
    exact hp_mem
  have hp : Nat.Prime p := Nat.prime_of_mem_primeFactors hp_pf
  have hdiv : p ∣ m + n := Nat.dvd_of_mem_primeFactors hp_pf
  constructor
  · intro hm_mem
    have hm_pf : p ∈ m.primeFactors := by
      rw [← Nat.support_factorization]
      exact hm_mem
    have hdm : p ∣ m := Nat.dvd_of_mem_primeFactors hm_pf
    exact coprime_add_not_dvd_left hcop hp hdiv hdm
  · intro hn_mem
    have hn_pf : p ∈ n.primeFactors := by
      rw [← Nat.support_factorization]
      exact hn_mem
    have hdn : p ∣ n := Nat.dvd_of_mem_primeFactors hn_pf
    have hdiv_comm : p ∣ n + m := by rwa [add_comm]
    exact coprime_add_not_dvd_left hcop.symm hp hdiv_comm hdn

/-- Non-emptiness of support of `m + n` for all positive `m, n ≥ 1` (`LEM-0002` part 3b). -/
theorem add_support_nonempty {m n : ℕ} (hm : 1 ≤ m) (hn : 1 ≤ n) :
    (expVec (m + n)).support.Nonempty := by
  have hne1 : m + n ≠ 1 := by omega
  obtain ⟨p, hp, hdiv⟩ := Nat.exists_prime_and_dvd hne1
  refine ⟨p, ?_⟩
  have hne0 : m + n ≠ 0 := by omega
  have hmem : p ∈ (m + n).primeFactors := Nat.mem_primeFactors.mpr ⟨hp, hdiv, hne0⟩
  rw [← Nat.support_factorization] at hmem
  exact hmem

/-- Ultrametric p-adic lower bound `min(ν_p(m), ν_p(n)) ≤ ν_p(m + n)` (`LEM-0002` part 1a). -/
theorem expVec_min_le_add {m n p : ℕ} (hm : m ≠ 0) (hn : n ≠ 0) :
    min (expVec m p) (expVec n p) ≤ expVec (m + n) p := by
  by_cases hp : Nat.Prime p
  · have hsum_ne : m + n ≠ 0 := by omega
    have h1 : p ^ min (expVec m p) (expVec n p) ∣ m := by
      exact (hp.pow_dvd_iff_le_factorization hm).mpr (min_le_left _ _)
    have h2 : p ^ min (expVec m p) (expVec n p) ∣ n := by
      exact (hp.pow_dvd_iff_le_factorization hn).mpr (min_le_right _ _)
    have h12 : p ^ min (expVec m p) (expVec n p) ∣ m + n := dvd_add h1 h2
    exact (hp.pow_dvd_iff_le_factorization hsum_ne).mp h12
  · simp [expVec_eq_zero_of_not_prime _ _ hp]

/-- Strict p-adic equality when `ν_p(m) < ν_p(n)` (`LEM-0002` part 1b). -/
theorem expVec_add_eq_left_of_lt {m n p : ℕ} (hm : m ≠ 0) (hn : n ≠ 0)
    (hlt : expVec m p < expVec n p) :
    expVec (m + n) p = expVec m p := by
  have hp : Nat.Prime p := by
    by_contra hnp
    have h0m : expVec m p = 0 := expVec_eq_zero_of_not_prime m p hnp
    have h0n : expVec n p = 0 := expVec_eq_zero_of_not_prime n p hnp
    omega
  have hsum_ne : m + n ≠ 0 := by omega
  have hle : expVec m p ≤ expVec (m + n) p := by
    have := expVec_min_le_add (p := p) hm hn
    rwa [min_eq_left (le_of_lt hlt)] at this
  apply le_antisymm _ hle
  by_contra hgt
  push_neg at hgt
  have hsucc_le : expVec m p + 1 ≤ expVec (m + n) p := hgt
  have hdiv_sum : p ^ (expVec m p + 1) ∣ m + n :=
    (hp.pow_dvd_iff_le_factorization hsum_ne).mpr hsucc_le
  have hdiv_n : p ^ (expVec m p + 1) ∣ n :=
    (hp.pow_dvd_iff_le_factorization hn).mpr hlt
  have hdiv_m : p ^ (expVec m p + 1) ∣ m := (Nat.dvd_add_left hdiv_n).mp hdiv_sum
  have hcontr : expVec m p + 1 ≤ expVec m p :=
    (hp.pow_dvd_iff_le_factorization hm).mp hdiv_m
  omega

/-- Strict equality `ν_p(m + n) = min(ν_p(m), ν_p(n))` whenever `ν_p(m) ≠ ν_p(n)` (`LEM-0002` part 1c). -/
theorem expVec_add_eq_min_of_ne {m n p : ℕ} (hm : m ≠ 0) (hn : n ≠ 0)
    (hne : expVec m p ≠ expVec n p) :
    expVec (m + n) p = min (expVec m p) (expVec n p) := by
  rcases lt_or_gt_of_ne hne with hlt | hgt
  · rw [min_eq_left (le_of_lt hlt)]
    exact expVec_add_eq_left_of_lt hm hn hlt
  · rw [min_eq_right (le_of_lt hgt), add_comm]
    exact expVec_add_eq_left_of_lt hn hm hgt

/-- Vector-level ultrametric bound `min(a_p, b_p) ≤ (a ⊕ b)_p` for prime-supported vectors (`LEM-0002`). -/
theorem transportedAdd_min_le {a b : ℕ →₀ ℕ} (ha : PrimeSupported a) (hb : PrimeSupported b) (p : ℕ) :
    min (a p) (b p) ≤ transportedAdd a b p := by
  have h := expVec_min_le_add (p := p) (phi_ne_zero ha) (phi_ne_zero hb)
  simpa only [transportedAdd, expVec_phi ha, expVec_phi hb] using h

/-- Vector-level strict equality `(a ⊕ b)_p = min(a_p, b_p)` when `a_p ≠ b_p` (`LEM-0002`). -/
theorem transportedAdd_eq_min_of_ne {a b : ℕ →₀ ℕ} (ha : PrimeSupported a) (hb : PrimeSupported b)
    {p : ℕ} (hne : a p ≠ b p) :
    transportedAdd a b p = min (a p) (b p) := by
  have hne' : expVec (phi a) p ≠ expVec (phi b) p := by
    rwa [expVec_phi ha, expVec_phi hb]
  have h := expVec_add_eq_min_of_ne (phi_ne_zero ha) (phi_ne_zero hb) hne'
  simpa only [transportedAdd, expVec_phi ha, expVec_phi hb] using h

/-- Valuation-jump characterization when two summands share the same p-adic exponent `k`:
    for `m = p^k * u`, `n = p^k * w` with `u, w ≠ 0` and prime `p`,
    `ν_p(m + n) ≥ k + r ↔ p^r ∣ (u + w)` (`QST-0002`, `INV-0002`). -/
theorem expVec_add_jump_iff {p k r u w : ℕ} (hp : Nat.Prime p) (hu : u ≠ 0) (hw : w ≠ 0) :
    k + r ≤ expVec (p ^ k * u + p ^ k * w) p ↔ p ^ r ∣ u + w := by
  have _ := hu
  have _ := hw
  have hpk : p ^ k ≠ 0 := pow_ne_zero k hp.ne_zero
  have hsum : u + w ≠ 0 := by omega
  have hmul : p ^ k * u + p ^ k * w = p ^ k * (u + w) := (mul_add (p ^ k) u w).symm
  rw [hmul, expVec_mul hpk hsum]
  simp only [Finsupp.coe_add, Pi.add_apply, expVec, Nat.factorization_pow, Finsupp.coe_smul,
    Pi.smul_apply, smul_eq_mul, hp.factorization_self, mul_one]
  rw [Nat.add_le_add_iff_left]
  exact (hp.pow_dvd_iff_le_factorization hsum).symm

/-- Unconditional 2-adic jump: whenever `a_2 = b_2 = k` (odd cofactors `u, w`),
    `ν_2(2^k * u + 2^k * w) ≥ k + 1` (`QST-0002`, `INV-0002`). -/
theorem expVec_add_two_strict_jump {k u w : ℕ} (hu : u ≠ 0) (hw : w ≠ 0)
    (hu_odd : ¬ (2 ∣ u)) (hw_odd : ¬ (2 ∣ w)) :
    k + 1 ≤ expVec (2 ^ k * u + 2 ^ k * w) 2 := by
  rw [expVec_add_jump_iff Nat.prime_two hu hw, pow_one]
  omega

end PrimeLab.Primes
