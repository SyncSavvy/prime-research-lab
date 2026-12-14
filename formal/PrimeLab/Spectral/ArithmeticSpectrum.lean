import Mathlib.NumberTheory.Divisors
import Mathlib.Data.Nat.Factorization.Basic
import Mathlib.Data.Nat.Factorization.PrimePow
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Tactic.Ring
import Mathlib.Tactic.Linarith
import PrimeLab.Geometry.DivisorCount
import PrimeLab.Analysis.DirichletBridge

/-!
# Spectral Geometry of Arithmetic — Finite Multiplicities & Coprime Decomposition
(`INV-0005`, `DEF-0009`, `DEF-0010`, `LEM-0009`, `THM-0013`–`THM-0016`)

Formalizes the finite, exact arithmetic and combinatorial identities underlying
the spectral construction on `ℋ = ℓ²(ℕ^{(ℙ)}; ℂ)` and `Sym²(ℋ)`:
- Eigenvalue shift identity `log(p * n) - log(n) = log(p)` underlying `[H, T_p] = (log p) T_p`;
- Tensor multiplicity `τ(n) = n.divisorsAntidiagonal.card`;
- Symmetric / antisymmetric splitting `Sym²(V_n) ⊕ ∧²(V_n) = V_n`, proving
  `2 * (symDivPairs n).card = τ(n) + I_□(n)` and `(symDivPairs n).card = c(n)`;
- Primitive coprime sector `primOrdPairs n` and `primSymPairs n`:
  `tauStar n = 2 ^ n.primeFactors.card` (`n ≥ 1`), `cStar 1 = 1`,
  `2 * cStar n = tauStar n` (`n ≥ 2`), and `cStar (p ^ a) = 1` for prime powers;
- Exact canonical gcd factorization `specMoment k n = ∑_{g² ∣ n} g^(2k) * primMoment k (n / g²)`
  and its `k = 0` corollary `c(n) = ∑_{g² ∣ n} c*(n / g²)`.

Zero `sorry`, zero `admit`, zero custom axioms.
-/

namespace PrimeLab.Spectral

/-- Unordered divisor pairs `(a, b)` with `a * b = n` and `a ≤ b` (basis of `V_n^sim`). -/
def symDivPairs (n : ℕ) : Finset (ℕ × ℕ) :=
  n.divisorsAntidiagonal.filter (fun p => p.1 ≤ p.2)

/-- Strictly ordered divisor pairs `(a, b)` with `a * b = n` and `a < b` (basis of `∧² V_n`). -/
def antiDivPairs (n : ℕ) : Finset (ℕ × ℕ) :=
  n.divisorsAntidiagonal.filter (fun p => p.1 < p.2)

/-- Ordered coprime divisor pairs `(a, b)` with `a * b = n` and `Nat.Coprime a b`. -/
def primOrdPairs (n : ℕ) : Finset (ℕ × ℕ) :=
  n.divisorsAntidiagonal.filter (fun p => Nat.Coprime p.1 p.2)

/-- Unordered primitive coprime pairs `(a, b)` with `a * b = n`, `a ≤ b`, `Coprime a b`. -/
def primSymPairs (n : ℕ) : Finset (ℕ × ℕ) :=
  (symDivPairs n).filter (fun p => Nat.Coprime p.1 p.2)

/-- Ordered coprime factorization multiplicity `τ*(n) = 2^{ω(n)}`. -/
def tauStar (n : ℕ) : ℕ := (primOrdPairs n).card

/-- Primitive symmetric multiplicity `c*(n) = |{(a, b) : ab = n, a ≤ b, gcd(a, b) = 1}|`. -/
def cStar (n : ℕ) : ℕ := (primSymPairs n).card

/-- Spectral trace of `R^k` on the finite-dimensional eigenspace `V_n^sim`: `∑ (a² + b²)^k`. -/
def specMoment (k n : ℕ) : ℕ :=
  ∑ p ∈ symDivPairs n, (p.1 ^ 2 + p.2 ^ 2) ^ k

/-- Spectral trace of `(R*)^k` on the primitive eigenspace `V_n^{sim,*}`. -/
def primMoment (k n : ℕ) : ℕ :=
  ∑ p ∈ primSymPairs n, (p.1 ^ 2 + p.2 ^ 2) ^ k

/-- Eigenvalue shift underlying `[H, T_p] |n⟩ = (log p) T_p |n⟩` (`THM-0013`). -/
theorem energy_shift_mul {p n : ℕ} (hp : 0 < p) (hn : 0 < n) :
    Real.log ((p * n : ℕ) : ℝ) - Real.log (n : ℝ) = Real.log (p : ℝ) := by
  have hp' : (p : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hp)
  have hn' : (n : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (Nat.ne_of_gt hn)
  rw [Nat.cast_mul, Real.log_mul hp' hn']
  ring

/-- Tensor multiplicity identity: `|{(a, b) : ab = n}| = τ(n)` (`THM-0014`). -/
theorem ord_pair_card_eq_tau (n : ℕ) :
    n.divisorsAntidiagonal.card = n.divisors.card := by
  refine Finset.card_bij (fun p _ => p.1) ?_ ?_ ?_
  · intro p hp
    rcases Nat.mem_divisorsAntidiagonal.mp hp with ⟨hprod, hne⟩
    exact Nat.mem_divisors.mpr ⟨⟨p.2, hprod.symm⟩, hne⟩
  · intro p₁ hp₁ p₂ hp₂ heq
    dsimp only at heq
    rcases Nat.mem_divisorsAntidiagonal.mp hp₁ with ⟨h1, hne⟩
    rcases Nat.mem_divisorsAntidiagonal.mp hp₂ with ⟨h2, _⟩
    have hp1_pos : 0 < p₁.1 := Nat.pos_of_ne_zero (fun h0 => by simp [h0] at h1; exact hne h1.symm)
    have h2' : p₁.1 * p₂.2 = p₁.1 * p₁.2 := by rw [h1, ← h2, heq]
    exact Prod.ext heq (Nat.eq_of_mul_eq_mul_left hp1_pos h2').symm
  · intro d hd
    rcases Nat.mem_divisors.mp hd with ⟨hdvd, hne⟩
    refine ⟨(d, n / d), Nat.mem_divisorsAntidiagonal.mpr ⟨Nat.mul_div_cancel' hdvd, hne⟩, rfl⟩

/-- Symmetry bijection `(a, b) ↦ (b, a)` between `{a < b}` and `{b < a}`. -/
private theorem card_lt_eq_card_gt (n : ℕ) :
    (antiDivPairs n).card =
      (n.divisorsAntidiagonal.filter (fun p => p.2 < p.1)).card := by
  refine Finset.card_bij (fun p _ => (p.2, p.1)) ?_ ?_ ?_
  · intro p hp
    simp only [antiDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp ⊢
    exact ⟨⟨by rw [mul_comm]; exact hp.1.1, hp.1.2⟩, hp.2⟩
  · intro p₁ _ p₂ _ heq
    exact Prod.ext (congrArg Prod.snd heq) (congrArg Prod.fst heq)
  · intro q hq
    simp only [Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hq
    refine ⟨(q.2, q.1), ?_, rfl⟩
    simp only [antiDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal]
    exact ⟨⟨by rw [mul_comm]; exact hq.1.1, hq.1.2⟩, hq.2⟩

/-- Dimension splitting `dim V_n^sim + dim ∧² V_n = τ(n)` (`THM-0014`). -/
theorem sym_add_anti_eq_tau (n : ℕ) :
    (symDivPairs n).card + (antiDivPairs n).card = n.divisors.card := by
  rw [card_lt_eq_card_gt, ← ord_pair_card_eq_tau]
  have hpart :
      n.divisorsAntidiagonal.filter (fun p => p.1 ≤ p.2) ∪
      n.divisorsAntidiagonal.filter (fun p => p.2 < p.1) =
      n.divisorsAntidiagonal := by
    ext p
    simp only [Finset.mem_union, Finset.mem_filter]
    constructor
    · rintro (⟨h, _⟩ | ⟨h, _⟩) <;> exact h
    · intro h
      by_cases hle : p.1 ≤ p.2
      · exact Or.inl ⟨h, hle⟩
      · exact Or.inr ⟨h, Nat.lt_of_not_ge hle⟩
  have hdisj :
      Disjoint
        (n.divisorsAntidiagonal.filter (fun p => p.1 ≤ p.2))
        (n.divisorsAntidiagonal.filter (fun p => p.2 < p.1)) := by
    rw [Finset.disjoint_filter]
    intro p _ hle hlt
    omega
  unfold symDivPairs
  rw [← Finset.card_union_of_disjoint hdisj, hpart]

/-- Diagonal divisor pairs `{p : p.1 = p.2}` have cardinality `isSquareIndicator n` for `n ≥ 1`. -/
private theorem card_diag_eq_sqInd {n : ℕ} (hn : 1 ≤ n) :
    (n.divisorsAntidiagonal.filter (fun p => p.1 = p.2)).card =
      PrimeLab.Analysis.isSquareIndicator n := by
  have hne : n ≠ 0 := by omega
  unfold PrimeLab.Analysis.isSquareIndicator
  by_cases hsq : IsSquare n
  · rw [if_pos hsq]
    rcases hsq with ⟨r, hr⟩
    have heq : n.divisorsAntidiagonal.filter (fun p => p.1 = p.2) = {(r, r)} := by
      ext p
      simp only [Finset.mem_filter, Nat.mem_divisorsAntidiagonal, Finset.mem_singleton]
      constructor
      · rintro ⟨⟨hprod, _⟩, hpeq⟩
        have hsq1 : p.1 * p.1 = r * r := by rw [← hpeq] at hprod; rw [hprod, hr]
        have hp1r : p.1 = r := by nlinarith
        exact Prod.ext hp1r (hpeq.symm.trans hp1r)
      · rintro rfl
        exact ⟨⟨hr.symm, hne⟩, rfl⟩
    rw [heq, Finset.card_singleton]
  · rw [if_neg hsq]
    have hempty : n.divisorsAntidiagonal.filter (fun p => p.1 = p.2) = ∅ := by
      ext p
      simp only [Finset.mem_filter, Nat.mem_divisorsAntidiagonal, Finset.not_mem_empty, iff_false]
      rintro ⟨⟨hprod, _⟩, hpeq⟩
      exact hsq ⟨p.1, by rw [← hpeq] at hprod; exact hprod.symm⟩
    rw [hempty, Finset.card_empty]

/-- Exact doubling identity `2 * dim V_n^sim = τ(n) + I_□(n)` for `n ≥ 1` (`THM-0014`). -/
theorem two_mul_sym_eq_tau_add_sq {n : ℕ} (hn : 1 ≤ n) :
    2 * (symDivPairs n).card =
      n.divisors.card + PrimeLab.Analysis.isSquareIndicator n := by
  have hsplit :
      (symDivPairs n).card =
        (antiDivPairs n).card + (n.divisorsAntidiagonal.filter (fun p => p.1 = p.2)).card := by
    have hunion :
        antiDivPairs n ∪ n.divisorsAntidiagonal.filter (fun p => p.1 = p.2) = symDivPairs n := by
      ext p
      simp only [Finset.mem_union, antiDivPairs, symDivPairs, Finset.mem_filter]
      constructor
      · rintro (⟨h, hlt⟩ | ⟨h, heq⟩)
        · exact ⟨h, Nat.le_of_lt hlt⟩
        · exact ⟨h, Nat.le_of_eq heq⟩
      · rintro ⟨h, hle⟩
        rcases lt_or_eq_of_le hle with hlt | heq
        · exact Or.inl ⟨h, hlt⟩
        · exact Or.inr ⟨h, heq⟩
    have hdisj :
        Disjoint (antiDivPairs n) (n.divisorsAntidiagonal.filter (fun p => p.1 = p.2)) := by
      rw [antiDivPairs, Finset.disjoint_filter]
      intro p _ hlt heq
      omega
    rw [← Finset.card_union_of_disjoint hdisj, hunion]
  have hsum := sym_add_anti_eq_tau n
  have hdiag := card_diag_eq_sqInd hn
  omega

/-- Symmetric tensor multiplicity equals `c(n) = ⌈τ(n)/2⌉` for all `n ≥ 1` (`THM-0014`). -/
theorem sym_card_eq_cFun {n : ℕ} (hn : 1 ≤ n) :
    (symDivPairs n).card = PrimeLab.Geometry.cFun n := by
  have h2 := two_mul_sym_eq_tau_add_sq hn
  unfold PrimeLab.Geometry.cFun
  unfold PrimeLab.Analysis.isSquareIndicator at h2
  split_ifs at h2 <;> omega

/-- Boundary value `τ*(1) = 1` (`LEM-0009`). -/
theorem tauStar_one : tauStar 1 = 1 := by
  decide

/-- Boundary value `c*(1) = 1` (`LEM-0009`). -/
theorem cStar_one : cStar 1 = 1 := by
  decide

/-- For `n ≥ 2`, no coprime pair lies on the diagonal, so `2 * c*(n) = τ*(n)` (`LEM-0009`). -/
theorem two_mul_cStar_eq_tauStar {n : ℕ} (hn : 2 ≤ n) :
    2 * cStar n = tauStar n := by
  have hno_diag : ∀ p ∈ primOrdPairs n, p.1 ≠ p.2 := by
    intro p hp heq
    simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp
    have hcop : Nat.Coprime p.1 p.1 := by rw [← heq] at hp; exact hp.2
    have hp1 : p.1 = 1 := by simpa [Nat.Coprime] using hcop
    have hprod : p.1 * p.2 = n := hp.1.1
    rw [← heq, hp1] at hprod
    omega
  have hswap :
      (primSymPairs n).card =
        ((primOrdPairs n).filter (fun p => p.2 < p.1)).card := by
    refine Finset.card_bij (fun p _ => (p.2, p.1)) ?_ ?_ ?_
    · intro p hp
      simp only [primSymPairs, symDivPairs, primOrdPairs, Finset.mem_filter,
        Nat.mem_divisorsAntidiagonal] at hp ⊢
      have hne : p.1 ≠ p.2 := by
        apply hno_diag p
        simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal]
        exact ⟨hp.1.1, hp.2⟩
      exact ⟨⟨⟨by rw [mul_comm]; exact hp.1.1.1, hp.1.1.2⟩, hp.2.symm⟩,
        lt_of_le_of_ne hp.1.2 hne⟩
    · intro p₁ _ p₂ _ heq
      exact Prod.ext (congrArg Prod.snd heq) (congrArg Prod.fst heq)
    · intro q hq
      simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hq
      refine ⟨(q.2, q.1), ?_, rfl⟩
      simp only [primSymPairs, symDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal]
      exact ⟨⟨⟨by rw [mul_comm]; exact hq.1.1.1, hq.1.1.2⟩, Nat.le_of_lt hq.2⟩, hq.1.2.symm⟩
  have hunion :
      primSymPairs n ∪ (primOrdPairs n).filter (fun p => p.2 < p.1) = primOrdPairs n := by
    ext p
    simp only [Finset.mem_union, primSymPairs, symDivPairs, primOrdPairs, Finset.mem_filter]
    constructor
    · rintro (⟨⟨h, _⟩, hcop⟩ | ⟨⟨h, hcop⟩, _⟩)
      · exact ⟨h, hcop⟩
      · exact ⟨h, hcop⟩
    · rintro ⟨h, hcop⟩
      by_cases hle : p.1 ≤ p.2
      · exact Or.inl ⟨⟨h, hle⟩, hcop⟩
      · exact Or.inr ⟨⟨h, hcop⟩, Nat.lt_of_not_ge hle⟩
  have hdisj :
      Disjoint (primSymPairs n) ((primOrdPairs n).filter (fun p => p.2 < p.1)) := by
    rw [Finset.disjoint_left]
    intro p hp1 hp2
    simp only [primSymPairs, symDivPairs, Finset.mem_filter] at hp1 hp2
    omega
  unfold cStar tauStar
  have hcard := Finset.card_union_of_disjoint hdisj
  rw [hunion, ← hswap] at hcard
  omega

/-- Exact formula `τ*(n) = 2^{ω(n)}` for all `n ≥ 1` (`LEM-0009`). -/
theorem tauStar_eq_two_pow_omega {n : ℕ} (hn : 1 ≤ n) :
    tauStar n = 2 ^ n.primeFactors.card := by
  have hne : n ≠ 0 := by omega
  unfold tauStar
  rw [← Finset.card_powerset]
  refine Finset.card_bij (fun p _ => p.1.primeFactors) ?_ ?_ ?_
  · intro p hp
    simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp
    rw [Finset.mem_powerset]
    exact Nat.primeFactors_mono ⟨p.2, hp.1.1.symm⟩ hne
  · intro p₁ hp₁ p₂ hp₂ heq
    dsimp only at heq
    simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp₁ hp₂
    have ha1_ne : p₁.1 ≠ 0 := fun h0 => by simp [h0] at hp₁; exact hne hp₁.1.1.symm
    have hb1_ne : p₁.2 ≠ 0 := fun h0 => by simp [h0] at hp₁; exact hne hp₁.1.1.symm
    have ha2_ne : p₂.1 ≠ 0 := fun h0 => by simp [h0] at hp₂; exact hne hp₂.1.1.symm
    have hb2_ne : p₂.2 ≠ 0 := fun h0 => by simp [h0] at hp₂; exact hne hp₂.1.1.symm
    have hfac_eq : p₁.1.factorization = p₂.1.factorization := by
      ext q
      by_cases hq : q ∈ p₁.1.primeFactors
      · have hq2 : q ∈ p₂.1.primeFactors := by rwa [← heq]
        have hnot1 : q ∉ p₁.2.primeFactors := by
          intro hqb
          have hq_prime := Nat.prime_of_mem_primeFactors hq
          have hd1 := Nat.dvd_of_mem_primeFactors hq
          have hd2 := Nat.dvd_of_mem_primeFactors hqb
          exact hq_prime.not_dvd_one (hp₁.2.gcd_eq_one ▸ Nat.dvd_gcd hd1 hd2)
        have hnot2 : q ∉ p₂.2.primeFactors := by
          intro hqb
          have hq_prime := Nat.prime_of_mem_primeFactors hq2
          have hd1 := Nat.dvd_of_mem_primeFactors hq2
          have hd2 := Nat.dvd_of_mem_primeFactors hqb
          exact hq_prime.not_dvd_one (hp₂.2.gcd_eq_one ▸ Nat.dvd_gcd hd1 hd2)
        have hf1 : p₁.2.factorization q = 0 := by
          rw [← Finsupp.not_mem_support_iff, Nat.support_factorization]
          exact hnot1
        have hf2 : p₂.2.factorization q = 0 := by
          rw [← Finsupp.not_mem_support_iff, Nat.support_factorization]
          exact hnot2
        have hn1 : n.factorization q = p₁.1.factorization q := by
          rw [← hp₁.1.1, Nat.factorization_mul ha1_ne hb1_ne, Finsupp.add_apply, hf1, add_zero]
        have hn2 : n.factorization q = p₂.1.factorization q := by
          rw [← hp₂.1.1, Nat.factorization_mul ha2_ne hb2_ne, Finsupp.add_apply, hf2, add_zero]
        exact hn1.symm.trans hn2
      · have hq2 : q ∉ p₂.1.primeFactors := by rwa [← heq]
        have hz1 : p₁.1.factorization q = 0 := by
          rw [← Finsupp.not_mem_support_iff, Nat.support_factorization]
          exact hq
        have hz2 : p₂.1.factorization q = 0 := by
          rw [← Finsupp.not_mem_support_iff, Nat.support_factorization]
          exact hq2
        exact hz1.trans hz2.symm
    have h1eq : p₁.1 = p₂.1 := by
      rw [← Nat.factorization_prod_pow_eq_self ha1_ne,
        ← Nat.factorization_prod_pow_eq_self ha2_ne, hfac_eq]
    have h2eq : p₁.2 = p₂.2 := by
      have hpos : 0 < p₁.1 := Nat.pos_of_ne_zero ha1_ne
      exact Nat.eq_of_mul_eq_mul_left hpos (by rw [hp₁.1.1, ← hp₂.1.1, h1eq])
    exact Prod.ext h1eq h2eq
  · intro S hS
    rw [Finset.mem_powerset] at hS
    let a : ℕ := ∏ q ∈ S, q ^ (n.factorization q)
    let b : ℕ := ∏ q ∈ n.primeFactors \ S, q ^ (n.factorization q)
    have hab : a * b = n := by
      dsimp only [a, b]
      rw [mul_comm, Finset.prod_sdiff hS]
      have hprod := Nat.factorization_prod_pow_eq_self hne
      rw [Finsupp.prod, Nat.support_factorization] at hprod
      exact hprod
    have ha_ne : a ≠ 0 := fun h0 => by rw [h0, zero_mul] at hab; exact hne hab.symm
    have hcop : Nat.Coprime a b := by
      dsimp only [a, b]
      refine Nat.coprime_prod_left_iff.mpr fun p hp => ?_
      refine Nat.coprime_prod_right_iff.mpr fun q hq => ?_
      have hq_mem : q ∈ n.primeFactors := (Finset.mem_sdiff.mp hq).1
      have hq_not : q ∉ S := (Finset.mem_sdiff.mp hq).2
      have hp_prime := Nat.prime_of_mem_primeFactors (hS hp)
      have hq_prime := Nat.prime_of_mem_primeFactors hq_mem
      have hpq : p ≠ q := fun h => hq_not (h ▸ hp)
      exact ((Nat.coprime_primes hp_prime hq_prime).mpr hpq).pow _ _
    have hpf : a.primeFactors = S := by
      ext p
      constructor
      · intro hp
        have hp_prime := Nat.prime_of_mem_primeFactors hp
        have hp_dvd : p ∣ ∏ q ∈ S, q ^ (n.factorization q) := Nat.dvd_of_mem_primeFactors hp
        have hdvd_mem : ∀ (T : Finset ℕ) (f : ℕ → ℕ),
            p ∣ ∏ q ∈ T, f q → ∃ q ∈ T, p ∣ f q := by
          intro T f
          induction T using Finset.induction_on with
          | empty =>
            intro h1
            exact absurd (Nat.dvd_one.mp h1) hp_prime.ne_one
          | @insert q T hq ih =>
            intro hprod
            rw [Finset.prod_insert hq] at hprod
            rcases hp_prime.dvd_mul.mp hprod with h | h
            · exact ⟨q, Finset.mem_insert_self q T, h⟩
            · rcases ih h with ⟨r, hr, hpr⟩
              exact ⟨r, Finset.mem_insert_of_mem hr, hpr⟩
        rcases hdvd_mem S (fun q => q ^ (n.factorization q)) hp_dvd with ⟨q, hqS, hpdvdq⟩
        have hq_prime := Nat.prime_of_mem_primeFactors (hS hqS)
        have hp_eq_q : p = q := (Nat.prime_dvd_prime_iff_eq hp_prime hq_prime).mp
          (hp_prime.dvd_of_dvd_pow hpdvdq)
        rwa [hp_eq_q]
      · intro hpS
        have hp_mem : p ∈ n.primeFactors := hS hpS
        have hp_prime := Nat.prime_of_mem_primeFactors hp_mem
        have hexp_pos : 0 < n.factorization p := by
          rw [← Nat.support_factorization] at hp_mem
          exact Nat.pos_of_ne_zero (Finsupp.mem_support_iff.mp hp_mem)
        have hp_dvd_pow : p ∣ p ^ (n.factorization p) := dvd_pow_self p (Nat.ne_of_gt hexp_pos)
        have hp_dvd_a : p ∣ a := dvd_trans hp_dvd_pow (Finset.dvd_prod_of_mem _ hpS)
        exact Nat.mem_primeFactors.mpr ⟨hp_prime, hp_dvd_a, ha_ne⟩
    refine ⟨(a, b), ?_, hpf⟩
    simp only [primOrdPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal]
    exact ⟨⟨hab, hne⟩, hcop⟩

/-- For any prime power `p^a` (`a ≥ 1`), `c*(p^a) = 1` (`LEM-0009`). -/
theorem cStar_prime_pow {p a : ℕ} (hp : Nat.Prime p) (ha : 1 ≤ a) :
    cStar (p ^ a) = 1 := by
  have hp2 : 2 ≤ p := hp.two_le
  have hpa2 : 2 ≤ p ^ a := by
    calc
      2 ≤ p := hp2
      _ = p ^ 1 := (pow_one p).symm
      _ ≤ p ^ a := Nat.pow_le_pow_right hp.pos ha
  have h2 := two_mul_cStar_eq_tauStar hpa2
  have htau := tauStar_eq_two_pow_omega (by omega : 1 ≤ p ^ a)
  have hpf : (p ^ a).primeFactors = {p} := Nat.primeFactors_prime_pow (by omega) hp
  rw [hpf, Finset.card_singleton] at htau
  omega

/-- Zeroth spectral moment recovers `c(n)` (`THM-0015`). -/
theorem specMoment_zero_eq_cFun {n : ℕ} (hn : 1 ≤ n) :
    specMoment 0 n = PrimeLab.Geometry.cFun n := by
  unfold specMoment
  simp [sym_card_eq_cFun hn]

/-- Exact canonical gcd factorization of spectral moments `M_k(n) = ∑_{g² ∣ n} g^{2k} M_k*(n/g²)`
    (`LEM-0009`, `THM-0015`, `THM-0016`). -/
theorem specMoment_decomp (k : ℕ) {n : ℕ} (hn : 1 ≤ n) :
    specMoment k n =
      ∑ g ∈ n.divisors.filter (fun g => g ^ 2 ∣ n),
        g ^ (2 * k) * primMoment k (n / g ^ 2) := by
  have hne : n ≠ 0 := by omega
  unfold specMoment primMoment
  have hrhs :
      (∑ g ∈ n.divisors.filter (fun g => g ^ 2 ∣ n),
        g ^ (2 * k) * ∑ p ∈ primSymPairs (n / g ^ 2), (p.1 ^ 2 + p.2 ^ 2) ^ k) =
      ∑ x ∈ (n.divisors.filter (fun g => g ^ 2 ∣ n)).sigma (fun g => primSymPairs (n / g ^ 2)),
        x.1 ^ (2 * k) * (x.2.1 ^ 2 + x.2.2 ^ 2) ^ k := by
    rw [Finset.sum_sigma]
    refine Finset.sum_congr rfl fun g _ => ?_
    rw [Finset.mul_sum]
  rw [hrhs]
  symm
  refine Finset.sum_bij (fun x _ => (x.1 * x.2.1, x.1 * x.2.2)) ?_ ?_ ?_ ?_
  · intro x hx
    rcases Finset.mem_sigma.mp hx with ⟨hg, hp⟩
    simp only [Finset.mem_filter, Nat.mem_divisors] at hg
    simp only [primSymPairs, symDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp ⊢
    refine ⟨⟨?_, hne⟩, Nat.mul_le_mul_left x.1 hp.1.2⟩
    calc
      (x.1 * x.2.1) * (x.1 * x.2.2) = x.1 ^ 2 * (x.2.1 * x.2.2) := by ring
      _ = x.1 ^ 2 * (n / x.1 ^ 2) := by rw [hp.1.1.1]
      _ = n := Nat.mul_div_cancel' hg.2
  · intro x₁ hx₁ x₂ hx₂ heq
    rcases Finset.mem_sigma.mp hx₁ with ⟨hg₁, hp₁⟩
    rcases Finset.mem_sigma.mp hx₂ with ⟨hg₂, hp₂⟩
    simp only [primSymPairs, symDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp₁ hp₂
    have hfst : x₁.1 * x₁.2.1 = x₂.1 * x₂.2.1 := congrArg Prod.fst heq
    have hsnd : x₁.1 * x₁.2.2 = x₂.1 * x₂.2.2 := congrArg Prod.snd heq
    have hg_eq : x₁.1 = x₂.1 := by
      have hgcd := congrArg₂ Nat.gcd hfst hsnd
      rw [Nat.gcd_mul_left, Nat.gcd_mul_left, hp₁.2.gcd_eq_one, hp₂.2.gcd_eq_one,
        mul_one, mul_one] at hgcd
      exact hgcd
    simp only [Finset.mem_filter, Nat.mem_divisors] at hg₁
    have hg1_pos : 0 < x₁.1 := Nat.pos_of_ne_zero (fun h0 => by
      rw [h0] at hg₁
      exact hne (zero_dvd_iff.mp hg₁.1.1))
    have ha_eq : x₁.2.1 = x₂.2.1 :=
      Nat.eq_of_mul_eq_mul_left hg1_pos (by rw [hfst, hg_eq])
    have hb_eq : x₁.2.2 = x₂.2.2 :=
      Nat.eq_of_mul_eq_mul_left hg1_pos (by rw [hsnd, hg_eq])
    cases x₁ with
    | mk g₁ p₁ =>
      cases x₂ with
      | mk g₂ p₂ =>
        dsimp at hg_eq ha_eq hb_eq
        subst hg_eq
        have hp_eq : p₁ = p₂ := Prod.ext ha_eq hb_eq
        subst hp_eq
        rfl
  · intro p hp
    simp only [symDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal] at hp
    let g := Nat.gcd p.1 p.2
    have ha_pos : 0 < p.1 := Nat.pos_of_ne_zero (fun h0 => by rw [h0, zero_mul] at hp; exact hne hp.1.1.symm)
    have hg_pos : 0 < g := Nat.gcd_pos_of_pos_left p.2 ha_pos
    have hg_dvd_a : g ∣ p.1 := Nat.gcd_dvd_left p.1 p.2
    have hg_dvd_b : g ∣ p.2 := Nat.gcd_dvd_right p.1 p.2
    have hg2_dvd : g ^ 2 ∣ n := by
      rw [pow_two, ← hp.1.1]
      exact mul_dvd_mul hg_dvd_a hg_dvd_b
    have hg_dvd_n : g ∣ n := dvd_trans (dvd_pow_self g (by decide : 2 ≠ 0)) hg2_dvd
    have hdiv_prod : (p.1 / g) * (p.2 / g) = n / g ^ 2 := by
      have hg2_pos : 0 < g ^ 2 := pow_pos hg_pos 2
      apply Nat.eq_of_mul_eq_mul_left hg2_pos
      calc
        g ^ 2 * ((p.1 / g) * (p.2 / g)) = (g * (p.1 / g)) * (g * (p.2 / g)) := by ring
        _ = p.1 * p.2 := by rw [Nat.mul_div_cancel' hg_dvd_a, Nat.mul_div_cancel' hg_dvd_b]
        _ = n := hp.1.1
        _ = g ^ 2 * (n / g ^ 2) := (Nat.mul_div_cancel' hg2_dvd).symm
    have hdiv_ne : n / g ^ 2 ≠ 0 := by
      intro h0
      have hmul := Nat.mul_div_cancel' hg2_dvd
      rw [h0, mul_zero] at hmul
      exact hne hmul.symm
    refine ⟨⟨g, (p.1 / g, p.2 / g)⟩, ?_, ?_⟩
    · refine Finset.mem_sigma.mpr ⟨?_, ?_⟩
      · simp only [Finset.mem_filter, Nat.mem_divisors]
        exact ⟨⟨hg_dvd_n, hne⟩, hg2_dvd⟩
      · simp only [primSymPairs, symDivPairs, Finset.mem_filter, Nat.mem_divisorsAntidiagonal]
        exact ⟨⟨⟨hdiv_prod, hdiv_ne⟩, Nat.div_le_div_right hp.2⟩,
          Nat.coprime_div_gcd_div_gcd hg_pos⟩
    · exact Prod.ext (Nat.mul_div_cancel' hg_dvd_a) (Nat.mul_div_cancel' hg_dvd_b)
  · intro x _
    calc
      x.1 ^ (2 * k) * (x.2.1 ^ 2 + x.2.2 ^ 2) ^ k
          = (x.1 ^ 2) ^ k * (x.2.1 ^ 2 + x.2.2 ^ 2) ^ k := by rw [pow_mul]
      _ = (x.1 ^ 2 * (x.2.1 ^ 2 + x.2.2 ^ 2)) ^ k := (mul_pow _ _ k).symm
      _ = ((x.1 * x.2.1) ^ 2 + (x.1 * x.2.2) ^ 2) ^ k := by ring

/-- Exact multiplicity factorization `c(n) = ∑_{g² ∣ n} c*(n / g²)` (`LEM-0009`, `THM-0016`). -/
theorem sym_card_decomp {n : ℕ} (hn : 1 ≤ n) :
    PrimeLab.Geometry.cFun n =
      ∑ g ∈ n.divisors.filter (fun g => g ^ 2 ∣ n), cStar (n / g ^ 2) := by
  have h := specMoment_decomp 0 hn
  rw [specMoment_zero_eq_cFun hn] at h
  rw [h]
  refine Finset.sum_congr rfl fun g _ => ?_
  unfold primMoment cStar
  simp

end PrimeLab.Spectral
