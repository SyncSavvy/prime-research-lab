import Mathlib.NumberTheory.SumTwoSquares
import Mathlib.Tactic
import PrimeLab.Geometry.DivisorMomentCongruences
import PrimeLab.Geometry.PhaseCancellations

/-!
# PrimeLab.Geometry.PhaseCancellationsBridge

Fechamento integral do núcleo finito e algébrico de `THM-0027` (`INV-0003` / `QST-0004` / Issue #58),
conectando diretamente a definição somatória `R(n) = ∑_{ab=n, 1 ≤ a ≤ b} i^{b-a}`
(`R_re n`, `R_im n` sobre `divisorPairsLe n`) às fórmulas fechadas de `PhaseCancellations.lean`:

1. **Proposição A (nível soma):** `R_re_odd`, `R_im_odd` e `R_odd_abs_eq_one_iff_prime`;
2. **Proposição B (nível soma):** `R_re (2^e * m) = reFormula e τ(m)` para `e ≥ 1`, `m` ímpar;
3. **Proposição C (nível soma):** `R_im (2^e * m) = ε_e * Se e m` e equivalência `sgnCut = Int.sign`;
4. **Obstrução 2-ádica + paridade ponta a ponta:** `R_eq_zero_obstruction` diretamente de `R_re = 0 ∧ R_im = 0`,
   mais testemunhas diretas `R(16) = -i`, `R(12) = R(5) = 1`, `R(10) = R(96) = 0`;
5. **Decomposição global em banda (Rodada 2A):** `Se_band_chi4_neg` e `Se_band_chi4_pos`;
6. **Critério de Fermat para `Dfun u` (Rodada 2B):** `Dfun_eq_zero_iff_not_sum_two_sq` via
   `Nat.eq_sq_add_sq_iff` (`Mathlib.NumberTheory.SumTwoSquares`).

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators

/-- Parte real direta de `R(n) = ∑_{ab=n, 1 ≤ a ≤ b} i^{b-a}`. -/
def R_re (n : ℕ) : ℤ :=
  ∑ a ∈ divisorPairsLe n, phaseRe (n / a - a)

/-- Parte imaginária direta de `R(n) = ∑_{ab=n, 1 ≤ a ≤ b} i^{b-a}`. -/
def R_im (n : ℕ) : ℤ :=
  ∑ a ∈ divisorPairsLe n, phaseIm (n / a - a)

/-! ### 1. Auxiliares de contagem, paridade e divisores -/

/-- `(divisorPairsLe n).card = cFun n` para todo `n ≥ 1`. -/
theorem divisorPairsLe_card_eq_cFun {n : ℕ} (hn : 1 ≤ n) :
    (divisorPairsLe n).card = cFun n := by
  have h := divisorMoment_zero_eq_cFun hn
  unfold divisorMoment at h
  simp only [pow_zero, Finset.sum_const, smul_eq_mul, mul_one] at h
  exact h

/-- Para todo `m ≥ 1`, `τ(m)` é par se e somente se `m` não é quadrado perfeito. -/
theorem even_card_divisors_iff_not_isSquare {m : ℕ} (hm : 1 ≤ m) :
    Even m.divisors.card ↔ ¬ IsSquare m := by
  have h := two_mul_divisorMoment_eq (k := 0) hm
  unfold divisorMoment orderedDivisorMoment at h
  simp only [pow_zero, Finset.sum_const, smul_eq_mul, mul_one, one_mul] at h
  rw [Nat.even_iff]
  split_ifs at h with hs
  · constructor
    · intro hev; omega
    · intro hnsq; exact absurd hs hnsq
  · constructor
    · intro _; exact hs
    · intro _; omega

/-- Auxiliar: se `d ∣ m` e `m` é ímpar, então `d` é ímpar. -/
private theorem odd_mod_of_dvd {d m : ℕ} (hm : m % 2 = 1) (hd : d ∣ m) : d % 2 = 1 := by
  by_contra h
  have h2 : 2 ∣ d := by omega
  have h2m : 2 ∣ m := dvd_trans h2 hd
  omega

/-- Multiplicatividade de `τ` em coprimos: `(a * b).divisors.card = a.divisors.card * b.divisors.card`. -/
private theorem card_divisors_coprime_mul {a b : ℕ} (hcop : Nat.Coprime a b) :
    (a * b).divisors.card = a.divisors.card * b.divisors.card := by
  rw [← Finset.card_product]
  symm
  refine Finset.card_bij (fun p _ => p.1 * p.2) ?_ ?_ ?_
  · intro ⟨x, y⟩ hp
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp
    rw [Nat.mem_divisors]
    exact ⟨mul_dvd_mul hp.1.1 hp.2.1, mul_ne_zero hp.1.2 hp.2.2⟩
  · intro ⟨x₁, y₁⟩ hp₁ ⟨x₂, y₂⟩ hp₂ heq
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp₁ hp₂
    dsimp only at heq
    have hx1 : x₁ ∣ x₂ :=
      (Nat.Coprime.coprime_dvd_left hp₁.1.1 (Nat.Coprime.coprime_dvd_right hp₂.2.1 hcop)).dvd_of_dvd_mul_right
        ⟨y₁, by linarith⟩
    have hx2 : x₂ ∣ x₁ :=
      (Nat.Coprime.coprime_dvd_left hp₂.1.1 (Nat.Coprime.coprime_dvd_right hp₁.2.1 hcop)).dvd_of_dvd_mul_right
        ⟨y₂, by linarith⟩
    have hx : x₁ = x₂ := Nat.dvd_antisymm hx1 hx2
    have hxpos : 0 < x₁ := Nat.pos_of_ne_zero (by rintro rfl; simp at hp₁)
    have hy : y₁ = y₂ := Nat.eq_of_mul_eq_mul_left hxpos (by rw [← hx] at heq; exact heq)
    exact Prod.ext hx hy
  · intro d hd
    rw [Nat.mem_divisors] at hd
    rcases Nat.dvd_mul.mp hd.1 with ⟨x, y, hx, hy, rfl⟩
    exact ⟨(x, y), by
      rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors]
      exact ⟨⟨hx, left_ne_zero_of_mul hd.2⟩, ⟨hy, right_ne_zero_of_mul hd.2⟩⟩, rfl⟩

/-! ### 2. Proposição A (nível soma) -/

/-- **Proposição A (parte real, `n` ímpar):** `R_re n = χ₄(n) * c(n)`. -/
theorem R_re_odd {n : ℕ} (hn : n % 2 = 1) :
    R_re n = chi4 n * (cFun n : ℤ) := by
  have hn1 : 1 ≤ n := by omega
  unfold R_re
  have hterm : ∀ a ∈ divisorPairsLe n, phaseRe (n / a - a) = chi4 n := by
    intro a ha
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
    have ha_dvd : a ∣ n := ha.1.1
    have ha_pos : 0 < a := Nat.pos_of_dvd_of_pos ha_dvd hn1
    have hmul : a * (n / a) = n := Nat.mul_div_cancel' ha_dvd
    have ha_le : a ≤ n / a := by nlinarith [ha.2]
    have ha_odd : a % 2 = 1 := odd_mod_of_dvd hn ha_dvd
    have hb_odd : (n / a) % 2 = 1 := odd_mod_of_dvd hn (Nat.div_dvd_of_dvd ha_dvd)
    rw [phaseRe_odd_pair ha_odd hb_odd ha_le, hmul]
  rw [Finset.sum_congr rfl hterm, Finset.sum_const, nsmul_eq_mul, divisorPairsLe_card_eq_cFun hn1]
  ring

/-- **Proposição A (parte imaginária, `n` ímpar):** `R_im n = 0`. -/
theorem R_im_odd {n : ℕ} (hn : n % 2 = 1) :
    R_im n = 0 := by
  have hn1 : 1 ≤ n := by omega
  unfold R_im
  have hterm : ∀ a ∈ divisorPairsLe n, phaseIm (n / a - a) = 0 := by
    intro a ha
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
    have ha_dvd : a ∣ n := ha.1.1
    have ha_pos : 0 < a := Nat.pos_of_dvd_of_pos ha_dvd hn1
    have hmul : a * (n / a) = n := Nat.mul_div_cancel' ha_dvd
    have ha_le : a ≤ n / a := by nlinarith [ha.2]
    have ha_odd : a % 2 = 1 := odd_mod_of_dvd hn ha_dvd
    have hb_odd : (n / a) % 2 = 1 := odd_mod_of_dvd hn (Nat.div_dvd_of_dvd ha_dvd)
    exact phaseIm_odd_pair ha_odd hb_odd ha_le
  rw [Finset.sum_congr rfl hterm, Finset.sum_const_zero]

/-- **Critério de primalidade nos ímpares `n ≥ 2`:** `|R(n)| = 1 ↔ Nat.Prime n`. -/
theorem R_odd_abs_eq_one_iff_prime {n : ℕ} (hn : 2 ≤ n) (hodd : n % 2 = 1) :
    (R_re n).natAbs = 1 ↔ Nat.Prime n := by
  rw [R_re_odd hodd, Int.natAbs_mul, Int.natAbs_ofNat]
  have hchi : (chi4 n).natAbs = 1 := by
    rcases chi4_odd_values hodd with h | h <;> simp [h]
  rw [hchi, one_mul]
  exact cFun_eq_one_iff_prime hn

/-! ### 3. Proposição B (nível soma: `R_re (2^e * m) = reFormula e τ(m)`) -/

/-- Bijeção `u ↦ 2 * u` entre `divisorPairsLe k` e pares par–par de `4 * k`. -/
private theorem sum_evenEvenDivisorPairs {k : ℕ} (hk : 1 ≤ k) (f : ℕ → ℤ) :
    ∑ a ∈ (divisorPairsLe (4 * k)).filter (fun a => Even a ∧ Even (4 * k / a)), f a =
      ∑ u ∈ divisorPairsLe k, f (2 * u) := by
  symm
  refine Finset.sum_bij (fun u _ => 2 * u) ?_ ?_ ?_ ?_
  · intro u hu
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu ⊢
    have hu_dvd : u ∣ k := hu.1.1
    have h4k_ne : 4 * k ≠ 0 := by omega
    have hdiv : 4 * k / (2 * u) = 2 * (k / u) := by
      have hu_pos : 0 < u := Nat.pos_of_dvd_of_pos hu_dvd hk
      have hmul : 2 * u * (2 * (k / u)) = 4 * k := by
        calc 2 * u * (2 * (k / u)) = 4 * (u * (k / u)) := by ring
          _ = 4 * k := by rw [Nat.mul_div_cancel' hu_dvd]
      exact Nat.div_eq_of_eq_mul_right (by omega) hmul.symm
    refine ⟨⟨⟨?_, h4k_ne⟩, ?_⟩, ⟨⟨u, by ring⟩, ?_⟩⟩
    · rcases hu_dvd with ⟨q, rfl⟩; exact ⟨2 * q, by ring⟩
    · nlinarith [hu.2]
    · rw [hdiv]; exact ⟨k / u, by ring⟩
  · intro u₁ _ u₂ _ heq; dsimp only at heq; omega
  · intro a ha
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
    obtain ⟨⟨⟨ha_dvd, _⟩, ha_sq⟩, ⟨⟨u, rfl⟩, ⟨v, hv⟩⟩⟩ := ha
    refine ⟨u, ?_, by ring⟩
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
    have hmul : (u + u) * (4 * k / (u + u)) = 4 * k := Nat.mul_div_cancel' ha_dvd
    rw [hv] at hmul
    have huv : u * v = k := by linarith
    refine ⟨⟨⟨v, huv.symm⟩, by omega⟩, ?_⟩
    nlinarith [ha_sq]
  · intro _ _; rfl

/-- Para qualquer `k ≥ 1`, `phaseRe (2 * t) = if Even t then 1 else -1`. -/
private theorem phaseRe_two_mul (t : ℕ) :
    phaseRe (2 * t) = if Even t then 1 else -1 := by
  unfold phaseRe
  rcases Nat.even_or_odd t with ⟨r, rfl⟩ | ⟨r, rfl⟩
  · have hmod : 2 * (r + r) % 4 = 0 := by omega
    have hev : Even (r + r) := ⟨r, rfl⟩
    simp [hmod, hev]
  · have hmod : 2 * (2 * r + 1) % 4 = 2 := by omega
    have hnev : ¬ Even (2 * r + 1) := by intro ⟨x, hx⟩; omega
    simp [hmod, hnev]

/-- Soma `∑_{u ∈ divisorPairsLe (2^r * m)} (if Even (k/u - u) then 1 else -1)` para `r ≥ 1, m` ímpar. -/
private theorem sum_alt_sign_two_pow_mul {r m : ℕ} (hr : 1 ≤ r) (hm : m % 2 = 1) :
    ∑ u ∈ divisorPairsLe (2 ^ r * m), (if Even (2 ^ r * m / u - u) then (1 : ℤ) else -1) =
      if r = 1 then -(m.divisors.card : ℤ)
      else ((((r - 1) * m.divisors.card + 1) / 2 : ℕ) : ℤ) - (m.divisors.card : ℤ) := by
  set k := 2 ^ r * m
  have hm_odd : Odd m := Nat.odd_iff.mpr hm
  have hm_pos : 1 ≤ m := by omega
  have hk_pos : 1 ≤ k := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
  -- Particionar `divisorPairsLe k` em pares par–par vs mistos (`mixedParityDivisorPairs k`)
  have hpart := Finset.sum_filter_add_sum_filter_not (divisorPairsLe k)
    (fun u => Even u ∧ Even (k / u))
    (fun u => if Even (k / u - u) then (1 : ℤ) else -1)
  -- Nos pares mistos (`¬(Even u ∧ Even (k/u))`), como `k` é par, exatamente um é par e outro ímpar ⇒ `k/u - u` é ímpar ⇒ `-1`
  have hmixed : ∑ u ∈ mixedParityDivisorPairs k, (if Even (k / u - u) then (1 : ℤ) else -1) =
      -(m.divisors.card : ℤ) := by
    have hterm : ∀ u ∈ mixedParityDivisorPairs k, (if Even (k / u - u) then (1 : ℤ) else -1) = -1 := by
      intro u hu
      simp only [mixedParityDivisorPairs, divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu
      have hu_dvd : u ∣ k := hu.1.1.1
      have hmul : u * (k / u) = k := Nat.mul_div_cancel' hu_dvd
      have hu_pos : 0 < u := Nat.pos_of_dvd_of_pos hu_dvd hk_pos
      have hu_le : u ≤ k / u := by nlinarith [hu.1.2]
      have hk_even : Even k := (Nat.even_pow.mpr ⟨even_two, by omega⟩).mul_right m
      have hodd_diff : ¬ Even (k / u - u) := by
        rcases Nat.even_or_odd u with ⟨x, hx⟩ | ⟨x, hx⟩
        · have hq_odd : Odd (k / u) := by
            rw [← Nat.not_even_iff_odd]
            intro hqe; exact hu.2 ⟨⟨x, hx⟩, hqe⟩
          rcases hq_odd with ⟨y, hy⟩
          intro ⟨z, hz⟩; omega
        · have hq_even : Even (k / u) := by
            by_contra hqne
            have hq_odd : Odd (k / u) := Nat.not_even_iff_odd.mp hqne
            have hprod_odd : Odd (u * (k / u)) := Odd.mul ⟨x, hx⟩ hq_odd
            rw [hmul] at hprod_odd
            exact (Nat.not_even_iff_odd.mpr hprod_odd) hk_even
          rcases hq_even with ⟨y, hy⟩
          intro ⟨z, hz⟩; omega
      simp [hodd_diff]
    rw [Finset.sum_congr rfl hterm, Finset.sum_const, nsmul_eq_mul,
      mixedParityDivisorPairs_card_eq_tau hr hm_odd]
    ring
  -- Nos pares par–par, `k/u - u` é par ⇒ `+1`
  have heven_val : ∑ u ∈ (divisorPairsLe k).filter (fun u => Even u ∧ Even (k / u)),
      (if Even (k / u - u) then (1 : ℤ) else -1) =
      (((divisorPairsLe k).filter (fun u => Even u ∧ Even (k / u))).card : ℤ) := by
    have hterm : ∀ u ∈ (divisorPairsLe k).filter (fun u => Even u ∧ Even (k / u)),
        (if Even (k / u - u) then (1 : ℤ) else -1) = 1 := by
      intro u hu
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu
      obtain ⟨⟨⟨hu_dvd, _⟩, hu_sq⟩, ⟨⟨x, hx⟩, ⟨y, hy⟩⟩⟩ := hu
      have hu_pos : 0 < u := Nat.pos_of_dvd_of_pos hu_dvd hk_pos
      have hmul : u * (k / u) = k := Nat.mul_div_cancel' hu_dvd
      have hu_le : u ≤ k / u := by nlinarith
      have hev : Even (k / u - u) := ⟨y - x, by omega⟩
      simp [hev]
    rw [Finset.sum_congr rfl hterm, Finset.sum_const, nsmul_eq_mul, mul_one]
  -- Combinar `r = 1` vs `r ≥ 2`
  have hsum_eq : ∑ u ∈ divisorPairsLe k, (if Even (k / u - u) then (1 : ℤ) else -1) =
      (((divisorPairsLe k).filter (fun u => Even u ∧ Even (k / u))).card : ℤ) - (m.divisors.card : ℤ) := by
    change ∑ u ∈ divisorPairsLe k, (if Even (k / u - u) then (1 : ℤ) else -1) = _
    have hmixed' : ∑ u ∈ (divisorPairsLe k).filter (fun u => ¬(Even u ∧ Even (k / u))),
        (if Even (k / u - u) then (1 : ℤ) else -1) = -(m.divisors.card : ℤ) := hmixed
    linarith
  rw [hsum_eq]
  split_ifs with hr1
  · -- r = 1: nenhum par par–par em 2 * m (pois 4 ∤ 2m)
    subst hr1
    have hempty : ((divisorPairsLe (2 ^ 1 * m)).filter (fun u => Even u ∧ Even (2 ^ 1 * m / u))) = ∅ := by
      rw [Finset.filter_eq_empty_iff]
      intro u hu hboth
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu
      obtain ⟨⟨x, hx⟩, ⟨y, hy⟩⟩ := hboth
      have hmul : u * (2 ^ 1 * m / u) = 2 ^ 1 * m := Nat.mul_div_cancel' hu.1.1
      rw [hy, hx] at hmul
      have h4 : 4 ∣ 2 ^ 1 * m := ⟨x * y, by linarith⟩
      omega
    rw [hempty, Finset.card_empty]
    simp
  · -- r ≥ 2: k = 4 * (2^(r-2) * m), bijeção com divisorPairsLe (2^(r-2) * m)
    have hr2 : 2 ≤ r := by omega
    set k' := 2 ^ (r - 2) * m
    have hk_eq : k = 4 * k' := by
      change 2 ^ r * m = 4 * (2 ^ (r - 2) * m)
      have hpow : 2 ^ r = 4 * 2 ^ (r - 2) := by
        calc 2 ^ r = 2 ^ (2 + (r - 2)) := by congr 1; omega
          _ = 2 ^ 2 * 2 ^ (r - 2) := pow_add 2 2 (r - 2)
          _ = 4 * 2 ^ (r - 2) := by norm_num
      rw [hpow]; ring
    have hk'_pos : 1 ≤ k' := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
    have hcard_even : (((divisorPairsLe k).filter (fun u => Even u ∧ Even (k / u))).card : ℤ) =
        (cFun k' : ℤ) := by
      rw [hk_eq]
      have hbij := sum_evenEvenDivisorPairs hk'_pos (fun _ => (1 : ℤ))
      simp only [Finset.sum_const, nsmul_eq_mul, mul_one] at hbij
      rw [hbij, divisorPairsLe_card_eq_cFun hk'_pos]
    rw [hcard_even]
    have hcop : Nat.Coprime (2 ^ (r - 2)) m := by
      have h2m : Nat.Coprime 2 m := Nat.coprime_two_left.mpr hm_odd
      exact h2m.pow_left (r - 2)
    have htau : k'.divisors.card = (r - 1) * m.divisors.card := by
      change (2 ^ (r - 2) * m).divisors.card = (r - 1) * m.divisors.card
      rw [card_divisors_coprime_mul hcop, Nat.divisors_prime_pow Nat.prime_two, Finset.card_map,
        Finset.card_range]
      congr 1; omega
    unfold cFun
    rw [htau]

/-- **Proposição B (nível soma, `e ≥ 1`, `m` ímpar):** `R_re (2^e * m) = reFormula e τ(m)`. -/
theorem R_re_two_pow_mul {e m : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) :
    R_re (2 ^ e * m) = reFormula e m.divisors.card := by
  set n := 2 ^ e * m
  have hm_pos : 1 ≤ m := by omega
  have hn_pos : 1 ≤ n := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
  have hn_even : Even n := (Nat.even_pow.mpr ⟨even_two, by omega⟩).mul_right m
  unfold R_re
  have hpart := Finset.sum_filter_add_sum_filter_not (divisorPairsLe n)
    (fun a => Even a ∧ Even (n / a)) (fun a => phaseRe (n / a - a))
  -- Pares mistos contribuem 0 para `phaseRe`
  have hmixed_zero : ∑ a ∈ (divisorPairsLe n).filter (fun a => ¬(Even a ∧ Even (n / a))),
      phaseRe (n / a - a) = 0 := by
    have hterm : ∀ a ∈ (divisorPairsLe n).filter (fun a => ¬(Even a ∧ Even (n / a))),
        phaseRe (n / a - a) = 0 := by
      intro a ha
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
      have ha_dvd : a ∣ n := ha.1.1.1
      have hmul : a * (n / a) = n := Nat.mul_div_cancel' ha_dvd
      have ha_pos : 0 < a := Nat.pos_of_dvd_of_pos ha_dvd hn_pos
      have ha_le : a ≤ n / a := by nlinarith [ha.1.2]
      have hodd_diff : (n / a - a) % 2 = 1 := by
        rcases Nat.even_or_odd a with ⟨x, hx⟩ | ⟨x, hx⟩
        · have hq_odd : Odd (n / a) := by
            rw [← Nat.not_even_iff_odd]; intro hqe; exact ha.2 ⟨⟨x, hx⟩, hqe⟩
          rcases hq_odd with ⟨y, hy⟩; omega
        · have hq_even : Even (n / a) := by
            by_contra hqne
            have hprod_odd : Odd (a * (n / a)) := Odd.mul ⟨x, hx⟩ (Nat.not_even_iff_odd.mp hqne)
            rw [hmul] at hprod_odd
            exact (Nat.not_even_iff_odd.mpr hprod_odd) hn_even
          rcases hq_even with ⟨y, hy⟩; omega
      unfold phaseRe
      have hmod : (n / a - a) % 4 = 1 ∨ (n / a - a) % 4 = 3 := by omega
      rcases hmod with h | h <;> simp [h]
    rw [Finset.sum_congr rfl hterm, Finset.sum_const_zero]
  rw [hmixed_zero, add_zero] at hpart
  rw [← hpart]
  by_cases he1 : e = 1
  · subst he1
    have hempty : (divisorPairsLe (2 ^ 1 * m)).filter (fun a => Even a ∧ Even (2 ^ 1 * m / a)) = ∅ := by
      rw [Finset.filter_eq_empty_iff]
      intro a ha hboth
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
      obtain ⟨⟨x, hx⟩, ⟨y, hy⟩⟩ := hboth
      have hmul : a * (2 ^ 1 * m / a) = 2 ^ 1 * m := Nat.mul_div_cancel' ha.1.1
      rw [hy, hx] at hmul
      have h4 : 4 ∣ 2 ^ 1 * m := ⟨x * y, by linarith⟩
      omega
    rw [hempty, Finset.sum_empty]
    simp [reFormula]
  · have he2 : 2 ≤ e := by omega
    set k := 2 ^ (e - 2) * m
    have hk_pos : 1 ≤ k := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
    have hn_eq : n = 4 * k := by
      change 2 ^ e * m = 4 * (2 ^ (e - 2) * m)
      have hpow : 2 ^ e = 4 * 2 ^ (e - 2) := by
        calc 2 ^ e = 2 ^ (2 + (e - 2)) := by congr 1; omega
          _ = 2 ^ 2 * 2 ^ (e - 2) := pow_add 2 2 (e - 2)
          _ = 4 * 2 ^ (e - 2) := by norm_num
      rw [hpow]; ring
    rw [hn_eq, sum_evenEvenDivisorPairs hk_pos]
    have hrewrite : ∀ u ∈ divisorPairsLe k,
        phaseRe (4 * k / (2 * u) - 2 * u) = if Even (k / u - u) then 1 else -1 := by
      intro u hu
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu
      have hu_dvd : u ∣ k := hu.1.1
      have hu_pos : 0 < u := Nat.pos_of_dvd_of_pos hu_dvd hk_pos
      have hdiv : 4 * k / (2 * u) = 2 * (k / u) := by
        have hmul : 2 * u * (2 * (k / u)) = 4 * k := by
          calc 2 * u * (2 * (k / u)) = 4 * (u * (k / u)) := by ring
            _ = 4 * k := by rw [Nat.mul_div_cancel' hu_dvd]
        exact Nat.div_eq_of_eq_mul_right (by omega) hmul.symm
      rw [hdiv, show 2 * (k / u) - 2 * u = 2 * (k / u - u) by omega, phaseRe_two_mul]
    rw [Finset.sum_congr rfl hrewrite]
    by_cases he2' : e = 2
    · subst he2'
      have hk_eq : k = m := by simp [k]
      rw [hk_eq]
      have hall : ∀ u ∈ divisorPairsLe m, (if Even (m / u - u) then (1 : ℤ) else -1) = 1 := by
        intro u hu
        simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at hu
        have hu_odd : u % 2 = 1 := odd_mod_of_dvd hm hu.1.1
        have hq_odd : (m / u) % 2 = 1 := odd_mod_of_dvd hm (Nat.div_dvd_of_dvd hu.1.1)
        have hev : Even (m / u - u) := by rw [Nat.even_iff]; omega
        simp [hev]
      rw [Finset.sum_congr rfl hall, Finset.sum_const, nsmul_eq_mul, mul_one,
        divisorPairsLe_card_eq_cFun hm_pos]
      unfold cFun reFormula
      simp
    · have hr1 : 1 ≤ e - 2 := by omega
      have hsum := sum_alt_sign_two_pow_mul hr1 hm
      change ∑ u ∈ divisorPairsLe (2 ^ (e - 2) * m), _ = _
      rw [hsum]
      unfold reFormula
      have hne1 : e ≠ 1 := he1
      have hne2 : e ≠ 2 := he2'
      by_cases he3 : e = 3
      · subst he3; simp
      · have hne_r1 : e - 2 ≠ 1 := by omega
        have hsub : e - 2 - 1 = e - 3 := by omega
        simp [hne1, hne2, he3, hne_r1, hsub]

/-! ### 4. Proposição C (nível soma: `R_im (2^e * m) = ε_e * Se e m`) -/

/-- Equivalência exata entre `sgnCut` e `Int.sign` no domínio `e ≥ 1`, `m` ímpar. -/
theorem sgnCut_eq_int_sign {e m d : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) (hd : d ∣ m) :
    sgnCut (2 ^ e) m d = Int.sign ((2 ^ e * m : ℤ) - (d * d : ℤ)) := by
  have hd_odd : d % 2 = 1 := odd_mod_of_dvd hm hd
  have hq_even : 2 ∣ 2 ^ e := dvd_pow_self 2 (by omega)
  have hne : d * d ≠ 2 ^ e * m := by
    intro heq
    have h2 : 2 ∣ d * d := by rw [heq]; exact dvd_mul_of_dvd_left hq_even m
    have hodd : (d * d) % 2 = 1 := by rw [Nat.mul_mod, hd_odd]
    omega
  unfold sgnCut
  by_cases hlt : d * d < 2 ^ e * m
  · simp only [hlt, ↓reduceIte]
    symm
    have hltZ : ((d * d : ℕ) : ℤ) < ((2 ^ e * m : ℕ) : ℤ) := by exact_mod_cast hlt
    push_cast at hltZ
    exact Int.sign_eq_one_of_pos (by linarith)
  · simp only [hlt, ↓reduceIte]
    have hgt : 2 ^ e * m < d * d := by omega
    symm
    have hgtZ : ((2 ^ e * m : ℕ) : ℤ) < ((d * d : ℕ) : ℤ) := by exact_mod_cast hgt
    push_cast at hgtZ
    exact Int.sign_eq_neg_one_of_neg (by linarith)

/-- Cálculo mod 4 da parte imaginária de um par misto `{d, 2^e m / d}` (`e ≥ 1`, `m` ímpar, `d ∣ m`). -/
private theorem phaseIm_mixed_pair {e m d : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) (hd : d ∣ m) :
    phaseIm (2 ^ e * m / min d (2 ^ e * m / d) - min d (2 ^ e * m / d)) =
      (if e = 1 then 1 else -1) * (chi4 d * sgnCut (2 ^ e) m d) := by
  set n := 2 ^ e * m
  have hm_pos : 1 ≤ m := by omega
  have hn_pos : 1 ≤ n := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
  have hd_pos : 0 < d := Nat.pos_of_dvd_of_pos hd hm_pos
  have hd_odd : d % 2 = 1 := odd_mod_of_dvd hm hd
  have hq_odd : (m / d) % 2 = 1 := odd_mod_of_dvd hm (Nat.div_dvd_of_dvd hd)
  have hd_dvd_n : d ∣ n := dvd_mul_of_dvd_right hd (2 ^ e)
  have hnd_eq : n / d = 2 ^ e * (m / d) := by
    have hmul : d * (2 ^ e * (m / d)) = n := by
      calc d * (2 ^ e * (m / d)) = 2 ^ e * (d * (m / d)) := by ring
        _ = 2 ^ e * m := by rw [Nat.mul_div_cancel' hd]
    exact Nat.div_eq_of_eq_mul_right hd_pos hmul.symm
  have hmul_nd : d * (n / d) = n := Nat.mul_div_cancel' hd_dvd_n
  have hdiv_back : n / (n / d) = d := Nat.div_div_self hd_dvd_n (by omega)
  have hne : d ≠ n / d := by
    intro heq
    have h2 : 2 ∣ 2 ^ e := dvd_pow_self 2 (by omega)
    have hev : 2 ∣ n / d := by rw [hnd_eq]; exact dvd_mul_of_dvd_left h2 _
    rw [← heq] at hev; omega
  have hmod_nd : (n / d) % 4 = if e = 1 then 2 else 0 := by
    rw [hnd_eq]
    by_cases he1 : e = 1
    · subst he1; simp only [pow_one, ↓reduceIte]; omega
    · simp only [he1, ↓reduceIte]
      have h4 : 4 ∣ 2 ^ e := by
        calc 4 = 2 ^ 2 := by norm_num
          _ ∣ 2 ^ e := Nat.pow_dvd_pow 2 (by omega)
      rcases h4 with ⟨t, ht⟩
      rw [ht, mul_assoc]
      exact Nat.mul_mod_right 4 _
  have hd4 : d % 4 = 1 ∨ d % 4 = 3 := by omega
  by_cases hlt : d * d < n
  · have hd_le : d ≤ n / d := by nlinarith
    rw [min_eq_left hd_le]
    unfold phaseIm chi4 sgnCut
    simp only [hlt, ↓reduceIte, mul_one]
    by_cases he1 : e = 1
    · rw [if_pos he1] at hmod_nd ⊢
      rcases hd4 with h1 | h3
      · have : (n / d - d) % 4 = 1 := by omega
        simp [this, h1]
      · have : (n / d - d) % 4 = 3 := by omega
        simp [this, h3]
    · rw [if_neg he1] at hmod_nd ⊢
      rcases hd4 with h1 | h3
      · have : (n / d - d) % 4 = 3 := by omega
        simp [this, h1]
      · have : (n / d - d) % 4 = 1 := by omega
        simp [this, h3]
  · have hnd_lt : n / d < d := by
      have : n ≤ d * d := by omega
      have : n / d ≤ d := by nlinarith
      omega
    rw [min_eq_right hnd_lt.le, hdiv_back]
    unfold phaseIm chi4 sgnCut
    simp only [hlt, ↓reduceIte]
    by_cases he1 : e = 1
    · rw [if_pos he1] at hmod_nd ⊢
      rcases hd4 with h1 | h3
      · have : (d - n / d) % 4 = 3 := by omega
        simp [this, h1]
      · have : (d - n / d) % 4 = 1 := by omega
        simp [this, h3]
    · rw [if_neg he1] at hmod_nd ⊢
      rcases hd4 with h1 | h3
      · have : (d - n / d) % 4 = 1 := by omega
        simp [this, h1]
      · have : (d - n / d) % 4 = 3 := by omega
        simp [this, h3]

/-- **Proposição C (nível soma, `e ≥ 1`, `m` ímpar):** `R_im (2^e * m) = ε_e * Se e m`. -/
theorem R_im_two_pow_mul {e m : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) :
    R_im (2 ^ e * m) = (if e = 1 then 1 else -1) * Se e m := by
  set n := 2 ^ e * m
  have hm_odd : Odd m := Nat.odd_iff.mpr hm
  have hm_pos : 1 ≤ m := by omega
  have hn_pos : 1 ≤ n := Nat.mul_pos (Nat.pow_pos (by decide)) hm_pos
  have h2e_even : Even (2 ^ e) := Nat.even_pow.mpr ⟨even_two, by omega⟩
  unfold R_im
  have hpart := Finset.sum_filter_add_sum_filter_not (divisorPairsLe n)
    (fun a => Even a ∧ Even (n / a)) (fun a => phaseIm (n / a - a))
  -- Pares par–par têm `n/a - a` par ⇒ `phaseIm = 0`
  have heven_zero : ∑ a ∈ (divisorPairsLe n).filter (fun a => Even a ∧ Even (n / a)),
      phaseIm (n / a - a) = 0 := by
    have hterm : ∀ a ∈ (divisorPairsLe n).filter (fun a => Even a ∧ Even (n / a)),
        phaseIm (n / a - a) = 0 := by
      intro a ha
      simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
      obtain ⟨⟨⟨ha_dvd, _⟩, ha_sq⟩, ⟨⟨x, hx⟩, ⟨y, hy⟩⟩⟩ := ha
      have ha_pos : 0 < a := Nat.pos_of_dvd_of_pos ha_dvd hn_pos
      have hmul : a * (n / a) = n := Nat.mul_div_cancel' ha_dvd
      have ha_le : a ≤ n / a := by nlinarith
      unfold phaseIm
      have hmod : (n / a - a) % 4 = 0 ∨ (n / a - a) % 4 = 2 := by omega
      rcases hmod with h | h <;> simp [h]
    rw [Finset.sum_congr rfl hterm, Finset.sum_const_zero]
  rw [heven_zero, zero_add] at hpart
  rw [← hpart]
  -- Bijeção `d ↦ min d (n / d)` entre `m.divisors` e `mixedParityDivisorPairs n`
  unfold Se
  rw [Finset.mul_sum]
  symm
  refine Finset.sum_bij (fun d _ => min d (n / d)) ?_ ?_ ?_ ?_
  · intro d hd
    simp only [Nat.mem_divisors] at hd
    have hd_odd : Odd d := Nat.odd_iff.mpr (odd_mod_of_dvd hm hd.1)
    have hd_dvd_n : d ∣ n := dvd_mul_of_dvd_right hd.1 (2 ^ e)
    have hq_even : Even (n / d) := by
      have hmul : d * (2 ^ e * (m / d)) = n := by
        calc d * (2 ^ e * (m / d)) = 2 ^ e * (d * (m / d)) := by ring
          _ = 2 ^ e * m := by rw [Nat.mul_div_cancel' hd.1]
      rw [Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hd.1 hm_pos) hmul.symm]
      exact h2e_even.mul_right (m / d)
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors]
    by_cases hle : d ≤ n / d
    · rw [min_eq_left hle]
      refine ⟨⟨⟨hd_dvd_n, by omega⟩, ?_⟩, ?_⟩
      · calc d * d ≤ d * (n / d) := Nat.mul_le_mul_left d hle
          _ = n := Nat.mul_div_cancel' hd_dvd_n
      · rintro ⟨hev, _⟩; exact (Nat.not_even_iff_odd.mpr hd_odd) hev
    · push_neg at hle
      rw [min_eq_right hle.le]
      have hdiv_back : n / (n / d) = d := Nat.div_div_self hd_dvd_n (by omega)
      refine ⟨⟨⟨Nat.div_dvd_of_dvd hd_dvd_n, by omega⟩, ?_⟩, ?_⟩
      · calc (n / d) * (n / d) ≤ (n / d) * d := Nat.mul_le_mul_left _ hle.le
          _ = d * (n / d) := mul_comm _ _
          _ = n := Nat.mul_div_cancel' hd_dvd_n
      · rw [hdiv_back]; rintro ⟨_, hev⟩; exact (Nat.not_even_iff_odd.mpr hd_odd) hev
  · intro d₁ hd₁ d₂ hd₂ heq
    dsimp only at heq
    simp only [Nat.mem_divisors] at hd₁ hd₂
    have hd₁_odd : Odd d₁ := Nat.odd_iff.mpr (odd_mod_of_dvd hm hd₁.1)
    have hd₂_odd : Odd d₂ := Nat.odd_iff.mpr (odd_mod_of_dvd hm hd₂.1)
    have hd₁_dvd : d₁ ∣ n := dvd_mul_of_dvd_right hd₁.1 (2 ^ e)
    have hd₂_dvd : d₂ ∣ n := dvd_mul_of_dvd_right hd₂.1 (2 ^ e)
    have hq₁_even : Even (n / d₁) := by
      have hmul : d₁ * (2 ^ e * (m / d₁)) = n := by
        calc d₁ * (2 ^ e * (m / d₁)) = 2 ^ e * (d₁ * (m / d₁)) := by ring
          _ = 2 ^ e * m := by rw [Nat.mul_div_cancel' hd₁.1]
      rw [Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hd₁.1 hm_pos) hmul.symm]
      exact h2e_even.mul_right _
    have hq₂_even : Even (n / d₂) := by
      have hmul : d₂ * (2 ^ e * (m / d₂)) = n := by
        calc d₂ * (2 ^ e * (m / d₂)) = 2 ^ e * (d₂ * (m / d₂)) := by ring
          _ = 2 ^ e * m := by rw [Nat.mul_div_cancel' hd₂.1]
      rw [Nat.div_eq_of_eq_mul_right (Nat.pos_of_dvd_of_pos hd₂.1 hm_pos) hmul.symm]
      exact h2e_even.mul_right _
    by_cases h1 : d₁ ≤ n / d₁ <;> by_cases h2 : d₂ ≤ n / d₂
    · rwa [min_eq_left h1, min_eq_left h2] at heq
    · rw [min_eq_left h1, min_eq_right (le_of_not_ge h2)] at heq
      rw [← heq] at hq₂_even; exact absurd hq₂_even (Nat.not_even_iff_odd.mpr hd₁_odd)
    · rw [min_eq_right (le_of_not_ge h1), min_eq_left h2] at heq
      rw [heq] at hq₁_even; exact absurd hq₁_even (Nat.not_even_iff_odd.mpr hd₂_odd)
    · rw [min_eq_right (le_of_not_ge h1), min_eq_right (le_of_not_ge h2)] at heq
      rw [← Nat.div_div_self hd₁_dvd (by omega), heq, Nat.div_div_self hd₂_dvd (by omega)]
  · intro a ha
    simp only [divisorPairsLe, Finset.mem_filter, Nat.mem_divisors] at ha
    obtain ⟨⟨⟨ha_dvd, _⟩, ha_sq⟩, hnot_both⟩ := ha
    have ha_pos : 0 < a := Nat.pos_of_dvd_of_pos ha_dvd hn_pos
    have hmul : a * (n / a) = n := Nat.mul_div_cancel' ha_dvd
    have ha_le : a ≤ n / a := by nlinarith
    rcases Nat.even_or_odd a with ha_even | ha_odd
    · have hq_odd : Odd (n / a) := by
        rw [← Nat.not_even_iff_odd]; intro hqe; exact hnot_both ⟨ha_even, hqe⟩
      have hcop : Nat.Coprime (n / a) (2 ^ e) := (Nat.coprime_two_right.mpr hq_odd).pow_right e
      have hq_dvd_m : n / a ∣ m := hcop.dvd_of_dvd_mul_left (Nat.div_dvd_of_dvd ha_dvd)
      refine ⟨n / a, Nat.mem_divisors.mpr ⟨hq_dvd_m, by omega⟩, ?_⟩
      dsimp only
      rw [Nat.div_div_self ha_dvd (by omega), min_eq_right ha_le]
    · have hcop : Nat.Coprime a (2 ^ e) := (Nat.coprime_two_right.mpr ha_odd).pow_right e
      have ha_dvd_m : a ∣ m := hcop.dvd_of_dvd_mul_left ha_dvd
      refine ⟨a, Nat.mem_divisors.mpr ⟨ha_dvd_m, by omega⟩, ?_⟩
      exact min_eq_left ha_le
  · intro d hd
    dsimp only
    exact (phaseIm_mixed_pair he hm (Nat.dvd_of_mem_divisors hd)).symm

/-! ### 5. Obstrução 2-ádica + paridade ponta a ponta e testemunhas diretas -/

/-- Se `Se e m = 0` para `m` ímpar, então `m` não pode ser quadrado perfeito. -/
theorem Se_eq_zero_imp_not_square {e m : ℕ} (hm : m % 2 = 1) (hzero : Se e m = 0) :
    ¬ IsSquare m := by
  have hpm : ∀ d ∈ m.divisors, chi4 d * sgnCut (2 ^ e) m d = 1 ∨ chi4 d * sgnCut (2 ^ e) m d = -1 := by
    intro d hd
    have hd_odd : d % 2 = 1 := odd_mod_of_dvd hm (Nat.dvd_of_mem_divisors hd)
    rcases chi4_odd_values hd_odd with hc | hc <;> unfold sgnCut <;> split_ifs <;> simp [hc]
  have hev : Even m.divisors.card := parity_obstruction_pm_one m.divisors _ hpm hzero
  exact (even_card_divisors_iff_not_isSquare (by omega)).mp hev

/-- **Obstrução 2-ádica + paridade ponta a ponta (`THM-0027`):**
    Se `R(2^e * m) = 0` (`m` ímpar), então necessariamente `e ∈ {1, 5}` e `m` não é quadrado. -/
theorem R_eq_zero_obstruction {e m : ℕ} (hm : m % 2 = 1)
    (hre : R_re (2 ^ e * m) = 0) (him : R_im (2 ^ e * m) = 0) :
    (e = 1 ∨ e = 5) ∧ ¬ IsSquare m := by
  by_cases he0 : e = 0
  · exfalso
    subst he0
    simp only [pow_zero, one_mul] at hre
    rw [R_re_odd hm] at hre
    have hc_pos : 0 < cFun m := by
      unfold cFun
      have h1 : 1 ∈ m.divisors := Nat.one_mem_divisors.mpr (by omega)
      have hcard : 0 < m.divisors.card := Finset.card_pos.mpr ⟨1, h1⟩
      omega
    rcases chi4_odd_values hm with h | h <;> rw [h] at hre <;> omega
  · have he1 : 1 ≤ e := by omega
    rw [R_im_two_pow_mul he1 hm] at him
    have hSe : Se e m = 0 := by
      split_ifs at him <;> omega
    have hnsq : ¬ IsSquare m := Se_eq_zero_imp_not_square hm hSe
    have ht_ge1 : 1 ≤ m.divisors.card := Finset.card_pos.mpr ⟨1, Nat.one_mem_divisors.mpr (by omega)⟩
    have ht_ne1 : m.divisors.card ≠ 1 := by
      intro ht1
      have hev : Even m.divisors.card := (even_card_divisors_iff_not_isSquare (by omega)).mpr hnsq
      rw [ht1] at hev
      exact absurd hev (by decide)
    rw [R_re_two_pow_mul he1 hm] at hre
    exact ⟨two_adic_obstruction_re he1 ht_ge1 hre (fun h => ht_ne1 h.2), hnsq⟩

/-- Testemunhas diretas sobre `R_re` e `R_im`: `R(16) = -i`, colisão `R(12) = R(5) = 1`,
    e primeiros cancelamentos `R(10) = R(96) = 0`. -/
theorem R_witnesses_16_12_5_10_96 :
    (R_re 16 = 0 ∧ R_im 16 = -1) ∧
    (R_re 12 = 1 ∧ R_im 12 = 0 ∧ R_re 5 = 1 ∧ R_im 5 = 0) ∧
    (R_re 10 = 0 ∧ R_im 10 = 0 ∧ R_re 96 = 0 ∧ R_im 96 = 0) := by
  decide

/-! ### 6. Decomposição Global em Banda (Rodada 2A) -/

/-- Partição canônica de `Se e m` em pares `{d, m/d}` (`d² < m`) mais eventual diagonal `d² = m`. -/
private theorem Se_pair_decomp {e m : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) :
    Se e m =
      (∑ d ∈ m.divisors.filter (fun d => d * d < m),
        if 2 ^ e * (d * d) < m then (1 - chi4 m) * chi4 d else (1 + chi4 m) * chi4 d) +
      (if IsSquare m then chi4 m.sqrt else 0) := by
  have hm_pos : 1 ≤ m := by omega
  have hq_even : (2 ^ e) % 2 = 0 := Nat.mod_eq_zero_of_dvd (dvd_pow_self 2 (by omega))
  have hq_pos : 1 ≤ 2 ^ e := Nat.one_le_pow e 2 (by decide)
  -- Particionar `m.divisors` em `L := {d^2 < m}`, `M := {d^2 = m}`, `U := {m < d^2}`
  let f : ℕ → ℤ := fun d => chi4 d * sgnCut (2 ^ e) m d
  let L := m.divisors.filter (fun d => d * d < m)
  let M := m.divisors.filter (fun d => d * d = m)
  let U := m.divisors.filter (fun d => m < d * d)
  have hdisj_LM : Disjoint L M := by
    rw [Finset.disjoint_left]; intro d h1 h2
    simp only [L, M, Finset.mem_filter] at h1 h2; omega
  have hdisj_LM_U : Disjoint (L ∪ M) U := by
    rw [Finset.disjoint_left]; intro d h1 h2
    simp only [L, M, U, Finset.mem_union, Finset.mem_filter] at h1 h2
    rcases h1 with h1 | h1 <;> omega
  have hunion : (L ∪ M) ∪ U = m.divisors := by
    ext d
    simp only [L, M, U, Finset.mem_union, Finset.mem_filter]
    constructor
    · rintro ((⟨h, _⟩ | ⟨h, _⟩) | ⟨h, _⟩) <;> exact h
    · intro h
      rcases lt_trichotomy (d * d) m with hlt | heq | hgt
      · left; left; exact ⟨h, hlt⟩
      · left; right; exact ⟨h, heq⟩
      · right; exact ⟨h, hgt⟩
  -- Bijeção `d ↦ m / d` de `L` para `U`
  have hU : ∑ d ∈ U, f d = ∑ d ∈ L, f (m / d) := by
    symm
    refine Finset.sum_bij (fun d _ => m / d) ?_ ?_ ?_ ?_
    · intro d hd
      simp only [L, U, Finset.mem_filter, Nat.mem_divisors] at hd ⊢
      have hd_pos : 0 < d := Nat.pos_of_dvd_of_pos hd.1.1 hm_pos
      have hmul : d * (m / d) = m := Nat.mul_div_cancel' hd.1.1
      refine ⟨⟨Nat.div_dvd_of_dvd hd.1.1, by omega⟩, ?_⟩
      have hd_lt_q : d < m / d := by nlinarith [hd.2]
      nlinarith
    · intro d₁ hd₁ d₂ hd₂ heq
      dsimp only at heq
      simp only [L, Finset.mem_filter, Nat.mem_divisors] at hd₁ hd₂
      rw [← Nat.div_div_self hd₁.1.1 (by omega), heq, Nat.div_div_self hd₂.1.1 (by omega)]
    · intro u hu
      simp only [U, L, Finset.mem_filter, Nat.mem_divisors] at hu ⊢
      have hu_pos : 0 < u := Nat.pos_of_dvd_of_pos hu.1.1 hm_pos
      have hmul : u * (m / u) = m := Nat.mul_div_cancel' hu.1.1
      have hq_lt_u : m / u < u := by nlinarith [hu.2]
      refine ⟨m / u, ⟨⟨Nat.div_dvd_of_dvd hu.1.1, by omega⟩, by nlinarith⟩,
        Nat.div_div_self hu.1.1 (by omega)⟩
    · intro _ _; rfl
  -- Termo central `M`: se `IsSquare m`, `M = {m.sqrt}` com `sgnCut = 1`; senão `M = ∅`
  have hM : ∑ d ∈ M, f d = if IsSquare m then chi4 m.sqrt else 0 := by
    by_cases hsq : IsSquare m
    · rw [if_pos hsq]
      have hmsq : m.sqrt * m.sqrt = m := by
        rcases hsq with ⟨r, rfl⟩
        rw [Nat.sqrt_eq]
      have hMeq : M = {m.sqrt} := by
        ext d
        simp only [M, Finset.mem_filter, Nat.mem_divisors, Finset.mem_singleton]
        constructor
        · rintro ⟨_, hdd⟩; nlinarith
        · rintro rfl; exact ⟨⟨⟨m.sqrt, hmsq.symm⟩, by omega⟩, hmsq⟩
      rw [hMeq, Finset.sum_singleton]
      have hsgn : sgnCut (2 ^ e) m m.sqrt = 1 := by
        unfold sgnCut
        have h2 : 2 ≤ 2 ^ e := by
          calc 2 = 2 ^ 1 := by norm_num
            _ ≤ 2 ^ e := Nat.pow_le_pow_right (by decide) he
        have hlt : m.sqrt * m.sqrt < 2 ^ e * m := by rw [hmsq]; nlinarith
        simp [hlt]
      simp [f, hsgn]
    · rw [if_neg hsq]
      have hMe : M = ∅ := by
        rw [Finset.filter_eq_empty_iff]
        intro d _ hdd
        exact hsq ⟨d, hdd.symm⟩
      rw [hMe, Finset.sum_empty]
  -- Unir `L + U` usando `band_pair_identity`
  have hSe_eq : Se e m = (∑ d ∈ L, f d) + (∑ d ∈ M, f d) + (∑ d ∈ U, f d) := by
    unfold Se
    rw [← hunion, Finset.sum_union hdisj_LM_U, Finset.sum_union hdisj_LM]
  rw [hSe_eq, hU, hM]
  have hLU : (∑ d ∈ L, f d) + (∑ d ∈ L, f (m / d)) =
      ∑ d ∈ L, if 2 ^ e * (d * d) < m then (1 - chi4 m) * chi4 d else (1 + chi4 m) * chi4 d := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl (fun d hd => ?_)
    simp only [L, Finset.mem_filter, Nat.mem_divisors] at hd
    exact band_pair_identity hq_even hq_pos hm hd.1.1 hd.2
  linarith

/-- **Decomposição em Banda (`χ₄(m) = -1`, Rodada 2A):**
    `S_e(m) = 2 ∑_{d | m, 2^e d² < m} χ₄(d)`. -/
theorem Se_band_chi4_neg {e m : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) (hchi : chi4 m = -1) :
    Se e m = 2 * ∑ d ∈ m.divisors.filter (fun d => 2 ^ e * (d * d) < m), chi4 d := by
  have hnsq : ¬ IsSquare m := by
    rintro ⟨r, rfl⟩
    have hr_odd : r % 2 = 1 := by
      by_contra h
      have h2 : 2 ∣ r := by omega
      have h2m : 2 ∣ r * r := dvd_mul_of_dvd_left h2 r
      omega
    have hc : chi4 (r * r) = 1 := by rw [chi4_mul]; exact chi4_sq_of_odd hr_odd
    omega
  rw [Se_pair_decomp he hm, if_neg hnsq, add_zero, hchi]
  have hsub : m.divisors.filter (fun d => 2 ^ e * (d * d) < m) =
      (m.divisors.filter (fun d => d * d < m)).filter (fun d => 2 ^ e * (d * d) < m) := by
    ext d
    simp only [Finset.mem_filter]
    have hq1 : 1 ≤ 2 ^ e := Nat.one_le_pow e 2 (by decide)
    constructor
    · rintro ⟨hd, hlt⟩
      exact ⟨⟨hd, by nlinarith⟩, hlt⟩
    · rintro ⟨⟨hd, _⟩, hlt⟩
      exact ⟨hd, hlt⟩
  rw [hsub, Finset.mul_sum]
  symm
  rw [Finset.sum_filter]
  refine Finset.sum_congr rfl (fun d _ => ?_)
  split_ifs <;> ring

/-- **Decomposição em Banda (`χ₄(m) = +1`, Rodada 2A):**
    `S_e(m) = 2 ∑_{d | m, d² < m < 2^e d²} χ₄(d) + 1_{m = □} χ₄(√m)`. -/
theorem Se_band_chi4_pos {e m : ℕ} (he : 1 ≤ e) (hm : m % 2 = 1) (hchi : chi4 m = 1) :
    Se e m =
      2 * ∑ d ∈ m.divisors.filter (fun d => d * d < m ∧ m < 2 ^ e * (d * d)), chi4 d +
        if IsSquare m then chi4 m.sqrt else 0 := by
  rw [Se_pair_decomp he hm, hchi]
  congr 1
  have hfilt : m.divisors.filter (fun d => d * d < m ∧ m < 2 ^ e * (d * d)) =
      (m.divisors.filter (fun d => d * d < m)).filter (fun d => ¬ (2 ^ e * (d * d) < m)) := by
    ext d
    simp only [Finset.mem_filter]
    constructor
    · rintro ⟨hd, h1, h2⟩; exact ⟨⟨hd, h1⟩, by omega⟩
    · rintro ⟨⟨hd, h1⟩, h2⟩
      have hd_odd : d % 2 = 1 := odd_mod_of_dvd hm (Nat.dvd_of_mem_divisors hd)
      have hq_even : 2 ∣ 2 ^ e := dvd_pow_self 2 (by omega)
      have hne : 2 ^ e * (d * d) ≠ m := by
        intro heq
        have h2m : 2 ∣ m := by rw [← heq]; exact dvd_mul_of_dvd_left hq_even _
        omega
      exact ⟨hd, h1, by omega⟩
  rw [hfilt, Finset.mul_sum]
  symm
  rw [Finset.sum_filter]
  refine Finset.sum_congr rfl (fun d _ => ?_)
  split_ifs <;> ring

/-! ### 7. Multiplicatividade de `Dfun` e Critério de Fermat (`Dfun u = 0 ↔ ¬ Soma de 2 Quadrados`) -/

/-- Multiplicatividade de `Dfun u = ∑_{d | u} χ₄(d)` em fatores coprimos. -/
theorem Dfun_mul_coprime {a b : ℕ} (hcop : Nat.Coprime a b) :
    Dfun (a * b) = Dfun a * Dfun b := by
  unfold Dfun
  rw [Finset.sum_mul]
  have hprod : ∑ x ∈ a.divisors, (chi4 x * ∑ y ∈ b.divisors, chi4 y) =
      ∑ p ∈ a.divisors ×ˢ b.divisors, chi4 (p.1 * p.2) := by
    rw [Finset.sum_product]
    refine Finset.sum_congr rfl (fun x _ => ?_)
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl (fun y _ => (chi4_mul x y).symm)
  rw [hprod]
  symm
  refine Finset.sum_bij (fun p _ => p.1 * p.2) ?_ ?_ ?_ ?_
  · intro ⟨x, y⟩ hp
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp
    rw [Nat.mem_divisors]
    exact ⟨mul_dvd_mul hp.1.1 hp.2.1, mul_ne_zero hp.1.2 hp.2.2⟩
  · intro ⟨x₁, y₁⟩ hp₁ ⟨x₂, y₂⟩ hp₂ heq
    rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors] at hp₁ hp₂
    dsimp only at heq
    have hx1 : x₁ ∣ x₂ :=
      (Nat.Coprime.coprime_dvd_left hp₁.1.1 (Nat.Coprime.coprime_dvd_right hp₂.2.1 hcop)).dvd_of_dvd_mul_right
        ⟨y₁, by linarith⟩
    have hx2 : x₂ ∣ x₁ :=
      (Nat.Coprime.coprime_dvd_left hp₂.1.1 (Nat.Coprime.coprime_dvd_right hp₁.2.1 hcop)).dvd_of_dvd_mul_right
        ⟨y₂, by linarith⟩
    have hx : x₁ = x₂ := Nat.dvd_antisymm hx1 hx2
    have hxpos : 0 < x₁ := Nat.pos_of_ne_zero (by rintro rfl; simp at hp₁)
    have hy : y₁ = y₂ := Nat.eq_of_mul_eq_mul_left hxpos (by rw [← hx] at heq; exact heq)
    exact Prod.ext hx hy
  · intro d hd
    rw [Nat.mem_divisors] at hd
    rcases Nat.dvd_mul.mp hd.1 with ⟨x, y, hx, hy, rfl⟩
    exact ⟨(x, y), by
      rw [Finset.mem_product, Nat.mem_divisors, Nat.mem_divisors]
      exact ⟨⟨hx, left_ne_zero_of_mul hd.2⟩, ⟨hy, right_ne_zero_of_mul hd.2⟩⟩, rfl⟩
  · intro _ _; rfl

/-- Avaliação exata de `Dfun (p^k)` para primo ímpar `p`. -/
theorem Dfun_prime_pow {p : ℕ} (hp : Nat.Prime p) (hp_odd : p % 2 = 1) (k : ℕ) :
    Dfun (p ^ k) = if p % 4 = 1 then (k + 1 : ℤ) else if Even k then 1 else 0 := by
  unfold Dfun
  rw [Nat.divisors_prime_pow hp, Finset.sum_map]
  simp only [Function.Embedding.coeFn_mk]
  have h4 : p % 4 = 1 ∨ p % 4 = 3 := by omega
  rcases h4 with h1 | h3
  · rw [if_pos h1]
    have hchi : chi4 p = 1 := by unfold chi4; simp [h1]
    have hterm : ∀ j ∈ Finset.range (k + 1), chi4 (p ^ j) = 1 := by
      intro j _; rw [chi4_pow, hchi, one_pow]
    rw [Finset.sum_congr rfl hterm, Finset.sum_const, Finset.card_range, nsmul_eq_mul, mul_one]
    push_cast; ring
  · have hne1 : p % 4 ≠ 1 := by omega
    rw [if_neg hne1]
    have hchi : chi4 p = -1 := by unfold chi4; simp [h3]
    have hterm : ∀ j ∈ Finset.range (k + 1), chi4 (p ^ j) = (-1 : ℤ) ^ j := by
      intro j _; rw [chi4_pow, hchi]
    rw [Finset.sum_congr rfl hterm]
    clear hterm
    induction k with
    | zero => simp
    | succ k ih =>
      rw [Finset.sum_range_succ, ih]
      rcases Nat.even_or_odd k with ⟨r, rfl⟩ | ⟨r, rfl⟩
      · have hev : Even (r + r) := ⟨r, rfl⟩
        have hnev : ¬ Even (r + r + 1) := by intro ⟨x, hx⟩; omega
        have hpow : (-1 : ℤ) ^ (r + r + 1) = -1 := by
          rw [pow_succ, ← two_mul, pow_mul]; norm_num
        simp [hev, hnev, hpow]
      · have hnev : ¬ Even (2 * r + 1) := by intro ⟨x, hx⟩; omega
        have hev : Even (2 * r + 1 + 1) := ⟨r + 1, by ring⟩
        have hpow : (-1 : ℤ) ^ (2 * r + 1 + 1) = 1 := by
          rw [show 2 * r + 1 + 1 = 2 * (r + 1) by ring, pow_mul]; norm_num
        simp [hev, hnev, hpow]

/-- Caracterização de `Dfun u = 0` por expoentes de primos `q ≡ 3 (mod 4)` (para `u` ímpar). -/
private theorem Dfun_eq_zero_iff_exists_prime_mod3_odd_exp :
    ∀ u : ℕ, u % 2 = 1 →
      (Dfun u = 0 ↔ ∃ q : ℕ, Nat.Prime q ∧ q % 4 = 3 ∧ Odd (u.factorization q)) := by
  intro u
  induction u using Nat.strongRecOn with
  | ind u ih =>
    intro hu_odd
    by_cases hu1 : u = 1
    · subst hu1
      constructor
      · intro h0; exfalso; revert h0; decide
      · rintro ⟨q, _, _, hodd⟩; simp at hodd
    · have hu_gt1 : 1 < u := by omega
      set p := u.minFac
      have hp : Nat.Prime p := Nat.minFac_prime (by omega)
      have hp_dvd : p ∣ u := Nat.minFac_dvd u
      have hp_odd : p % 2 = 1 := odd_mod_of_dvd hu_odd hp_dvd
      set k := u.factorization p
      have hk_pos : 0 < k := hp.factorization_pos_of_dvd (by omega) hp_dvd
      have hpk_dvd : p ^ k ∣ u := Nat.ordProj_dvd u p
      set v := u / p ^ k
      have huv : u = p ^ k * v := (Nat.mul_div_cancel' hpk_dvd).symm
      have hv_odd : v % 2 = 1 := odd_mod_of_dvd hu_odd (Nat.div_dvd_of_dvd hpk_dvd)
      have hcop : Nat.Coprime (p ^ k) v := by
        refine Nat.Coprime.pow_left k ?_
        rw [hp.coprime_iff_not_dvd]
        exact Nat.not_dvd_ordCompl hp (by omega)
      have hv_lt : v < u := by
        have hpk_gt1 : 1 < p ^ k := one_lt_pow₀ hp.one_lt (by omega)
        have hv_pos : 0 < v := Nat.pos_of_dvd_of_pos (Nat.div_dvd_of_dvd hpk_dvd) (by omega)
        nlinarith
      have hDmul : Dfun u = Dfun (p ^ k) * Dfun v := by
        rw [huv]; exact Dfun_mul_coprime hcop
      have hDp := Dfun_prime_pow hp hp_odd k
      have hih := ih v hv_lt hv_odd
      have hfac_eq : ∀ q : ℕ, u.factorization q = (p ^ k).factorization q + v.factorization q := by
        intro q
        rw [huv, Nat.factorization_mul (pow_ne_zero k hp.ne_zero) (by omega)]
        rfl
      have hfac_v_p : v.factorization p = 0 :=
        Nat.factorization_eq_zero_of_not_dvd (Nat.not_dvd_ordCompl hp (by omega))
      rw [hDmul, mul_eq_zero, hih]
      constructor
      · rintro (h0 | ⟨q, hq, hq3, hqodd⟩)
        · rw [hDp] at h0
          by_cases hp1 : p % 4 = 1
          · rw [if_pos hp1] at h0; omega
          · have hp3 : p % 4 = 3 := by omega
            rw [if_neg hp1] at h0
            have hk_odd : Odd k := by
              rw [← Nat.not_even_iff_odd]; intro hev; rw [if_pos hev] at h0; omega
            exact ⟨p, hp, hp3, hk_odd⟩
        · refine ⟨q, hq, hq3, ?_⟩
          have hqp : q ≠ p := by rintro rfl; rw [hfac_v_p] at hqodd; exact absurd hqodd (by decide)
          have hfpq : (p ^ k).factorization q = 0 := by
            rw [hp.factorization_pow, Finsupp.single_eq_of_ne hqp.symm]
          rw [hfac_eq q, hfpq, zero_add]
          exact hqodd
      · rintro ⟨q, hq, hq3, hqodd⟩
        by_cases hqp : q = p
        · subst hqp
          left
          rw [hDp]
          have hne1 : p % 4 ≠ 1 := by omega
          have hnev : ¬ Even k := Nat.not_even_iff_odd.mpr hqodd
          simp [hne1, hnev]
        · right
          refine ⟨q, hq, hq3, ?_⟩
          have hfpq : (p ^ k).factorization q = 0 := by
            rw [hp.factorization_pow, Finsupp.single_eq_of_ne (Ne.symm hqp)]
          rw [hfac_eq q, hfpq, zero_add] at hqodd
          exact hqodd

/-- **Critério de Fermat (`THM-0027`, Rodada 2B):**
    Para todo `u` ímpar, `D(u) = 0` se e somente se `u` não é soma de dois quadrados. -/
theorem Dfun_eq_zero_iff_not_sum_two_sq {u : ℕ} (hu : u % 2 = 1) :
    Dfun u = 0 ↔ ¬ ∃ a b : ℕ, a ^ 2 + b ^ 2 = u := by
  have hcomm : (∃ a b : ℕ, a ^ 2 + b ^ 2 = u) ↔ (∃ x y : ℕ, u = x ^ 2 + y ^ 2) := by
    constructor <;> rintro ⟨a, b, h⟩ <;> exact ⟨a, b, h.symm⟩
  rw [Dfun_eq_zero_iff_exists_prime_mod3_odd_exp u hu, hcomm, Nat.eq_sq_add_sq_iff]
  push_neg
  constructor
  · rintro ⟨q, hq, hq3, hqodd⟩
    refine ⟨q, hq, hq3, ?_⟩
    rw [← Nat.factorization_def u hq]
    exact Nat.not_even_iff_odd.mpr hqodd
  · rintro ⟨q, hq, hq3, hqnev⟩
    refine ⟨q, hq, hq3, ?_⟩
    rw [Nat.factorization_def u hq]
    exact Nat.not_even_iff_odd.mp hqnev

end PrimeLab.Geometry
