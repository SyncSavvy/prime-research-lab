import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.NumberTheory.Divisors
import Mathlib.Data.Nat.Prime.Basic
import Mathlib.Data.Nat.Factorization.Basic
import Mathlib.Tactic

/-!
# PrimeLab.Geometry.PhaseCancellations

Formalização em Lean 4 das identidades finitas, da obstrução 2-ádica de cancelamentos,
da decomposição em banda, do teorema do fator primo dominante, da identidade de banda
para primos `p ≡ 3 (mod 4)` (`REV-0018`) e da periodicidade do relógio finito
(`INV-0003` / `QST-0004` / Issue #58 / `INB-0035` / `REV-0018`).

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators

/-! ### 1. Fase discreta `i^k` e caráter `χ₄` -/

/-- Parte real de `i^k`. -/
def phaseRe (k : ℕ) : ℤ :=
  match k % 4 with
  | 0 => 1
  | 2 => -1
  | _ => 0

/-- Parte imaginária de `i^k`. -/
def phaseIm (k : ℕ) : ℤ :=
  match k % 4 with
  | 1 => 1
  | 3 => -1
  | _ => 0

/-- Caráter primitivo de Dirichlet módulo 4: `χ₄(d) = 1` se `d ≡ 1 (mod 4)`,
    `-1` se `d ≡ 3 (mod 4)`, e `0` se `d` é par. -/
def chi4 (d : ℕ) : ℤ :=
  if d % 4 = 1 then 1 else if d % 4 = 3 then -1 else 0

/-- Multiplicatividade completa de `χ₄`. -/
theorem chi4_mul (a b : ℕ) : chi4 (a * b) = chi4 a * chi4 b := by
  unfold chi4
  have ha : a % 4 < 4 := Nat.mod_lt a (by decide)
  have hb : b % 4 < 4 := Nat.mod_lt b (by decide)
  have hmul : (a * b) % 4 = ((a % 4) * (b % 4)) % 4 := Nat.mul_mod a b 4
  rw [hmul]
  interval_cases (a % 4) <;> interval_cases (b % 4) <;> decide

/-- Para todo ímpar `d`, `χ₄(d)² = 1`. -/
theorem chi4_sq_of_odd {d : ℕ} (hd : d % 2 = 1) : chi4 d * chi4 d = 1 := by
  unfold chi4
  have h4 : d % 4 = 1 ∨ d % 4 = 3 := by omega
  rcases h4 with h | h <;> simp [h]

/-- Para todo ímpar `d`, `χ₄(d) = 1 ∨ χ₄(d) = -1`. -/
theorem chi4_odd_values {d : ℕ} (hd : d % 2 = 1) : chi4 d = 1 ∨ chi4 d = -1 := by
  unfold chi4
  have h4 : d % 4 = 1 ∨ d % 4 = 3 := by omega
  rcases h4 with h | h <;> simp [h]

/-- Multiplicatividade em potências: `χ₄(p^j) = (χ₄ p)^j`. -/
theorem chi4_pow (p j : ℕ) : chi4 (p ^ j) = (chi4 p) ^ j := by
  induction j with
  | zero => simp [chi4]
  | succ k ih =>
    rw [pow_succ, pow_succ, chi4_mul, ih]

/-- Proposição A (termo a termo): para `a ≤ b` ambos ímpares, `Re(i^{b-a}) = χ₄(a * b)`. -/
theorem phaseRe_odd_pair {a b : ℕ} (ha : a % 2 = 1) (hb : b % 2 = 1) (hle : a ≤ b) :
    phaseRe (b - a) = chi4 (a * b) := by
  rw [chi4_mul]
  unfold phaseRe chi4
  have ha4 : a % 4 = 1 ∨ a % 4 = 3 := by omega
  have hb4 : b % 4 = 1 ∨ b % 4 = 3 := by omega
  rcases ha4 with ha1 | ha3 <;> rcases hb4 with hb1 | hb3
  · have hmod : (b - a) % 4 = 0 := by omega
    simp [hmod, ha1, hb1]
  · have hmod : (b - a) % 4 = 2 := by omega
    simp [hmod, ha1, hb3]
  · have hmod : (b - a) % 4 = 2 := by omega
    simp [hmod, ha3, hb1]
  · have hmod : (b - a) % 4 = 0 := by omega
    simp [hmod, ha3, hb3]

/-- Proposição A (termo a termo): para `a ≤ b` ambos ímpares, `Im(i^{b-a}) = 0`. -/
theorem phaseIm_odd_pair {a b : ℕ} (ha : a % 2 = 1) (hb : b % 2 = 1) (hle : a ≤ b) :
    phaseIm (b - a) = 0 := by
  unfold phaseIm
  have hmod : (b - a) % 4 = 0 ∨ (b - a) % 4 = 2 := by omega
  rcases hmod with h | h <;> simp [h]

/-! ### 2. Fórmula da parte real (Proposição B) e obstrução 2-ádica -/

/-- Fórmula fechada da Proposição B para `Re R(2^e m)` (`e ≥ 1`, `t = τ(m) ≥ 1`). -/
def reFormula (e t : ℕ) : ℤ :=
  if e = 1 then 0
  else if e = 2 then (((t + 1) / 2 : ℕ) : ℤ)
  else if e = 3 then -(t : ℤ)
  else ((((e - 3) * t + 1) / 2 : ℕ) : ℤ) - (t : ℤ)

/-- Para `e ≥ 6` e `t ≥ 1`, a parte real é estritamente positiva. -/
theorem reFormula_pos_of_ge_six {e t : ℕ} (he : 6 ≤ e) (ht : 1 ≤ t) :
    0 < reFormula e t := by
  unfold reFormula
  have h1 : e ≠ 1 := by omega
  have h2 : e ≠ 2 := by omega
  have h3 : e ≠ 3 := by omega
  simp only [h1, h2, h3, ↓reduceIte]
  have hmul : 3 * t ≤ (e - 3) * t := Nat.mul_le_mul_right t (by omega)
  omega

/-- Caracterização exata dos zeros da parte real (`e ≥ 1, t ≥ 1`):
    `reFormula e t = 0 ↔ e = 1 ∨ e = 5 ∨ (e = 4 ∧ t = 1)`. -/
theorem reFormula_eq_zero_iff {e t : ℕ} (he : 1 ≤ e) (ht : 1 ≤ t) :
    reFormula e t = 0 ↔ e = 1 ∨ e = 5 ∨ (e = 4 ∧ t = 1) := by
  constructor
  · intro h
    by_cases h1 : e = 1
    · exact Or.inl h1
    by_cases h2 : e = 2
    · exfalso; subst h2; unfold reFormula at h; simp at h; omega
    by_cases h3 : e = 3
    · exfalso; subst h3; unfold reFormula at h; simp at h; omega
    by_cases h4 : e = 4
    · subst h4
      unfold reFormula at h
      simp at h
      right; right
      exact ⟨rfl, by omega⟩
    by_cases h5 : e = 5
    · exact Or.inr (Or.inl h5)
    · exfalso
      have h6 : 6 ≤ e := by omega
      have hpos := reFormula_pos_of_ge_six h6 ht
      omega
  · rintro (rfl | rfl | ⟨rfl, rfl⟩)
    · simp [reFormula]
    · unfold reFormula; simp; omega
    · simp [reFormula]

/-- Obstrução 2-ádica: descartado o caso excepcional `n = 16` (`e = 4, t = 1`, onde `Im R(16) = -1`),
    `reFormula e t = 0` força `e = 1 ∨ e = 5`. -/
theorem two_adic_obstruction_re {e t : ℕ} (he : 1 ≤ e) (ht : 1 ≤ t)
    (hzero : reFormula e t = 0) (hne16 : ¬(e = 4 ∧ t = 1)) :
    e = 1 ∨ e = 5 := by
  have h := (reFormula_eq_zero_iff he ht).mp hzero
  rcases h with h1 | h5 | h4
  · exact Or.inl h1
  · exact Or.inr h5
  · exact absurd h4 hne16

/-- Obstrução de paridade para `Im R`: uma soma finita de `t` termos em `{-1, +1}` só pode
    anular-se se `t` for par (logo `m` não pode ser quadrado perfeito). -/
theorem parity_obstruction_pm_one {α : Type*} [DecidableEq α] (s : Finset α) (f : α → ℤ)
    (hpm : ∀ x ∈ s, f x = 1 ∨ f x = -1) (hzero : ∑ x ∈ s, f x = 0) :
    Even s.card := by
  have hmod : ∀ (t : Finset α), (∀ x ∈ t, f x = 1 ∨ f x = -1) →
      (∑ x ∈ t, f x) % 2 = (t.card : ℤ) % 2 := by
    intro t
    induction t using Finset.induction_on with
    | empty => intro _; simp
    | @insert a t ha ih =>
      intro ht
      rw [Finset.sum_insert ha, Finset.card_insert_of_not_mem ha]
      have hfa : f a = 1 ∨ f a = -1 := ht a (Finset.mem_insert_self a t)
      have ih' := ih (fun x hx => ht x (Finset.mem_insert_of_mem hx))
      push_cast
      rcases hfa with h1 | hm1 <;> omega
  have h0 := hmod s hpm
  rw [hzero] at h0
  rw [Nat.even_iff]
  omega

/-! ### 3. Soma assinada `S_e(m)`, decomposição em banda e fator primo dominante -/

/-- Sinal do corte `d² < qm` (`+1`) vs `d² ≥ qm` (`-1`). -/
def sgnCut (q m d : ℕ) : ℤ :=
  if d * d < q * m then 1 else -1

/-- Soma assinada `S_e(m) = ∑_{d | m} χ₄(d) sgn(2^e m - d²)`. -/
def Se (e m : ℕ) : ℤ :=
  ∑ d ∈ m.divisors, chi4 d * sgnCut (2 ^ e) m d

/-- Soma completa de caráter `D(u) = ∑_{d | u} χ₄(d)` (critério de Fermat). -/
def Dfun (u : ℕ) : ℤ :=
  ∑ d ∈ u.divisors, chi4 d

/-- Verificação formal do caso excepcional `n = 16` (`e = 4, m = 1`): `Re = 0`, `S_4(1) = 1 ≠ 0`. -/
theorem counterexample_n16 : reFormula 4 1 = 0 ∧ Se 4 1 = 1 := by
  decide

/-- Verificação formal dos primeiros cancelamentos `n = 10` (`e = 1, m = 5`) e `n = 96` (`e = 5, m = 3`). -/
theorem first_cancellations_10_96 : Se 1 5 = 0 ∧ Se 5 3 = 0 := by
  decide

/-- Decomposição em banda (pareamento `{d, m/d}` com `d² < m` e `m` ímpar, `q` par):
    - quando `χ₄(m) = -1`, apenas `q d² < m` contribui `2 χ₄(d)`;
    - quando `χ₄(m) = +1`, apenas a banda `d² < m < q d²` contribui `2 χ₄(d)`. -/
theorem band_pair_identity {q m d : ℕ} (hq : q % 2 = 0) (hqpos : 1 ≤ q)
    (hm : m % 2 = 1) (hdvd : d ∣ m) (hlt : d * d < m) :
    chi4 d * sgnCut q m d + chi4 (m / d) * sgnCut q m (m / d) =
      if q * (d * d) < m then (1 - chi4 m) * chi4 d else (1 + chi4 m) * chi4 d := by
  have hd_pos : 0 < d := Nat.pos_of_ne_zero (by rintro rfl; simp at hdvd; omega)
  have hmul : d * (m / d) = m := Nat.mul_div_cancel' hdvd
  have hd_odd : d % 2 = 1 := by
    by_contra h
    have h2 : 2 ∣ d := by omega
    have h2m : 2 ∣ m := dvd_trans h2 hdvd
    omega
  have hchi_sq : chi4 d * chi4 d = 1 := chi4_sq_of_odd hd_odd
  have hchi_comp : chi4 (m / d) = chi4 m * chi4 d := by
    have h1 : chi4 m = chi4 d * chi4 (m / d) := by
      conv_lhs => rw [← hmul]
      rw [chi4_mul]
    calc chi4 (m / d) = 1 * chi4 (m / d) := by ring
      _ = (chi4 d * chi4 d) * chi4 (m / d) := by rw [hchi_sq]
      _ = (chi4 d * chi4 (m / d)) * chi4 d := by ring
      _ = chi4 m * chi4 d := by rw [← h1]
  have hsgn1 : sgnCut q m d = 1 := by
    unfold sgnCut
    have h1 : d * d < q * m := by nlinarith
    simp [h1]
  rw [hsgn1, hchi_comp]
  -- (m / d)^2 < q * m <=> m^2 < q * m * d^2 <=> m < q * d^2
  have hcut : (m / d) * (m / d) < q * m ↔ m < q * (d * d) := by
    have hm_pos : 0 < m := by omega
    constructor
    · intro h
      have h1 : d * d * ((m / d) * (m / d)) < d * d * (q * m) :=
        Nat.mul_lt_mul_of_pos_left h (Nat.mul_pos hd_pos hd_pos)
      have h2 : d * d * ((m / d) * (m / d)) = m * m := by
        calc d * d * ((m / d) * (m / d)) = (d * (m / d)) * (d * (m / d)) := by ring
          _ = m * m := by rw [hmul]
      rw [h2] at h1
      have h3 : m * m < m * (q * (d * d)) := by linarith
      exact Nat.lt_of_mul_lt_mul_left h3
    · intro h
      have h1 : m * m < m * (q * (d * d)) := Nat.mul_lt_mul_of_pos_left h hm_pos
      have h2 : d * d * ((m / d) * (m / d)) = m * m := by
        calc d * d * ((m / d) * (m / d)) = (d * (m / d)) * (d * (m / d)) := by ring
          _ = m * m := by rw [hmul]
      have h3 : d * d * ((m / d) * (m / d)) < d * d * (q * m) := by linarith
      exact Nat.lt_of_mul_lt_mul_left h3
  have hne : q * (d * d) ≠ m := by
    intro heq
    have h2 : 2 ∣ q * (d * d) := dvd_mul_of_dvd_left (Nat.dvd_of_mod_eq_zero hq) _
    rw [heq] at h2
    omega
  unfold sgnCut
  split_ifs with hA hB hB
  · exfalso; rw [hcut] at hA; omega
  · ring
  · ring
  · exfalso; rw [hcut] at hA; omega

/-- Decomposição de soma sobre divisores de um produto coprimo `a * b`. -/
private theorem sum_divisors_coprime_mul {a b : ℕ} (hcop : Nat.Coprime a b) (f : ℕ → ℤ) :
    ∑ d ∈ (a * b).divisors, f d = ∑ x ∈ a.divisors, ∑ y ∈ b.divisors, f (x * y) := by
  have hprod : ∑ p ∈ a.divisors ×ˢ b.divisors, f (p.1 * p.2) =
      ∑ x ∈ a.divisors, ∑ y ∈ b.divisors, f (x * y) :=
    Finset.sum_product a.divisors b.divisors (fun p => f (p.1 * p.2))
  rw [← hprod]
  symm
  refine Finset.sum_bij (fun p _ => p.1 * p.2) ?_ ?_ ?_ ?_
  · intro ⟨x, y⟩ hp
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp
    rw [Nat.mem_divisors]
    exact ⟨mul_dvd_mul hp.1.1 hp.2.1, mul_ne_zero hp.1.2 hp.2.2⟩
  · intro ⟨x₁, y₁⟩ hp₁ ⟨x₂, y₂⟩ hp₂ heq
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp₁ hp₂
    dsimp only at heq
    have hx1 : x₁ ∣ x₂ := by
      have h1 : x₁ ∣ x₂ * y₂ := ⟨y₁, by linarith⟩
      exact (Nat.Coprime.coprime_dvd_left hp₁.1.1 (Nat.Coprime.coprime_dvd_right hp₂.2.1 hcop)).dvd_of_dvd_mul_right h1
    have hx2 : x₂ ∣ x₁ := by
      have h1 : x₂ ∣ x₁ * y₁ := ⟨y₂, by linarith⟩
      exact (Nat.Coprime.coprime_dvd_left hp₂.1.1 (Nat.Coprime.coprime_dvd_right hp₁.2.1 hcop)).dvd_of_dvd_mul_right h1
    have hx : x₁ = x₂ := Nat.dvd_antisymm hx1 hx2
    have hxpos : 0 < x₁ := Nat.pos_of_ne_zero (by rintro rfl; simp at hp₁)
    have hy : y₁ = y₂ := Nat.eq_of_mul_eq_mul_left hxpos (by rw [← hx] at heq; exact heq)
    exact Prod.ext hx hy
  · intro d hd
    rw [Nat.mem_divisors] at hd
    have ha0 : a ≠ 0 := left_ne_zero_of_mul hd.2
    have hb0 : b ≠ 0 := right_ne_zero_of_mul hd.2
    rcases Nat.dvd_mul.mp hd.1 with ⟨x, y, hx, hy, rfl⟩
    exact ⟨(x, y), by rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors]; exact ⟨⟨hx, ha0⟩, ⟨hy, hb0⟩⟩, rfl⟩
  · intro _ _; rfl

/-- Teorema do fator primo dominante (`m = P^r u`, `P` primo ímpar, `P > 2^e u`):
    decomposição exata da soma `S_e(P^r u)` em soma dupla sobre `0 ≤ j ≤ r` e `d ∣ u`. -/
private theorem Se_prime_pow_mul_decomp {e P r u : ℕ}
    (hP : Nat.Prime P) (hu_pos : 0 < u) (hPgt : 2 ^ e * u < P) :
    Se e (P ^ r * u) =
      ∑ j ∈ Finset.range (r + 1), (chi4 P) ^ j *
        ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ r * u) (P ^ j * d) := by
  have hcop : Nat.Coprime (P ^ r) u := by
    refine Nat.Coprime.pow_left r ?_
    rw [hP.coprime_iff_not_dvd]
    intro hdvd
    have hle : P ≤ u := Nat.le_of_dvd hu_pos hdvd
    have hq1 : 1 ≤ 2 ^ e := Nat.one_le_pow e 2 (by decide)
    have hu_le : u ≤ 2 ^ e * u := Nat.le_mul_of_pos_left u hq1
    omega
  unfold Se
  rw [sum_divisors_coprime_mul hcop]
  rw [Nat.divisors_prime_pow hP]
  rw [Finset.sum_map]
  refine Finset.sum_congr rfl (fun j _ => ?_)
  simp only [Function.Embedding.coeFn_mk]
  rw [Finset.mul_sum]
  refine Finset.sum_congr rfl (fun d _ => ?_)
  rw [chi4_mul, chi4_pow P j]
  ring

/-- Sinal fixo `+1` quando `2j < r` no regime dominante `P > 2^e u`. -/
private theorem sgnCut_dominant_lt {e P r u j d : ℕ}
    (hPgt : 2 ^ e * u < P) (hdvd : d ∣ u) (hu_pos : 0 < u) (hj : 2 * j < r) :
    sgnCut (2 ^ e) (P ^ r * u) (P ^ j * d) = 1 := by
  unfold sgnCut
  have hd_le : d ≤ u := Nat.le_of_dvd hu_pos hdvd
  have hq1 : 1 ≤ 2 ^ e := Nat.one_le_pow e 2 (by decide)
  have hP1 : 1 ≤ P := by omega
  have hpow : P ^ (2 * j + 1) ≤ P ^ r := Nat.pow_le_pow_right hP1 (by omega)
  have hd2 : d * d ≤ u * u := Nat.mul_le_mul hd_le hd_le
  have h1 : P ^ (2 * j) * (d * d) ≤ P ^ (2 * j) * (u * u) := Nat.mul_le_mul_left _ hd2
  have h2 : u < P := by
    have : u ≤ 2 ^ e * u := Nat.le_mul_of_pos_left u hq1
    omega
  have h3 : u * u < 2 ^ e * P * u := by
    have h3a : u * u < P * u := Nat.mul_lt_mul_of_pos_right h2 hu_pos
    have h3b : P * u ≤ 2 ^ e * (P * u) := Nat.le_mul_of_pos_left _ hq1
    linarith
  have h4 : P ^ (2 * j) * (u * u) < P ^ (2 * j) * (2 ^ e * P * u) :=
    Nat.mul_lt_mul_of_pos_left h3 (Nat.pow_pos (by omega))
  have h5 : P ^ (2 * j) * (2 ^ e * P * u) = 2 ^ e * P ^ (2 * j + 1) * u := by
    rw [pow_succ]; ring
  have h6 : 2 ^ e * P ^ (2 * j + 1) * u ≤ 2 ^ e * P ^ r * u := by
    have := Nat.mul_le_mul_left (2 ^ e) hpow
    exact Nat.mul_le_mul_right u this
  have hfinal : (P ^ j * d) * (P ^ j * d) < 2 ^ e * (P ^ r * u) := by
    have hsq : (P ^ j * d) * (P ^ j * d) = P ^ (2 * j) * (d * d) := by
      rw [two_mul, pow_add]; ring
    rw [hsq]
    linarith
  simp [hfinal]

/-- Sinal fixo `-1` quando `r < 2j` no regime dominante `P > 2^e u`. -/
private theorem sgnCut_dominant_gt {e P r u j d : ℕ}
    (hPgt : 2 ^ e * u < P) (hd_pos : 0 < d) (hj : r < 2 * j) :
    sgnCut (2 ^ e) (P ^ r * u) (P ^ j * d) = -1 := by
  unfold sgnCut
  have hP1 : 1 ≤ P := by omega
  have hpow : P ^ (r + 1) ≤ P ^ (2 * j) := Nat.pow_le_pow_right hP1 (by omega)
  have h1 : 2 ^ e * (P ^ r * u) = P ^ r * (2 ^ e * u) := by ring
  have h2 : P ^ r * (2 ^ e * u) < P ^ r * P :=
    Nat.mul_lt_mul_of_pos_left hPgt (Nat.pow_pos (by omega))
  have h3 : P ^ r * P = P ^ (r + 1) := by rw [pow_succ]
  have h4 : P ^ (2 * j) ≤ P ^ (2 * j) * (d * d) :=
    Nat.le_mul_of_pos_right _ (Nat.mul_pos hd_pos hd_pos)
  have hnot : ¬ ((P ^ j * d) * (P ^ j * d) < 2 ^ e * (P ^ r * u)) := by
    have hsq : (P ^ j * d) * (P ^ j * d) = P ^ (2 * j) * (d * d) := by
      rw [two_mul, pow_add]; ring
    rw [hsq]
    omega
  simp [hnot]

/-- Sinal no termo central `j = h` quando `r = 2h`. -/
private theorem sgnCut_dominant_eq {e P h u d : ℕ} (hPpos : 0 < P) :
    sgnCut (2 ^ e) (P ^ (2 * h) * u) (P ^ h * d) = sgnCut (2 ^ e) u d := by
  unfold sgnCut
  have hpos : 0 < P ^ (2 * h) := Nat.pow_pos hPpos
  have hiff : (P ^ h * d) * (P ^ h * d) < 2 ^ e * (P ^ (2 * h) * u) ↔ d * d < 2 ^ e * u := by
    have h1 : (P ^ h * d) * (P ^ h * d) = P ^ (2 * h) * (d * d) := by
      rw [two_mul, pow_add]; ring
    have h2 : 2 ^ e * (P ^ (2 * h) * u) = P ^ (2 * h) * (2 ^ e * u) := by ring
    rw [h1, h2]
    exact Nat.mul_lt_mul_left hpos
  simp [hiff]

/-- **Teorema do Fator Primo Dominante (expoente par `r = 2h`):**
    para `P` primo ímpar, `u ≥ 1`, `P > 2^e u`, vale `S_e(P^{2h} u) = χ₄(P)^h · S_e(u)`. -/
theorem Se_dominant_even {e P h u : ℕ}
    (hP : Nat.Prime P) (hPodd : P % 2 = 1) (hu_pos : 0 < u) (hPgt : 2 ^ e * u < P) :
    Se e (P ^ (2 * h) * u) = (chi4 P) ^ h * Se e u := by
  rw [Se_prime_pow_mul_decomp hP hu_pos hPgt]
  have hsplit : Finset.range (2 * h + 1) =
      (Finset.range h ∪ {h}) ∪ (Finset.Ico (h + 1) (2 * h + 1)) := by
    ext x
    simp only [Finset.mem_range, Finset.mem_union, Finset.mem_singleton, Finset.mem_Ico]
    omega
  rw [hsplit]
  have hd1 : Disjoint (Finset.range h ∪ {h}) (Finset.Ico (h + 1) (2 * h + 1)) := by
    rw [Finset.disjoint_left]
    intro x hx hy
    simp only [Finset.mem_union, Finset.mem_range, Finset.mem_singleton] at hx
    simp only [Finset.mem_Ico] at hy
    omega
  have hd2 : Disjoint (Finset.range h) {h} := by
    simp [Finset.disjoint_singleton_right]
  rw [Finset.sum_union hd1, Finset.sum_union hd2, Finset.sum_singleton]
  -- Termo central j = h
  have hmid : (chi4 P) ^ h * ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h) * u) (P ^ h * d) =
      (chi4 P) ^ h * Se e u := by
    unfold Se
    congr 1
    refine Finset.sum_congr rfl (fun d _ => ?_)
    rw [sgnCut_dominant_eq hP.pos]
  -- Soma inferior j < h dá (∑_{j < h} ε^j) * Dfun u
  have hlow : ∑ j ∈ Finset.range h, (chi4 P) ^ j *
      ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h) * u) (P ^ j * d) =
      (∑ j ∈ Finset.range h, (chi4 P) ^ j) * Dfun u := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl (fun j hj => ?_)
    rw [Finset.mem_range] at hj
    congr 1
    unfold Dfun
    refine Finset.sum_congr rfl (fun d hd => ?_)
    rw [sgnCut_dominant_lt hPgt (Nat.dvd_of_mem_divisors hd) hu_pos (by omega), mul_one]
  -- Soma superior h < j ≤ 2h dá -(∑_{j=h+1}^{2h} ε^j) * Dfun u
  have hhigh : ∑ j ∈ Finset.Ico (h + 1) (2 * h + 1), (chi4 P) ^ j *
      ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h) * u) (P ^ j * d) =
      -(∑ j ∈ Finset.Ico (h + 1) (2 * h + 1), (chi4 P) ^ j) * Dfun u := by
    rw [neg_mul, Finset.sum_mul, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl (fun j hj => ?_)
    rw [Finset.mem_Ico] at hj
    have hinner : ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h) * u) (P ^ j * d) = -Dfun u := by
      unfold Dfun
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl (fun d hd => ?_)
      have hdpos : 0 < d := Nat.pos_of_mem_divisors hd
      rw [sgnCut_dominant_gt hPgt hdpos (by omega)]
      ring
    rw [hinner]
    ring
  -- Cancelamento dos coeficientes: ∑_{j=h+1}^{2h} ε^j = ∑_{j=0}^{h-1} ε^{j+h+1} = ∑_{j=0}^{h-1} ε^j
  have hcancel : ∑ j ∈ Finset.Ico (h + 1) (2 * h + 1), (chi4 P) ^ j =
      ∑ j ∈ Finset.range h, (chi4 P) ^ j := by
    have hsq : chi4 P * chi4 P = 1 := chi4_sq_of_odd hPodd
    have hpow2 : ∀ k : ℕ, (chi4 P) ^ (2 * k) = 1 := by
      intro k
      induction k with
      | zero => simp
      | succ k ih =>
        rw [Nat.mul_succ, pow_add, ih, one_mul, pow_two, hsq]
    refine Finset.sum_bij (fun j _ => 2 * h - j) ?_ ?_ ?_ ?_
    · intro j hj; dsimp only; rw [Finset.mem_Ico] at hj; rw [Finset.mem_range]; omega
    · intro j₁ hj₁ j₂ hj₂ heq; dsimp only at heq; rw [Finset.mem_Ico] at hj₁ hj₂; omega
    · intro k hk; rw [Finset.mem_range] at hk
      refine ⟨2 * h - k, ?_, ?_⟩
      · rw [Finset.mem_Ico]; omega
      · dsimp only; omega
    · intro j hj
      dsimp only
      rw [Finset.mem_Ico] at hj
      have hsum : (2 * h - j) + j = 2 * h := by omega
      have h1 : (chi4 P) ^ (2 * h - j) * (chi4 P) ^ j = 1 := by
        rw [← pow_add, hsum, hpow2]
      have hvals := chi4_odd_values hPodd
      rcases hvals with hv | hv
      · simp [hv]
      · have hsqj : (chi4 P) ^ j * (chi4 P) ^ j = 1 := by
          rw [← pow_add, ← two_mul, hpow2]
        calc (chi4 P) ^ j = (chi4 P) ^ j * 1 := by ring
          _ = (chi4 P) ^ j * ((chi4 P) ^ (2 * h - j) * (chi4 P) ^ j) := by rw [h1]
          _ = (chi4 P) ^ (2 * h - j) * ((chi4 P) ^ j * (chi4 P) ^ j) := by ring
          _ = (chi4 P) ^ (2 * h - j) := by rw [hsqj]; ring
  rw [hmid, hlow, hhigh, hcancel]
  ring

/-- **Teorema do Fator Primo Dominante (expoente ímpar `r = 2h + 1`):**
    para `P` primo ímpar, `u ≥ 1`, `P > 2^e u`, vale
    `S_e(P^{2h+1} u) = (1 - χ₄(P)) * (∑_{j=0}^h χ₄(P)^j) * D(u)`. -/
theorem Se_dominant_odd {e P h u : ℕ}
    (hP : Nat.Prime P) (hPodd : P % 2 = 1) (hu_pos : 0 < u) (hPgt : 2 ^ e * u < P) :
    Se e (P ^ (2 * h + 1) * u) =
      (1 - chi4 P) * (∑ j ∈ Finset.range (h + 1), (chi4 P) ^ j) * Dfun u := by
  rw [Se_prime_pow_mul_decomp hP hu_pos hPgt]
  have hsplit : Finset.range (2 * h + 2) =
      Finset.range (h + 1) ∪ Finset.Ico (h + 1) (2 * h + 2) := by
    ext x
    simp only [Finset.mem_range, Finset.mem_union, Finset.mem_Ico]
    omega
  rw [hsplit]
  have hd : Disjoint (Finset.range (h + 1)) (Finset.Ico (h + 1) (2 * h + 2)) := by
    rw [Finset.disjoint_left]
    intro x hx hy
    rw [Finset.mem_range] at hx
    rw [Finset.mem_Ico] at hy
    omega
  rw [Finset.sum_union hd]
  have hlow : ∑ j ∈ Finset.range (h + 1), (chi4 P) ^ j *
      ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h + 1) * u) (P ^ j * d) =
      (∑ j ∈ Finset.range (h + 1), (chi4 P) ^ j) * Dfun u := by
    rw [Finset.sum_mul]
    refine Finset.sum_congr rfl (fun j hj => ?_)
    rw [Finset.mem_range] at hj
    congr 1
    unfold Dfun
    refine Finset.sum_congr rfl (fun d hd => ?_)
    rw [sgnCut_dominant_lt hPgt (Nat.dvd_of_mem_divisors hd) hu_pos (by omega), mul_one]
  have hhigh : ∑ j ∈ Finset.Ico (h + 1) (2 * h + 2), (chi4 P) ^ j *
      ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h + 1) * u) (P ^ j * d) =
      -(∑ j ∈ Finset.Ico (h + 1) (2 * h + 2), (chi4 P) ^ j) * Dfun u := by
    rw [neg_mul, Finset.sum_mul, ← Finset.sum_neg_distrib]
    refine Finset.sum_congr rfl (fun j hj => ?_)
    rw [Finset.mem_Ico] at hj
    have hinner : ∑ d ∈ u.divisors, chi4 d * sgnCut (2 ^ e) (P ^ (2 * h + 1) * u) (P ^ j * d) = -Dfun u := by
      unfold Dfun
      rw [← Finset.sum_neg_distrib]
      refine Finset.sum_congr rfl (fun d hd => ?_)
      have hdpos : 0 < d := Nat.pos_of_mem_divisors hd
      rw [sgnCut_dominant_gt hPgt hdpos (by omega)]
      ring
    rw [hinner]
    ring
  have hshift : ∑ j ∈ Finset.Ico (h + 1) (2 * h + 2), (chi4 P) ^ j =
      chi4 P * ∑ j ∈ Finset.range (h + 1), (chi4 P) ^ j := by
    have hsq : chi4 P * chi4 P = 1 := chi4_sq_of_odd hPodd
    have hpow2 : ∀ k : ℕ, (chi4 P) ^ (2 * k) = 1 := by
      intro k
      induction k with
      | zero => simp
      | succ k ih =>
        rw [Nat.mul_succ, pow_add, ih, one_mul, pow_two, hsq]
    rw [Finset.mul_sum]
    refine Finset.sum_bij (fun j _ => 2 * h + 1 - j) ?_ ?_ ?_ ?_
    · intro j hj; dsimp only; rw [Finset.mem_Ico] at hj; rw [Finset.mem_range]; omega
    · intro j₁ hj₁ j₂ hj₂ heq; dsimp only at heq; rw [Finset.mem_Ico] at hj₁ hj₂; omega
    · intro k hk; rw [Finset.mem_range] at hk
      refine ⟨2 * h + 1 - k, ?_, ?_⟩
      · rw [Finset.mem_Ico]; omega
      · dsimp only; omega
    · intro j hj
      dsimp only
      rw [Finset.mem_Ico] at hj
      have hsum : (2 * h + 1 - j) + j = 2 * h + 1 := by omega
      have h1 : (chi4 P) ^ (2 * h + 1 - j) * (chi4 P) ^ j = chi4 P := by
        rw [← pow_add, hsum, pow_succ, hpow2, one_mul]
      have hsqj : (chi4 P) ^ j * (chi4 P) ^ j = 1 := by
        rw [← pow_add, ← two_mul, hpow2]
      calc (chi4 P) ^ j = (chi4 P) ^ j * 1 := by ring
        _ = (chi4 P) ^ j * ((chi4 P) ^ (2 * h + 1 - j) * (chi4 P) ^ j) * chi4 P := by
            rw [h1]; calc (chi4 P) ^ j * 1 = (chi4 P) ^ j * (chi4 P * chi4 P) := by rw [hsq]
              _ = (chi4 P) ^ j * chi4 P * chi4 P := by ring
        _ = chi4 P * (chi4 P) ^ (2 * h + 1 - j) * ((chi4 P) ^ j * (chi4 P) ^ j) := by ring
        _ = chi4 P * (chi4 P) ^ (2 * h + 1 - j) := by rw [hsqj]; ring
  rw [hlow, hhigh, hshift]
  ring

/-- Corolário (`r = 1`): para `m = P * u` no regime dominante `P > 2^e u`,
    `S_e(P * u) = 0 ↔ P % 4 = 1 ∨ D(u) = 0`. -/
theorem Se_dominant_r1_iff {e P u : ℕ}
    (hP : Nat.Prime P) (hPodd : P % 2 = 1) (hu_pos : 0 < u) (hPgt : 2 ^ e * u < P) :
    Se e (P * u) = 0 ↔ P % 4 = 1 ∨ Dfun u = 0 := by
  have h := Se_dominant_odd (e := e) (P := P) (h := 0) (u := u) hP hPodd hu_pos hPgt
  simp only [mul_zero, zero_add, pow_one, Finset.range_one, Finset.sum_singleton, pow_zero,
    mul_one] at h
  rw [h]
  have h4 : P % 4 = 1 ∨ P % 4 = 3 := by omega
  rcases h4 with h1 | h3
  · simp [chi4, h1]
  · simp [chi4, h3]

/-! ### 4. Identidade de cancelamento por primo `p ≡ 3 (mod 4)` (`REV-0018`, núcleo da densidade exata `17/64`) -/

/-- **Teorema da Banda de Cancelamento por Primo `p ≡ 3 (mod 4)` (`REV-0018`):**
    Para qualquer primo `p ≡ 3 (mod 4)` com `p ∤ v` (`v` ímpar), vale exatamente:
    `S_e(p * v) = 2 * ∑_{d | v, 2^e v < p d² ∧ d² < 2^e p v} χ₄(d)`.
    Em particular, se `v` não possui divisor no intervalo de razão fixa `(√(2^e v / p), √(2^e p v))`,
    então `S_e(p * v) = 0`. -/
theorem Se_prime_mod3_band {e p v : ℕ}
    (hp : Nat.Prime p) (hp3 : p % 4 = 3) (he : 1 ≤ e) (hv_odd : v % 2 = 1) (hndvd : ¬ p ∣ v) :
    Se e (p * v) =
      2 * ∑ d ∈ v.divisors.filter (fun d => 2 ^ e * v < p * (d * d) ∧ d * d < 2 ^ e * p * v), chi4 d := by
  have hcop : Nat.Coprime p v := hp.coprime_iff_not_dvd.mpr hndvd
  have hchip : chi4 p = -1 := by unfold chi4; simp [hp3]
  unfold Se
  rw [sum_divisors_coprime_mul hcop, hp.divisors]
  have hne1p : (1 : ℕ) ≠ p := (Nat.Prime.one_lt hp).ne
  rw [Finset.sum_pair hne1p]
  simp only [one_mul, chi4_mul, hchip]
  rw [← Finset.sum_add_distrib, Finset.mul_sum, Finset.sum_filter]
  refine Finset.sum_congr rfl (fun d hd => ?_)
  have hd_odd : d % 2 = 1 := by
    have hdvd := Nat.dvd_of_mem_divisors hd
    by_contra h
    have h2 : 2 ∣ d := by omega
    have h2v : 2 ∣ v := dvd_trans h2 hdvd
    omega
  have hq_even : (2 ^ e) % 2 = 0 := by
    have : 2 ∣ 2 ^ e := dvd_pow_self 2 (by omega)
    exact Nat.mod_eq_zero_of_dvd this
  have hne_cut : p * (d * d) ≠ 2 ^ e * v := by
    intro heq
    have h2 : 2 ∣ 2 ^ e * v := dvd_mul_of_dvd_left (Nat.dvd_of_mod_eq_zero hq_even) v
    rw [← heq] at h2
    have hp_odd : p % 2 = 1 := by omega
    have hodd : (p * (d * d)) % 2 = 1 := by
      rw [Nat.mul_mod, Nat.mul_mod d d, hp_odd, hd_odd]
    omega
  have hiff_p : (p * d) * (p * d) < 2 ^ e * (p * v) ↔ p * (d * d) < 2 ^ e * v := by
    have h1 : (p * d) * (p * d) = p * (p * (d * d)) := by ring
    have h2 : 2 ^ e * (p * v) = p * (2 ^ e * v) := by ring
    rw [h1, h2]
    exact Nat.mul_lt_mul_left hp.pos
  have hmul_assoc : 2 ^ e * (p * v) = 2 ^ e * p * v := by ring
  unfold sgnCut
  simp only [hiff_p]
  simp only [hmul_assoc]
  by_cases hA : d * d < 2 ^ e * p * v <;> by_cases hB : p * (d * d) < 2 ^ e * v
  · have hnot1 : ¬ (2 ^ e * v < p * (d * d)) := by omega
    simp [hA, hB, hnot1]
  · have hgt : 2 ^ e * v < p * (d * d) := by omega
    simp [hA, hB, hgt]; ring
  · exfalso
    have hp1 : 1 ≤ p := hp.pos
    have h1 : d * d ≤ p * (d * d) := Nat.le_mul_of_pos_left _ hp1
    have h2 : 2 ^ e * v ≤ 2 ^ e * p * v := by
      have : v ≤ p * v := Nat.le_mul_of_pos_left _ hp1
      nlinarith
    omega
  · simp [hA, hB]

/-- Corolário imediato: se `v` não tem divisor na banda `(√(2^e v / p), √(2^e p v))`, então `S_e(p * v) = 0`. -/
theorem Se_prime_mod3_eq_zero_of_empty_band {e p v : ℕ}
    (hp : Nat.Prime p) (hp3 : p % 4 = 3) (he : 1 ≤ e) (hv_odd : v % 2 = 1) (hndvd : ¬ p ∣ v)
    (hempty : ∀ d ∈ v.divisors, ¬ (2 ^ e * v < p * (d * d) ∧ d * d < 2 ^ e * p * v)) :
    Se e (p * v) = 0 := by
  rw [Se_prime_mod3_band hp hp3 he hv_odd hndvd]
  have hfilt : v.divisors.filter (fun d => 2 ^ e * v < p * (d * d) ∧ d * d < 2 ^ e * p * v) = ∅ := by
    rw [Finset.filter_eq_empty_iff]
    exact hempty
  rw [hfilt, Finset.sum_empty, mul_zero]

/-! ### 5. Obstrução de periodicidade do relógio finito (Seção 4 da Issue #58) -/

/-- Para qualquer módulo `L` com `a ∣ L` (`a ≥ 1`) e `T = 4 * L`, todo múltiplo `n = p * (1 + j * T)`
    preserva exatamente a ocupação `a ∣ n ↔ a ∣ p` (quando `a ∣ p` ou `¬ a ∣ p` com `a ∣ L`) e a fase
    retida `(n / a) % 4 = (p / a) % 4` para todo `a ∣ L`. -/
theorem finite_clock_periodicity {a L p j : ℕ} (ha : 0 < a) (hdvd : a ∣ L) :
    (a ∣ p * (1 + j * (4 * L)) ↔ a ∣ p) ∧
    (p * (1 + j * (4 * L)) / a) % 4 = (p / a) % 4 := by
  rcases hdvd with ⟨q, rfl⟩
  have hexp : p * (1 + j * (4 * (a * q))) = p + a * (4 * (p * j * q)) := by ring
  rw [hexp]
  constructor
  · exact Nat.dvd_add_left ⟨4 * (p * j * q), rfl⟩
  · rw [Nat.add_mul_div_left _ _ ha]
    omega

end PrimeLab.Geometry
