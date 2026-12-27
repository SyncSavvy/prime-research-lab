import Mathlib.Data.Real.Sqrt
import Mathlib.Tactic
import PrimeLab.Geometry.LayerClocks

/-!
# PrimeLab.Geometry.LayerDeformation

Formalização integral em Lean 4 da teoria de deformação da cadeia móvel
(`THM-0029`, `THM-0030` níveis 0, 1 e 2, e `THM-0035` integral):

1. Lema dos giros locais `D k = (k.sqrt - (k-1).sqrt) + weightSum k (k-1).sqrt`
   e paridade `D k % 2 = k.sqrt - (k-1).sqrt`;
2. Forma uniforme do nível 1 (`D_one_iff_prime_sq`), fórmula exata semiprima
   `D (p * q) = 2 * ((p * q).sqrt - p + 1)` derivada diretamente de `LayerClocks.D`
   e classificação completa do nível 2 (`D_two_iff`, `THM-0030`);
3. Critério completo de distância entre primos ímpares (`THM-0035`):
   - `D (p * q) ≤ q - p`;
   - `D (p * q) = q - p ↔ ((q - p) / 2 - 1) ^ 2 ≤ 2 * p`;
   - `D (p * q) = q - p ↔ Real.sqrt q - Real.sqrt p ≤ Real.sqrt 2`;
   - Classificação completa do nível 4 (`D_four_iff`: `{10, 14} ∪ {p(p+4)}`);
   - Contraexemplos e testemunhas (`D 33 = 6 < 8`, `D 55 = 6`, `D 6 = 2 > 1`).

Biblioteca certificada integralmente sem lacunas nem axiomas customizados.
-/

namespace PrimeLab.Geometry.LayerClocks

/-- Peso de deformação local `w(c) = 2 - 2 cos(π c / 2) ∈ {0, 2, 4, 2}`. -/
def weight (c : ℕ) : ℕ :=
  match c % 4 with
  | 0 => 0
  | 1 => 2
  | 2 => 4
  | _ => 2

/-- Contador de articulações internas `c_a(k) = #{j : 2 ≤ j ≤ a, j ∣ k}`. -/
def innerTurns (k : ℕ) : ℕ → ℕ
  | 0 => 0
  | a + 1 => innerTurns k a + if 1 ≤ a ∧ a + 1 ∣ k then 1 else 0

/-- Soma dos pesos das setas antigas `1..m` na chegada a `k`. -/
def weightSum (k : ℕ) : ℕ → ℕ
  | 0 => 0
  | a + 1 => weightSum k a + weight (innerTurns k (a + 1))

/-! ### 1. Lema dos Giros Locais, Paridade e Monotonicidade (`THM-0030`) -/

/-- Relação exata entre `turns n a` (inclui a base `j = 1`) e `innerTurns (n + 1) a`. -/
theorem turns_eq_innerTurns_add_one (n a : ℕ) (ha : 1 ≤ a) :
    turns n a = innerTurns (n + 1) a + 1 := by
  induction a with
  | zero => omega
  | succ a ih =>
    by_cases h0 : a = 0
    · subst h0; simp [turns, innerTurns]
    · have ha1 : 1 ≤ a := by omega
      simp only [turns, innerTurns, ha1, true_and]
      rw [ih ha1]
      omega

/-- Identidade finita de custo: `|i^{u+r+1} - i^{u+1}|² = w(r)`. -/
theorem edgeCost_eq_weight_fin (u r : Fin 4) :
    edgeCost u ⟨(u.val + r.val + 1) % 4, by omega⟩ = weight r.val := by
  fin_cases u <;> fin_cases r <;> decide

/-- Custo de cada seta antiga `a` (`1 ≤ a ≤ √n`) iguala `weight (innerTurns (n+1) a)`. -/
theorem edgeCost_heading_eq_weight {n a : ℕ} (ha1 : 1 ≤ a) (ha : a ≤ n.sqrt) :
    edgeCost (heading n a) (heading (n + 1) a) = weight (innerTurns (n + 1) a) := by
  have hstep := heading_step ha
  rw [turns_eq_innerTurns_add_one n a ha1] at hstep
  have hfin : heading (n + 1) a =
      ⟨((heading n a).val + (innerTurns (n + 1) a % 4) + 1) % 4, by omega⟩ := by
    apply Fin.ext
    simp only [hstep]
    omega
  rw [hfin]
  have hmod : weight (innerTurns (n + 1) a % 4) = weight (innerTurns (n + 1) a) := by
    unfold weight
    rw [Nat.mod_mod]
  rw [← hmod]
  exact edgeCost_eq_weight_fin (heading n a) ⟨innerTurns (n + 1) a % 4, by omega⟩

/-- A soma de custos `costSum n m` iguala `weightSum (n+1) m` para `m ≤ √n`. -/
theorem costSum_eq_weightSum {n m : ℕ} (hm : m ≤ n.sqrt) :
    costSum n m = weightSum (n + 1) m := by
  induction m with
  | zero => rfl
  | succ m ih =>
    rw [costSum, weightSum, ih (by omega), edgeCost_heading_eq_weight (by omega) hm]

/-- **Lema dos Giros Locais (`THM-0030`):** `D k = b(k) + ∑_{a=1}^{⌊√(k-1)⌋} w(c_a(k))`. -/
theorem D_eq_birth_add_weightSum {k : ℕ} (hk : 1 ≤ k) :
    D k = (k.sqrt - (k - 1).sqrt) + weightSum k (k - 1).sqrt := by
  unfold D
  rw [costSum_eq_weightSum le_rfl, Nat.sub_add_cancel hk]

theorem weight_even (c : ℕ) : 2 ∣ weight c := by
  unfold weight
  have h : c % 4 < 4 := Nat.mod_lt c (by decide)
  interval_cases (c % 4) <;> decide

theorem weightSum_even (k m : ℕ) : 2 ∣ weightSum k m := by
  induction m with
  | zero => exact dvd_zero 2
  | succ m ih => exact dvd_add ih (weight_even _)

theorem sqrt_sub_pred_le_one (k : ℕ) : k.sqrt - (k - 1).sqrt ≤ 1 := by
  by_cases h0 : k = 0
  · subst h0; simp
  · have hlt : k ≤ ((k - 1).sqrt + 1) * ((k - 1).sqrt + 1) := by
      have h := Nat.lt_succ_sqrt (k - 1)
      simp only [Nat.succ_eq_add_one] at h
      omega
    have hsq : k.sqrt ≤ (k - 1).sqrt + 1 := by
      calc k.sqrt ≤ (((k - 1).sqrt + 1) * ((k - 1).sqrt + 1)).sqrt := Nat.sqrt_le_sqrt hlt
        _ = (k - 1).sqrt + 1 := Nat.sqrt_eq _
    omega

theorem birth_pred_iff_isSquare {k : ℕ} (hk : 1 ≤ k) :
    Birth (k - 1) ↔ IsSquare k := by
  rw [birth_iff_square, Nat.sub_add_cancel hk]
  constructor
  · intro h; exact ⟨(k - 1).sqrt + 1, h⟩
  · rintro ⟨r, rfl⟩
    have hr : 1 ≤ r := by
      by_contra h
      have : r = 0 := by omega
      subst this; omega
    have hpred : (r * r - 1).sqrt = r - 1 := by
      symm
      rw [Nat.eq_sqrt]
      constructor
      · cases r with
        | zero => omega
        | succ s =>
          simp only [Nat.add_sub_cancel]
          have h1 : s * s + 1 ≤ (s + 1) * (s + 1) := by nlinarith
          omega
      · rw [Nat.sub_add_cancel hr]
        omega
    rw [hpred, Nat.sub_add_cancel hr]

theorem sqrt_sub_pred_eq_one_iff {k : ℕ} (hk : 1 ≤ k) :
    k.sqrt - (k - 1).sqrt = 1 ↔ IsSquare k := by
  have hle := sqrt_sub_pred_le_one k
  have hmono : (k - 1).sqrt ≤ k.sqrt := Nat.sqrt_le_sqrt (Nat.sub_le k 1)
  have hbirth : Birth (k - 1) ↔ (k - 1).sqrt < k.sqrt := by
    unfold Birth; rw [Nat.sub_add_cancel hk]
  rw [← birth_pred_iff_isSquare hk, hbirth]
  omega

/-- Paridade exata de `D k`: `D k` é ímpar se e somente se `k` é quadrado perfeito. -/
theorem D_odd_iff_isSquare {k : ℕ} (hk : 1 ≤ k) :
    D k % 2 = 1 ↔ IsSquare k := by
  rw [D_eq_birth_add_weightSum hk]
  rcases weightSum_even k (k - 1).sqrt with ⟨t, ht⟩
  rw [ht]
  have hle := sqrt_sub_pred_le_one k
  rw [← sqrt_sub_pred_eq_one_iff hk]
  omega

/-- Fora dos quadrados, `D k = weightSum k k.sqrt`. -/
theorem D_eq_weightSum_of_not_isSquare {k : ℕ} (hk : 1 ≤ k) (hnsq : ¬ IsSquare k) :
    D k = weightSum k k.sqrt := by
  have h0 : k.sqrt - (k - 1).sqrt = 0 := by
    have hle := sqrt_sub_pred_le_one k
    have h1 := (sqrt_sub_pred_eq_one_iff hk).not.mpr hnsq
    omega
  have hmono : (k - 1).sqrt ≤ k.sqrt := Nat.sqrt_le_sqrt (Nat.sub_le k 1)
  have heq : (k - 1).sqrt = k.sqrt := by omega
  rw [D_eq_birth_add_weightSum hk, h0, zero_add, heq]

theorem innerTurns_step_le (k a : ℕ) :
    innerTurns k a ≤ innerTurns k (a + 1) ∧ innerTurns k (a + 1) ≤ innerTurns k a + 1 := by
  simp only [innerTurns]
  split_ifs <;> omega

theorem innerTurns_eq_zero_of_lt_minFac {k a : ℕ} (ha : a < k.minFac) :
    innerTurns k a = 0 := by
  induction a with
  | zero => rfl
  | succ a ih =>
    simp only [innerTurns]
    rw [ih (by omega), zero_add]
    split_ifs with h
    · exfalso
      have hle : k.minFac ≤ a + 1 := Nat.minFac_le_of_dvd (by omega) h.2
      omega
    · rfl

theorem weightSum_eq_zero_of_lt_minFac {k a : ℕ} (ha : a < k.minFac) :
    weightSum k a = 0 := by
  induction a with
  | zero => rfl
  | succ a ih =>
    rw [weightSum, ih (by omega), innerTurns_eq_zero_of_lt_minFac ha]
    rfl

theorem innerTurns_minFac {k : ℕ} (hk : 2 ≤ k) :
    innerTurns k k.minFac = 1 := by
  have hp : Nat.Prime k.minFac := Nat.minFac_prime (by omega)
  have hge2 : 2 ≤ k.minFac := hp.two_le
  have hsub : k.minFac - 1 + 1 = k.minFac := by omega
  rw [← hsub, innerTurns, innerTurns_eq_zero_of_lt_minFac (by omega)]
  have hdvd : k.minFac - 1 + 1 ∣ k := by rw [hsub]; exact Nat.minFac_dvd k
  have h1 : 1 ≤ k.minFac - 1 := by omega
  simp [h1, hdvd]

theorem weightSum_mono (k : ℕ) {a b : ℕ} (hab : a ≤ b) :
    weightSum k a ≤ weightSum k b := by
  induction b with
  | zero =>
    have : a = 0 := by omega
    subst this; exact le_rfl
  | succ b ih =>
    by_cases h : a = b + 1
    · subst h; exact le_rfl
    · exact (ih (by omega)).trans (Nat.le_add_right _ _)

theorem weight_ge_two_of_range {c : ℕ} (h1 : 1 ≤ c) (h3 : c ≤ 3) : 2 ≤ weight c := by
  unfold weight
  interval_cases c <;> decide

/-! ### 2. Nível 1 uniforme, Fórmula Semiprima e Nível 2 (`THM-0030`) -/

/-- Forma uniforme de chegada do Nível 1 (`THM-0030`): `D k = 1 ↔ ∃ p, Prime p ∧ k = p * p`. -/
theorem D_one_iff_prime_sq {k : ℕ} (hk : 2 ≤ k) :
    D k = 1 ↔ ∃ p, Nat.Prime p ∧ k = p * p := by
  have hk1 : k - 1 + 1 = k := by omega
  rw [← hk1, D_one_iff (by omega), birth_iff_square]
  constructor
  · rintro ⟨heq, hp⟩
    exact ⟨(k - 1).sqrt + 1, hp, heq⟩
  · rintro ⟨p, hp, heq⟩
    have hpred : (k - 1).sqrt + 1 = p := by
      have hsq : IsSquare (k - 1 + 1) := ⟨p, heq⟩
      have hbirth := (birth_pred_iff_isSquare (by omega : 1 ≤ k - 1 + 1)).mpr hsq
      simp only [Nat.add_sub_cancel] at hbirth
      have heq2 := (birth_iff_square (k - 1)).mp hbirth
      have hmul : ((k - 1).sqrt + 1) * ((k - 1).sqrt + 1) = p * p := heq2.symm.trans heq
      nlinarith
    rw [hpred]
    exact ⟨heq, hp⟩

/-- **Fórmula Semiprima (`THM-0030` / `THM-0035`):**
    Para primos distintos `p < q` (inclusive `p = 2`), vale diretamente da definição geométrica `D`:
    `D (p * q) = 2 * ((p * q).sqrt - p + 1)`. -/
theorem D_mul_primes {p q : ℕ} (hp : Nat.Prime p) (hq : Nat.Prime q) (hlt : p < q) :
    D (p * q) = 2 * ((p * q).sqrt - p + 1) := by
  have hnsq : ¬ IsSquare (p * q) := by
    rintro ⟨s, hs⟩
    have hps : p ∣ s := (hp.dvd_mul.mp (by rw [← hs]; exact dvd_mul_right p q)).elim id id
    rcases hps with ⟨t, rfl⟩
    have hqeq : q = p * (t * t) := by
      have hpos : 0 < p := hp.pos
      have : p * q = p * (p * (t * t)) := by linarith
      exact Nat.eq_of_mul_eq_mul_left hpos this
    have hpq : p ∣ q := ⟨t * t, hqeq⟩
    rcases hq.eq_one_or_self_of_dvd p hpq with h1 | h2
    · exact hp.ne_one h1
    · omega
  have hpos : 1 ≤ p * q := Nat.mul_pos hp.pos hq.pos
  rw [D_eq_weightSum_of_not_isSquare hpos hnsq]
  set m := (p * q).sqrt
  have hp_le_m : p ≤ m := Nat.le_sqrt.mpr (by nlinarith)
  have hm_lt_q : m < q := Nat.sqrt_lt.mpr (by nlinarith)
  have hdiv_only : ∀ j, 2 ≤ j → j ≤ m → (j ∣ p * q ↔ j = p) := by
    intro j hj2 hjm
    constructor
    · intro hdvd
      rcases Nat.dvd_mul.mp hdvd with ⟨u, v, hu, hv, hj_eq⟩
      rcases hp.eq_one_or_self_of_dvd u hu with hu1 | hup <;>
        rcases hq.eq_one_or_self_of_dvd v hv with hv1 | hvq
      · rw [hu1, hv1] at hj_eq; omega
      · rw [hu1, hvq] at hj_eq; omega
      · rw [hup, hv1] at hj_eq; omega
      · rw [hup, hvq] at hj_eq
        have h1 : p * q ≤ m := by omega
        have h2 : m * m ≤ p * q := Nat.sqrt_le (p * q)
        nlinarith [hp.two_le, hq.two_le]
    · rintro rfl; exact dvd_mul_right j q
  have hmain : ∀ a, a ≤ m →
      (a < p → innerTurns (p * q) a = 0 ∧ weightSum (p * q) a = 0) ∧
      (p ≤ a → innerTurns (p * q) a = 1 ∧ weightSum (p * q) a = 2 * (a - p + 1)) := by
    intro a ha
    induction a with
    | zero =>
      refine ⟨fun _ => ⟨rfl, rfl⟩, fun h => by have := hp.two_le; omega⟩
    | succ a ih =>
      have ⟨ih_lt, ih_ge⟩ := ih (by omega)
      constructor
      · intro hlt_p
        have hlt_a : a < p := by omega
        have ⟨hi, hw⟩ := ih_lt hlt_a
        by_cases h1 : a = 0
        · subst h1
          simp [innerTurns, weightSum, weight]
        · have hnd : ¬ (a + 1 ∣ p * q) := by
            intro hd
            have := (hdiv_only (a + 1) (by omega) ha).mp hd
            omega
          have hi' : innerTurns (p * q) (a + 1) = 0 := by
            simp [innerTurns, hi, hnd]
          have hw' : weightSum (p * q) (a + 1) = 0 := by
            rw [weightSum, hw, hi']; rfl
          exact ⟨hi', hw'⟩
      · intro hge_p
        by_cases heq : a + 1 = p
        · have hlt_a : a < p := by omega
          have ⟨hi, hw⟩ := ih_lt hlt_a
          have ha1 : 1 ≤ a := by have := hp.two_le; omega
          have hd : a + 1 ∣ p * q := by rw [heq]; exact dvd_mul_right p q
          have hi' : innerTurns (p * q) (a + 1) = 1 := by
            simp [innerTurns, hi, ha1, hd]
          have hw' : weightSum (p * q) (a + 1) = 2 * (a + 1 - p + 1) := by
            rw [weightSum, hw, hi', heq]
            simp [weight]
          exact ⟨hi', hw'⟩
        · have hge_a : p ≤ a := by omega
          have ⟨hi, hw⟩ := ih_ge hge_a
          have hnd : ¬ (a + 1 ∣ p * q) := by
            intro hd
            have := (hdiv_only (a + 1) (by have := hp.two_le; omega) ha).mp hd
            omega
          have hi' : innerTurns (p * q) (a + 1) = 1 := by
            simp [innerTurns, hi, hnd]
          have hw' : weightSum (p * q) (a + 1) = 2 * (a + 1 - p + 1) := by
            rw [weightSum, hw, hi']
            have hwt : weight 1 = 2 := rfl
            rw [hwt]
            omega
          exact ⟨hi', hw'⟩
  exact ((hmain m le_rfl).2 hp_le_m).2

/-- **Classificação completa do Nível 2 (`THM-0030`):**
    Para todo `k ≥ 2`, `D k = 2` se e somente se `k = 6`, `k = 8` ou `k = p(p+2)` com `p, p+2` primos. -/
theorem D_two_iff {k : ℕ} (hk : 2 ≤ k) :
    D k = 2 ↔ k = 6 ∨ k = 8 ∨ ∃ p, Nat.Prime p ∧ Nat.Prime (p + 2) ∧ k = p * (p + 2) := by
  constructor
  · intro hD
    have hnsq : ¬ IsSquare k := by
      intro hsq
      have hodd := (D_odd_iff_isSquare (by omega)).mpr hsq
      omega
    have hnp : ¬ Nat.Prime k := by
      intro hp
      have h0 := (D_zero_iff_prime hk).mpr hp
      omega
    rw [D_eq_weightSum_of_not_isSquare (by omega) hnsq] at hD
    set p := k.minFac
    set m := k.sqrt
    have hp : Nat.Prime p := Nat.minFac_prime (by omega)
    have hpdvd : p ∣ k := Nat.minFac_dvd k
    have hp_sq_le : p * p ≤ k := by simpa [sq] using Nat.minFac_sq_le_self (by omega) hnp
    have hp_le_m : p ≤ m := Nat.le_sqrt.mpr hp_sq_le
    -- Mostrar que m = p (senão p + 1 ≤ m daria weightSum ≥ 4)
    have hm_eq_p : m = p := by
      by_contra hne
      have hle : p + 1 ≤ m := by omega
      have hp1_turns : 1 ≤ innerTurns k (p + 1) ∧ innerTurns k (p + 1) ≤ 2 := by
        have hstep := innerTurns_step_le k p
        rw [innerTurns_minFac hk] at hstep
        exact hstep
      have hwp : weightSum k p = 2 := by
        have hsub : p - 1 + 1 = p := by have := hp.two_le; omega
        rw [← hsub, weightSum, weightSum_eq_zero_of_lt_minFac (by omega), zero_add, hsub,
          innerTurns_minFac hk]
        rfl
      have hwp1 : 4 ≤ weightSum k (p + 1) := by
        rw [weightSum, hwp]
        have := weight_ge_two_of_range hp1_turns.1 (by omega)
        omega
      have hmono := weightSum_mono k hle
      omega
    rcases hpdvd with ⟨q, hkq⟩
    have hlow : p * p < p * q := by
      have hne_sq : p * p ≠ k := fun h => hnsq ⟨p, h.symm⟩
      omega
    have hhigh : p * q < (p + 1) * (p + 1) := by
      have h := Nat.lt_succ_sqrt k
      simp only [Nat.succ_eq_add_one] at h
      change k < (m + 1) * (m + 1) at h
      rw [hm_eq_p, hkq] at h
      exact h
    have hq_range : q = p + 1 ∨ q = p + 2 := by
      have h1 : p < q := by nlinarith
      have h2 : q ≤ p + 2 := by nlinarith [hp.two_le]
      omega
    by_cases hp2 : p = 2
    · rcases hq_range with rfl | rfl
      · left; rw [hkq, hp2]
      · right; left; rw [hkq, hp2]
    · have hp3 : 3 ≤ p := by have := hp.two_le; omega
      have hp_odd : p % 2 = 1 := by
        have := hp.eq_two_or_odd
        omega
      rcases hq_range with rfl | rfl
      · exfalso
        have h2dvd : 2 ∣ p + 1 := by omega
        have h2k : 2 ∣ k := by rw [hkq]; exact dvd_mul_of_dvd_right h2dvd p
        have hle2 : p ≤ 2 := Nat.minFac_le_of_dvd (by decide) h2k
        omega
      · right; right
        refine ⟨p, hp, ?_, hkq⟩
        by_contra hcomp
        set r := (p + 2).minFac
        have hr : Nat.Prime r := Nat.minFac_prime (by omega)
        have hrdvd : r ∣ p + 2 := Nat.minFac_dvd (p + 2)
        have hrsq : r * r ≤ p + 2 := by simpa [sq] using Nat.minFac_sq_le_self (by omega) hcomp
        have hr_lt_p : r < p := by nlinarith
        have hrk : r ∣ k := by rw [hkq]; exact dvd_mul_of_dvd_right hrdvd p
        have hle_r : p ≤ r := Nat.minFac_le_of_dvd hr.two_le hrk
        omega
  · rintro (rfl | rfl | ⟨p, hp, hp2, rfl⟩)
    · have h := D_mul_primes Nat.prime_two Nat.prime_three (by omega)
      have hsq : (2 * 3).sqrt = 2 := by symm; rw [Nat.eq_sqrt]; omega
      rw [hsq] at h; exact h
    · rw [D_eq_birth_add_weightSum (by omega)]
      have h8 : (8 : ℕ).sqrt = 2 := by symm; rw [Nat.eq_sqrt]; omega
      have h7 : (7 : ℕ).sqrt = 2 := by symm; rw [Nat.eq_sqrt]; omega
      rw [show (8 - 1 : ℕ) = 7 by rfl, h8, h7]
      decide
    · rw [D_mul_primes hp hp2 (by omega)]
      have hsq : (p * (p + 2)).sqrt = p := by
        symm
        rw [Nat.eq_sqrt]
        constructor <;> nlinarith [hp.two_le]
      rw [hsq]
      omega

/-! ### 3. Critério de Distância entre Primos Ímpares e Nível 4 (`THM-0035` INTEGRAL) -/

/-- Desigualdade fundamental (`THM-0035`): para primos ímpares `p < q`, `D(pq) ≤ q - p`. -/
theorem D_mul_odd_primes_le {p q : ℕ}
    (hp : Nat.Prime p) (hq : Nat.Prime q) (hp_odd : p % 2 = 1) (hlt : p < q) :
    D (p * q) ≤ q - p := by
  have hq_odd : q % 2 = 1 := by
    have := hq.eq_two_or_odd; have := hp.two_le; omega
  rw [D_mul_primes hp hq hlt]
  set h := (q - p) / 2
  have hq_eq : q = p + 2 * h := by omega
  have hh1 : 1 ≤ h := by omega
  have hlt_sq : p * q < (p + h) * (p + h) := by
    rw [hq_eq]; nlinarith
  have hsqrt_lt : (p * q).sqrt < p + h := Nat.sqrt_lt.mpr hlt_sq
  have hp_le : p ≤ (p * q).sqrt := Nat.le_sqrt.mpr (by nlinarith)
  omega

/-- Equivalência aritmética exata (`THM-0035`):
    `D(pq) = q - p ↔ ((q - p)/2 - 1)² ≤ 2p`. -/
theorem D_mul_odd_primes_eq_sub_iff {p q : ℕ}
    (hp : Nat.Prime p) (hq : Nat.Prime q) (hp_odd : p % 2 = 1) (hlt : p < q) :
    D (p * q) = q - p ↔ ((q - p) / 2 - 1) ^ 2 ≤ 2 * p := by
  have hq_odd : q % 2 = 1 := by
    have := hq.eq_two_or_odd; have := hp.two_le; omega
  rw [D_mul_primes hp hq hlt]
  set h := (q - p) / 2
  have hq_eq : q = p + 2 * h := by omega
  have hh1 : 1 ≤ h := by omega
  have hp_le : p ≤ (p * q).sqrt := Nat.le_sqrt.mpr (by nlinarith)
  have hsqrt_lt : (p * q).sqrt < p + h := Nat.sqrt_lt.mpr (by rw [hq_eq]; nlinarith)
  have heq_iff : 2 * ((p * q).sqrt - p + 1) = q - p ↔ p + h - 1 ≤ (p * q).sqrt := by
    omega
  rw [heq_iff, Nat.le_sqrt]
  -- (p + h - 1)^2 ≤ p * (p + 2*h) ↔ (h - 1)^2 ≤ 2 * p
  rw [hq_eq]
  have halg : (p + h - 1) * (p + h - 1) ≤ p * (p + 2 * h) ↔ (h - 1) ^ 2 ≤ 2 * p := by
    zify [hh1, show 1 ≤ p + h by omega]
    constructor <;> intro H <;> nlinarith
  exact halg

/-- Equivalência real com raízes quadradas (`THM-0035`):
    `((q - p)/2 - 1)² ≤ 2p ↔ √q - √p ≤ √2` para ímpares `3 ≤ p < q`. -/
theorem odd_primes_gap_cond_iff_sqrt {p q : ℕ}
    (hp_odd : p % 2 = 1) (hq_odd : q % 2 = 1) (hp3 : 3 ≤ p) (hlt : p < q) :
    ((q - p) / 2 - 1) ^ 2 ≤ 2 * p ↔ Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ) ≤ Real.sqrt 2 := by
  set h := (q - p) / 2
  have hq_eq : q = p + 2 * h := by omega
  have hh1 : 1 ≤ h := by omega
  have hp_nonneg : (0 : ℝ) ≤ (p : ℝ) := Nat.cast_nonneg p
  have hq_nonneg : (0 : ℝ) ≤ (q : ℝ) := Nat.cast_nonneg q
  have hdiff_nonneg : (0 : ℝ) ≤ Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ) := by
    have : Real.sqrt (p : ℝ) ≤ Real.sqrt (q : ℝ) := Real.sqrt_le_sqrt (by exact_mod_cast hlt.le)
    linarith
  have hstep1 : Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ) ≤ Real.sqrt 2 ↔
      (Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ)) ^ 2 ≤ 2 := by
    constructor
    · intro hle
      have hsq : (Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ)) ^ 2 ≤ (Real.sqrt 2) ^ 2 :=
        sq_le_sq' (by linarith [Real.sqrt_nonneg 2]) hle
      rwa [Real.sq_sqrt (by norm_num : (0 : ℝ) ≤ 2)] at hsq
    · intro hsq
      exact Real.le_sqrt_of_sq_le hsq
  have hstep2 : (Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ)) ^ 2 ≤ 2 ↔
      ((p + h - 1 : ℕ) : ℝ) ≤ Real.sqrt ((p * q : ℕ) : ℝ) := by
    have hexp : (Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ)) ^ 2 =
        (q : ℝ) + (p : ℝ) - 2 * Real.sqrt ((p * q : ℕ) : ℝ) := by
      have hmul : Real.sqrt ((p * q : ℕ) : ℝ) = Real.sqrt (p : ℝ) * Real.sqrt (q : ℝ) := by
        rw [Nat.cast_mul, Real.sqrt_mul hp_nonneg]
      rw [hmul]
      have hsp := Real.sq_sqrt hp_nonneg
      have hsq := Real.sq_sqrt hq_nonneg
      nlinarith
    have hA : ((p + h - 1 : ℕ) : ℝ) = (p : ℝ) + (h : ℝ) - 1 := by
      have : 1 ≤ p + h := by omega
      rw [Nat.cast_sub this, Nat.cast_add, Nat.cast_one]
    have hqR : (q : ℝ) = (p : ℝ) + 2 * (h : ℝ) := by exact_mod_cast hq_eq
    rw [hexp, hA, hqR]
    constructor <;> intro H <;> linarith
  have hstep3 : ((p + h - 1 : ℕ) : ℝ) ≤ Real.sqrt ((p * q : ℕ) : ℝ) ↔
      (p + h - 1) * (p + h - 1) ≤ p * q := by
    constructor
    · intro hle
      have hnn1 : (0 : ℝ) ≤ ((p + h - 1 : ℕ) : ℝ) := Nat.cast_nonneg _
      have hnn2 : (0 : ℝ) ≤ Real.sqrt ((p * q : ℕ) : ℝ) := Real.sqrt_nonneg _
      have hsq := sq_le_sq' (by linarith) hle
      rw [Real.sq_sqrt (Nat.cast_nonneg (p * q)), sq] at hsq
      exact_mod_cast hsq
    · intro hle
      apply Real.le_sqrt_of_sq_le
      rw [sq]
      exact_mod_cast hle
  have hstep4 : (p + h - 1) * (p + h - 1) ≤ p * q ↔ (h - 1) ^ 2 ≤ 2 * p := by
    rw [hq_eq]
    zify [hh1, show 1 ≤ p + h by omega]
    constructor <;> intro H <;> nlinarith
  exact (hstep4.symm.trans (hstep3.symm.trans (hstep2.symm.trans hstep1.symm)))

/-- **Teorema Integrado `THM-0035` (forma com raízes reais):**
    Para primos ímpares `p < q`, `D(pq) = q - p ↔ √q - √p ≤ √2`. -/
theorem D_mul_odd_primes_eq_sub_iff_sqrt {p q : ℕ}
    (hp : Nat.Prime p) (hq : Nat.Prime q) (hp_odd : p % 2 = 1) (hlt : p < q) :
    D (p * q) = q - p ↔ Real.sqrt (q : ℝ) - Real.sqrt (p : ℝ) ≤ Real.sqrt 2 := by
  have hp3 : 3 ≤ p := by have := hp.two_le; omega
  have hq_odd : q % 2 = 1 := by have := hq.eq_two_or_odd; omega
  exact (D_mul_odd_primes_eq_sub_iff hp hq hp_odd hlt).trans
    (odd_primes_gap_cond_iff_sqrt hp_odd hq_odd hp3 hlt)

/-- **Classificação completa do Nível 4 (`THM-0035`):**
    Para todo `k ≥ 2`, `D k = 4` se e somente se `k = 10`, `k = 14` ou `k = p(p+4)` com `p, p+4` primos. -/
theorem D_four_iff {k : ℕ} (hk : 2 ≤ k) :
    D k = 4 ↔ k = 10 ∨ k = 14 ∨ ∃ p, Nat.Prime p ∧ Nat.Prime (p + 4) ∧ k = p * (p + 4) := by
  constructor
  · intro hD
    have hnsq : ¬ IsSquare k := by
      intro hsq
      have hodd := (D_odd_iff_isSquare (by omega)).mpr hsq
      omega
    have hnp : ¬ Nat.Prime k := by
      intro hp
      have h0 := (D_zero_iff_prime hk).mpr hp
      omega
    rw [D_eq_weightSum_of_not_isSquare (by omega) hnsq] at hD
    set p := k.minFac
    set m := k.sqrt
    have hp : Nat.Prime p := Nat.minFac_prime (by omega)
    have hpdvd : p ∣ k := Nat.minFac_dvd k
    have hp_sq_le : p * p ≤ k := by simpa [sq] using Nat.minFac_sq_le_self (by omega) hnp
    have hp_le_m : p ≤ m := Nat.le_sqrt.mpr hp_sq_le
    have hwp : weightSum k p = 2 := by
      have hsub : p - 1 + 1 = p := by have := hp.two_le; omega
      rw [← hsub, weightSum, weightSum_eq_zero_of_lt_minFac (by omega), zero_add, hsub,
        innerTurns_minFac hk]
      rfl
    -- m ≠ p pois weightSum k p = 2 ≠ 4
    have hm_ne_p : m ≠ p := by
      intro heq; rw [heq] at hD; omega
    -- m ≤ p + 1 pois p + 2 ≤ m daria weightSum ≥ 6
    have hm_eq_p1 : m = p + 1 := by
      by_contra hne
      have hle : p + 1 + 1 ≤ m := by omega
      have hs1 := innerTurns_step_le k p
      rw [innerTurns_minFac hk] at hs1
      have hs2 := innerTurns_step_le k (p + 1)
      have hw1 : 2 ≤ weight (innerTurns k (p + 1)) := weight_ge_two_of_range hs1.1 (by omega)
      have hw2 : 2 ≤ weight (innerTurns k (p + 1 + 1)) := weight_ge_two_of_range (by omega) (by omega)
      have hwp2 : 6 ≤ weightSum k (p + 1 + 1) := by
        rw [weightSum, weightSum, hwp]
        omega
      have hmono := weightSum_mono k hle
      omega
    -- p + 1 não divide k (senão innerTurns k (p+1) = 2 ⇒ weight = 4 ⇒ weightSum = 6)
    have hndvd_p1 : ¬ (p + 1 ∣ k) := by
      intro hd
      have hi1 : innerTurns k (p + 1) = 2 := by
        have hp1 : 1 ≤ p := by have := hp.two_le; omega
        simp [innerTurns, hp1, hd, innerTurns_minFac hk]
      have hwp1 : weightSum k (p + 1) = 6 := by
        rw [weightSum, hwp, hi1]; rfl
      rw [hm_eq_p1] at hD
      omega
    rcases hpdvd with ⟨q, hkq⟩
    have hlow : (p + 1) * (p + 1) < p * q := by
      have h1 : (p + 1) * (p + 1) ≤ k := by
        have h := Nat.sqrt_le k
        change m * m ≤ k at h
        rw [hm_eq_p1] at h; exact h
      have hne_sq : (p + 1) * (p + 1) ≠ k := fun h => hnsq ⟨p + 1, h.symm⟩
      omega
    have hhigh : p * q < (p + 2) * (p + 2) := by
      have h := Nat.lt_succ_sqrt k
      simp only [Nat.succ_eq_add_one] at h
      change k < (m + 1) * (m + 1) at h
      rw [hm_eq_p1, hkq] at h
      exact h
    by_cases hp2 : p = 2
    · -- 9 < 2q < 16 ⇒ q ∈ {5, 6, 7}; ¬ 3 ∣ 2q descarta q = 6
      rw [hp2] at hlow hhigh hndvd_p1
      have hq_cases : q = 5 ∨ q = 6 ∨ q = 7 := by omega
      rcases hq_cases with rfl | rfl | rfl
      · left; rw [hkq, hp2]
      · exfalso; apply hndvd_p1; rw [hkq, hp2]; decide
      · right; left; rw [hkq, hp2]
    · have hp3 : 3 ≤ p := by have := hp.two_le; omega
      have hp_odd : p % 2 = 1 := by have := hp.eq_two_or_odd; omega
      have hq_odd : q % 2 = 1 := by
        by_contra hev
        have h2q : 2 ∣ q := by omega
        have h2k : 2 ∣ k := by rw [hkq]; exact dvd_mul_of_dvd_right h2q p
        have hle2 : p ≤ 2 := Nat.minFac_le_of_dvd (by decide) h2k
        omega
      have hq_eq : q = p + 4 := by
        by_cases h3 : p = 3
        · rw [h3] at hlow hhigh ⊢; omega
        · have hp5 : 5 ≤ p := by omega
          have hlo : p + 3 ≤ q := by nlinarith
          have hhi : q ≤ p + 4 := by nlinarith
          omega
      subst hq_eq
      right; right
      refine ⟨p, hp, ?_, hkq⟩
      by_contra hcomp
      set r := (p + 4).minFac
      have hr : Nat.Prime r := Nat.minFac_prime (by omega)
      have hrdvd : r ∣ p + 4 := Nat.minFac_dvd (p + 4)
      have hrsq : r * r ≤ p + 4 := by simpa [sq] using Nat.minFac_sq_le_self (by omega) hcomp
      have hr_lt_p : r < p := by nlinarith
      have hrk : r ∣ k := by rw [hkq]; exact dvd_mul_of_dvd_right hrdvd p
      have hle_r : p ≤ r := Nat.minFac_le_of_dvd hr.two_le hrk
      omega
  · rintro (rfl | rfl | ⟨p, hp, hp4, rfl⟩)
    · have h := D_mul_primes Nat.prime_two (by decide : Nat.Prime 5) (by omega)
      have hsq : (2 * 5).sqrt = 3 := by symm; rw [Nat.eq_sqrt]; omega
      rw [hsq] at h; exact h
    · have h := D_mul_primes Nat.prime_two (by decide : Nat.Prime 7) (by omega)
      have hsq : (2 * 7).sqrt = 3 := by symm; rw [Nat.eq_sqrt]; omega
      rw [hsq] at h; exact h
    · have hp3 : 3 ≤ p := by
        by_contra h
        have : p = 2 := by have := hp.two_le; omega
        subst this
        exact absurd hp4 (by decide)
      rw [D_mul_primes hp hp4 (by omega)]
      have hsq : (p * (p + 4)).sqrt = p + 1 := by
        symm
        rw [Nat.eq_sqrt]
        constructor <;> nlinarith
      rw [hsq]
      omega

/-- Testemunhas exatas de `THM-0035`: contraexemplo `pq = 33` (`D 33 = 6 < 8`),
    igualdade `D 55 = 6`, e caso excepcional par `p = 2` (`D 6 = 2 > 3 - 2`). -/
theorem D_semiprime_witnesses :
    D (3 * 11) = 6 ∧ D (3 * 11) < 11 - 3 ∧
    D (5 * 11) = 6 ∧ D (5 * 11) = 11 - 5 ∧
    D (2 * 3) = 2 ∧ 3 - 2 < D (2 * 3) := by
  have h33 : D (3 * 11) = 6 := by
    have h := D_mul_primes Nat.prime_three (by decide : Nat.Prime 11) (by omega)
    have hsq : (3 * 11).sqrt = 5 := by symm; rw [Nat.eq_sqrt]; omega
    rw [hsq] at h; exact h
  have h55 : D (5 * 11) = 6 := by
    have h := D_mul_primes (by decide : Nat.Prime 5) (by decide : Nat.Prime 11) (by omega)
    have hsq : (5 * 11).sqrt = 7 := by symm; rw [Nat.eq_sqrt]; omega
    rw [hsq] at h; exact h
  have h6 : D (2 * 3) = 2 := by
    have h := D_mul_primes Nat.prime_two Nat.prime_three (by omega)
    have hsq : (2 * 3).sqrt = 2 := by symm; rw [Nat.eq_sqrt]; omega
    rw [hsq] at h; exact h
  omega

/-- THM-0035, fronteira par. O custo é par e a diferença entre os primos é ímpar. -/
theorem D_mul_two_prime_ne_gap {q : ℕ} (hq : Nat.Prime q) (hlt : 2 < q) :
    D (2 * q) ≠ q - 2 := by
  rw [D_mul_primes Nat.prime_two hq hlt]
  have hodd : q % 2 = 1 := by
    have := hq.eq_two_or_odd
    omega
  omega

end PrimeLab.Geometry.LayerClocks
