import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Data.Finset.Powerset
import Mathlib.Data.Nat.Choose.Basic
import Mathlib.Tactic
import PrimeLab.Geometry.SieveEnergyCRT

/-!
# PrimeLab.Geometry.PrimeSemiprimeContrast

Formalização em Lean 4 das identidades finitas da investigação de contraste espectral
entre primos e semiprimos (`INV-0010` / `REV-0014` / `SES-0028`, Issue #42 comentário #7738362107):

1. Massa nula e norma diagonal do campo de contraste `F(n) = P(n)/a - B(n)/b`;
2. Identidade algébrica exata com a paridade de Liouville `λ(n) ∈ {-1, +1}` em `A = P ⊔ B`;
3. Identidade simplificada `σ² = (1/a + 1/b)/ρ = 1/(a b)`;
4. Expansão de energia `J(H) = H(1/a + 1/b) + 2 ∑_{d=1}^{H-1} (H - d) C(d)` para extensão por zero;
5. Esperança combinatória exata sobre todas as `C(M, nP)` rotulações (`Finset.powersetCard`):
   - contagem exata de inclusão individual e por pares em `S.powersetCard nP`,
   - identidade de janela `E₀[(∑_{n ∈ W ∩ S} F̃(n))²] = (σ²/(M - 1)) c (M - c)`;
6. Cancelamento exato da diagonal em `Δ(H) = J(H) - E₀[J(H)]`, com `Δ(1) = 0`;
7. Variância intrínseca de estrato `v_s = (P_s B_s / M_s²)(1/a + 1/b)²`, decomposição ortogonal
   `E_S = J_het + J_fluct` e redução exata de `E_S` a `E₀` quando `K = 1`.

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators Classical

/-! ### 1. Campo de contraste `F`, massa nula, norma diagonal e identidade de Liouville -/

/-- Campo de contraste `F(n) = 1/a` se `n ∈ P`, `-1/b` se `n ∈ B`, `0` fora de `P ∪ B`. -/
noncomputable def contrastField {ι : Type*} (P B : Finset ι) (a b : ℝ) (n : ι) : ℝ :=
  if n ∈ P then 1 / a else if n ∈ B then -(1 / b) else 0

/-- Paridade de Liouville restrita ao regime cúbico `A = P ⊔ B`: `-1` em `P`, `+1` em `B`, `0` fora. -/
noncomputable def cubicLiouville {ι : Type*} (P B : Finset ι) (n : ι) : ℝ :=
  if n ∈ P then -1 else if n ∈ B then 1 else 0

/-- Identidade algébrica exata da variância por sobrevivente: `σ² = (1/a + 1/b)/(a + b) = 1/(a b)`. -/
theorem contrast_sigma_sq_eq {a b : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hab : a + b ≠ 0) :
    (1 / a + 1 / b) / (a + b) = 1 / (a * b) := by
  field_simp [ha, hb, hab]
  ring

/-- Massa total nula do campo de contraste: `∑_{n ∈ P ∪ B} F(n) = 0` quando `a = |P|/X` e `b = |B|/X`. -/
theorem contrast_sum_eq_zero {ι : Type*} (P B : Finset ι) (hdisj : Disjoint P B)
    {X : ℝ} (hX : X ≠ 0) (hP : (P.card : ℝ) ≠ 0) (hB : (B.card : ℝ) ≠ 0) :
    let a : ℝ := (P.card : ℝ) / X
    let b : ℝ := (B.card : ℝ) / X
    ∑ n ∈ P ∪ B, contrastField P B a b n = 0 := by
  intro a b
  have _ := hX
  rw [Finset.sum_union hdisj]
  have hsumP : ∑ n ∈ P, contrastField P B a b n = (P.card : ℝ) * (1 / a) := by
    have hpt : ∀ n ∈ P, contrastField P B a b n = 1 / a := by
      intro n hn
      simp [contrastField, hn]
    rw [Finset.sum_congr rfl hpt, Finset.sum_const, nsmul_eq_mul]
  have hsumB : ∑ n ∈ B, contrastField P B a b n = (B.card : ℝ) * (-(1 / b)) := by
    have hpt : ∀ n ∈ B, contrastField P B a b n = -(1 / b) := by
      intro n hn
      have hnP : n ∉ P := Finset.disjoint_right.mp hdisj hn
      simp [contrastField, hn, hnP]
    rw [Finset.sum_congr rfl hpt, Finset.sum_const, nsmul_eq_mul]
  rw [hsumP, hsumB]
  dsimp only [a, b]
  field_simp [hX, hP, hB]
  ring

/-- Norma quadrática diagonal exata: `(1/X) ∑_{n ∈ P ∪ B} F(n)² = 1/a + 1/b`. -/
theorem contrast_sq_sum_eq {ι : Type*} (P B : Finset ι) (hdisj : Disjoint P B)
    {X : ℝ} (hX : X ≠ 0) (hP : (P.card : ℝ) ≠ 0) (hB : (B.card : ℝ) ≠ 0) :
    let a : ℝ := (P.card : ℝ) / X
    let b : ℝ := (B.card : ℝ) / X
    (∑ n ∈ P ∪ B, (contrastField P B a b n) ^ 2) / X = 1 / a + 1 / b := by
  intro a b
  rw [Finset.sum_union hdisj]
  have hsumP : ∑ n ∈ P, (contrastField P B a b n) ^ 2 = (P.card : ℝ) * (1 / a) ^ 2 := by
    have hpt : ∀ n ∈ P, (contrastField P B a b n) ^ 2 = (1 / a) ^ 2 := by
      intro n hn
      simp [contrastField, hn]
    rw [Finset.sum_congr rfl hpt, Finset.sum_const, nsmul_eq_mul]
  have hsumB : ∑ n ∈ B, (contrastField P B a b n) ^ 2 = (B.card : ℝ) * (-(1 / b)) ^ 2 := by
    have hpt : ∀ n ∈ B, (contrastField P B a b n) ^ 2 = (-(1 / b)) ^ 2 := by
      intro n hn
      have hnP : n ∉ P := Finset.disjoint_right.mp hdisj hn
      simp [contrastField, hn, hnP]
    rw [Finset.sum_congr rfl hpt, Finset.sum_const, nsmul_eq_mul]
  rw [hsumP, hsumB]
  dsimp only [a, b]
  field_simp [hX, hP, hB]
  ring

/-- Identidade exata entre o campo de contraste `F` e a função de Liouville `λ` no regime cúbico:
    `F(n) = - A(n) (λ(n) - m) / (2 ρ w (1 - w))` onde `ρ = a + b`, `w = a/ρ`, `m = 1 - 2w`. -/
theorem contrast_eq_liouville {ι : Type*} (P B : Finset ι)
    {a b : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hab : a + b ≠ 0) (n : ι) :
    let ρ : ℝ := a + b
    let w : ℝ := a / ρ
    let m : ℝ := 1 - 2 * w
    let Aind : ℝ := if n ∈ P ∪ B then 1 else 0
    contrastField P B a b n = -(Aind * (cubicLiouville P B n - m)) / (2 * ρ * w * (1 - w)) := by
  intro ρ w m Aind
  unfold contrastField cubicLiouville
  by_cases hnP : n ∈ P
  · have hnA : n ∈ P ∪ B := Finset.mem_union_left B hnP
    simp only [hnP, ↓reduceIte, Aind, hnA, one_mul]
    dsimp only [m, w, ρ]
    field_simp [ha, hb, hab]
    ring
  · by_cases hnB : n ∈ B
    · have hnA : n ∈ P ∪ B := Finset.mem_union_right P hnB
      simp only [hnP, hnB, ↓reduceIte, Aind, hnA, one_mul]
      dsimp only [m, w, ρ]
      field_simp [ha, hb, hab]
      ring
    · have hnA : n ∉ P ∪ B := by
        simp only [Finset.mem_union, not_or]
        exact ⟨hnP, hnB⟩
      simp [Aind, hnP, hnB, hnA]

/-! ### 2. Expansão da energia de contraste `J(H)` em autocovariâncias `C(d)` (Etapa 1) -/

/-- Extensão por zero de um sinal `F : ℕ → ℝ` suportado em `[0, X)`. -/
def zeroExtVal (X : ℕ) (F : ℕ → ℝ) (i : ℤ) : ℝ :=
  if 0 ≤ i ∧ i < (X : ℤ) then F i.toNat else 0

/-- Identidade exata da Etapa 1 para qualquer sinal `F : ℕ → ℝ` com extensão por zero fora de `[0, X)`:
    `∑_{u=0}^{X+H-1} (∑_{j=0}^{H-1} F_ext(u - H + 1 + j))²
      = H ∑_{n=0}^{X-1} F(n)² + 2 ∑_{d=1}^{H-1} (H - d) ∑_{n=0}^{X-1-d} F(n) F(n + d)`. -/
theorem zero_ext_window_energy_eq_autocorr (X H : ℕ) (F : ℕ → ℝ) :
    ∑ u ∈ Finset.range (X + H),
      (∑ j ∈ Finset.range H, zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ))) ^ 2 =
    (H : ℝ) * (∑ n ∈ Finset.range X, (F n) ^ 2) +
      2 * ∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) *
        ∑ n ∈ Finset.range (X - d), F n * F (n + d) := by
  have hinner :
      ∀ u ∈ Finset.range (X + H),
        (∑ j ∈ Finset.range H, zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ))) ^ 2 =
          (∑ j ∈ Finset.range H, (zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ))) ^ 2) +
          2 * ∑ d ∈ Finset.Ico 1 H, ∑ j ∈ Finset.range (H - d),
            zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)) *
              zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ)) := by
    intro u _
    exact sieve_energy_corr_expansion H (fun j => zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)))
  rw [Finset.sum_congr rfl hinner, Finset.sum_add_distrib, ← Finset.mul_sum]
  congr 1
  · -- Termo diagonal
    rw [Finset.sum_comm]
    have hdiag_j :
        ∀ j ∈ Finset.range H,
          ∑ u ∈ Finset.range (X + H),
            (zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ))) ^ 2 =
          ∑ n ∈ Finset.range X, (F n) ^ 2 := by
      intro j hj
      have hjH : j < H := Finset.mem_range.mp hj
      let k := H - 1 - j
      have hsub : Finset.Ico k (X + k) ⊆ Finset.range (X + H) := by
        intro u hu
        rcases Finset.mem_Ico.mp hu with ⟨_, hu2⟩
        exact Finset.mem_range.mpr (by omega)
      have hzero :
          ∀ u ∈ Finset.range (X + H), u ∉ Finset.Ico k (X + k) →
            (zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ))) ^ 2 = 0 := by
        intro u _ hu_not
        rw [Finset.mem_Ico] at hu_not
        unfold zeroExtVal
        have hcond : ¬ (0 ≤ (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) ∧
            (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) < (X : ℤ)) := by
          omega
        simp [hcond]
      rw [← Finset.sum_subset hsub hzero]
      refine Finset.sum_nbij' (fun u => u - k) (fun n => n + k) ?_ ?_ ?_ ?_ ?_
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, hu2⟩
        exact Finset.mem_range.mpr (by omega)
      · intro n hn
        dsimp only
        have hnX : n < X := Finset.mem_range.mp hn
        exact Finset.mem_Ico.mpr ⟨by omega, by omega⟩
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, _⟩
        omega
      · intro n _
        dsimp only
        omega
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, hu2⟩
        unfold zeroExtVal
        have hcond : 0 ≤ (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) ∧
            (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) < (X : ℤ) := by
          omega
        have hnat : ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)).toNat = u - k := by omega
        simp [hcond, hnat]
    rw [Finset.sum_congr rfl hdiag_j, Finset.sum_const, Finset.card_range, nsmul_eq_mul]
  · -- Termo fora da diagonal
    congr 1
    rw [Finset.sum_comm]
    refine Finset.sum_congr rfl fun d hd => ?_
    rcases Finset.mem_Ico.mp hd with ⟨hd1, hdH⟩
    rw [Finset.sum_comm]
    have hpair_j :
        ∀ j ∈ Finset.range (H - d),
          ∑ u ∈ Finset.range (X + H),
            zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)) *
              zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ)) =
          ∑ n ∈ Finset.range (X - d), F n * F (n + d) := by
      intro j hj
      have hjHd : j < H - d := Finset.mem_range.mp hj
      let k := H - 1 - j
      have hsub : Finset.Ico k (X - d + k) ⊆ Finset.range (X + H) := by
        intro u hu
        rcases Finset.mem_Ico.mp hu with ⟨_, hu2⟩
        exact Finset.mem_range.mpr (by omega)
      have hzero :
          ∀ u ∈ Finset.range (X + H), u ∉ Finset.Ico k (X - d + k) →
            zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)) *
              zeroExtVal X F ((u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ)) = 0 := by
        intro u _ hu_not
        rw [Finset.mem_Ico] at hu_not
        unfold zeroExtVal
        by_cases hc1 : 0 ≤ (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) ∧
            (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) < (X : ℤ)
        · have hc2 : ¬ (0 ≤ (u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ) ∧
              (u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ) < (X : ℤ)) := by
            omega
          simp only [hc1, hc2, ↓reduceIte, mul_zero]
        · simp only [hc1, ↓reduceIte, zero_mul]
      rw [← Finset.sum_subset hsub hzero]
      refine Finset.sum_nbij' (fun u => u - k) (fun n => n + k) ?_ ?_ ?_ ?_ ?_
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, hu2⟩
        exact Finset.mem_range.mpr (by omega)
      · intro n hn
        dsimp only
        have hnXd : n < X - d := Finset.mem_range.mp hn
        exact Finset.mem_Ico.mpr ⟨by omega, by omega⟩
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, _⟩
        omega
      · intro n _
        dsimp only
        omega
      · intro u hu
        dsimp only
        rcases Finset.mem_Ico.mp hu with ⟨hu1, hu2⟩
        unfold zeroExtVal
        have hc1 : 0 ≤ (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) ∧
            (u : ℤ) - (H : ℤ) + 1 + (j : ℤ) < (X : ℤ) := by
          omega
        have hc2 : 0 ≤ (u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ) ∧
            (u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ) < (X : ℤ) := by
          omega
        have hn1 : ((u : ℤ) - (H : ℤ) + 1 + (j : ℤ)).toNat = u - k := by omega
        have hn2 : ((u : ℤ) - (H : ℤ) + 1 + ((j + d : ℕ) : ℤ)).toNat = u - k + d := by omega
        simp only [hc1, hc2, and_self, ↓reduceIte, hn1, hn2]
    rw [Finset.sum_congr rfl hpair_j, Finset.sum_const, Finset.card_range, nsmul_eq_mul]

/-! ### 3. Modelo nulo global (amostragem sem reposição sobre `Finset.powersetCard`, Etapa 2) -/

/-- Número exato de subconjuntos de tamanho `k` de `S` que contêm um elemento fixado `x ∈ S`:
    `#{T ∈ S.powersetCard k | x ∈ T} = C(|S| - 1, k - 1)` (para `k ≥ 1`). -/
theorem card_powersetCard_mem {ι : Type*} (S : Finset ι) {x : ι} (hx : x ∈ S) {k : ℕ} (hk : 1 ≤ k) :
    ((S.powersetCard k).filter (fun T => x ∈ T)).card = (S.card - 1).choose (k - 1) := by
  have hbij :
      ((S.powersetCard k).filter (fun T => x ∈ T)).card =
        ((S.erase x).powersetCard (k - 1)).card := by
    refine Finset.card_nbij' (fun T => T.erase x) (fun U => insert x U) ?_ ?_ ?_ ?_
    · intro T hT
      rcases Finset.mem_filter.mp hT with ⟨hTp, hxT⟩
      rcases Finset.mem_powersetCard.mp hTp with ⟨hTS, hTcard⟩
      refine Finset.mem_powersetCard.mpr ⟨Finset.erase_subset_erase x hTS, ?_⟩
      rw [Finset.card_erase_of_mem hxT, hTcard]
    · intro U hU
      rcases Finset.mem_powersetCard.mp hU with ⟨hUS, hUcard⟩
      have hxU : x ∉ U := fun h => (Finset.mem_erase.mp (hUS h)).1 rfl
      refine Finset.mem_filter.mpr ⟨Finset.mem_powersetCard.mpr ⟨?_, ?_⟩, Finset.mem_insert_self x U⟩
      · intro y hy
        rcases Finset.mem_insert.mp hy with rfl | hyU
        · exact hx
        · exact Finset.erase_subset x S (hUS hyU)
      · rw [Finset.card_insert_of_not_mem hxU, hUcard]
        omega
    · intro T hT
      exact Finset.insert_erase (Finset.mem_filter.mp hT).2
    · intro U hU
      have hUS := (Finset.mem_powersetCard.mp hU).1
      have hxU : x ∉ U := fun h => (Finset.mem_erase.mp (hUS h)).1 rfl
      exact Finset.erase_insert hxU
  rw [hbij, Finset.card_powersetCard, Finset.card_erase_of_mem hx]

/-- Número exato de subconjuntos de tamanho `k` de `S` que contêm dois elementos distintos `x ≠ y ∈ S`:
    `#{T ∈ S.powersetCard k | x ∈ T ∧ y ∈ T} = C(|S| - 2, k - 2)` (para `k ≥ 2`). -/
theorem card_powersetCard_pair_mem {ι : Type*} (S : Finset ι) {x y : ι}
    (hx : x ∈ S) (hy : y ∈ S) (hxy : x ≠ y) {k : ℕ} (hk : 2 ≤ k) :
    ((S.powersetCard k).filter (fun T => x ∈ T ∧ y ∈ T)).card = (S.card - 2).choose (k - 2) := by
  have hy' : y ∈ S.erase x := Finset.mem_erase.mpr ⟨hxy.symm, hy⟩
  have hbij :
      ((S.powersetCard k).filter (fun T => x ∈ T ∧ y ∈ T)).card =
        (((S.erase x).erase y).powersetCard (k - 2)).card := by
    refine Finset.card_nbij'
      (fun T => (T.erase x).erase y)
      (fun U => insert x (insert y U)) ?_ ?_ ?_ ?_
    · intro T hT
      rcases Finset.mem_filter.mp hT with ⟨hTp, hxT, hyT⟩
      rcases Finset.mem_powersetCard.mp hTp with ⟨hTS, hTcard⟩
      refine Finset.mem_powersetCard.mpr ⟨Finset.erase_subset_erase y (Finset.erase_subset_erase x hTS), ?_⟩
      have hyTx : y ∈ T.erase x := Finset.mem_erase.mpr ⟨hxy.symm, hyT⟩
      rw [Finset.card_erase_of_mem hyTx, Finset.card_erase_of_mem hxT, hTcard]
      omega
    · intro U hU
      rcases Finset.mem_powersetCard.mp hU with ⟨hUS, hUcard⟩
      have hyU : y ∉ U := fun h => (Finset.mem_erase.mp (hUS h)).1 rfl
      have hxU : x ∉ U := fun h => (Finset.mem_erase.mp (Finset.erase_subset y (S.erase x) (hUS h))).1 rfl
      have hx_ins : x ∉ insert y U := by
        simp [Finset.mem_insert, hxy, hxU]
      refine Finset.mem_filter.mpr ⟨Finset.mem_powersetCard.mpr ⟨?_, ?_⟩,
        Finset.mem_insert_self x _, Finset.mem_insert_of_mem (Finset.mem_insert_self y _)⟩
      · intro z hz
        rcases Finset.mem_insert.mp hz with rfl | hz'
        · exact hx
        · rcases Finset.mem_insert.mp hz' with rfl | hzU
          · exact hy
          · exact Finset.erase_subset x S (Finset.erase_subset y (S.erase x) (hUS hzU))
      · rw [Finset.card_insert_of_not_mem hx_ins, Finset.card_insert_of_not_mem hyU, hUcard]
        omega
    · intro T hT
      dsimp only
      rcases Finset.mem_filter.mp hT with ⟨_, hxT, hyT⟩
      have hyTx : y ∈ T.erase x := Finset.mem_erase.mpr ⟨hxy.symm, hyT⟩
      rw [Finset.insert_erase hyTx, Finset.insert_erase hxT]
    · intro U hU
      dsimp only
      have hUS := (Finset.mem_powersetCard.mp hU).1
      have hyU : y ∉ U := fun h => (Finset.mem_erase.mp (hUS h)).1 rfl
      have hxU : x ∉ U := fun h => (Finset.mem_erase.mp (Finset.erase_subset y (S.erase x) (hUS h))).1 rfl
      have hx_ins : x ∉ insert y U := by
        simp [Finset.mem_insert, hxy, hxU]
      rw [Finset.erase_insert hx_ins, Finset.erase_insert hyU]
  rw [hbij, Finset.card_powersetCard, Finset.card_erase_of_mem hy', Finset.card_erase_of_mem hx]
  have hsub : S.card - 1 - 1 = S.card - 2 := by omega
  rw [hsub]

/-- Identidade algébrica da covariância de uma janela de contagem `c` sob amostragem sem reposição:
    `c σ² + c (c - 1) (-σ² / (M - 1)) = (σ² / (M - 1)) c (M - c)`. -/
theorem hypergeom_window_expectation_algebra {σ2 M c : ℝ} (hM : M - 1 ≠ 0) :
    c * σ2 + c * (c - 1) * (-(σ2 / (M - 1))) = (σ2 / (M - 1)) * (c * (M - c)) := by
  field_simp [hM]
  ring

/-- Identidade combinatória exata sobre TODAS as `C(M, nP)` rotulações `T ∈ S.powersetCard nP`
    (Etapa 2, amostragem uniforme sem reposição): para qualquer janela `W ⊆ S` de cardinalidade `c = |W|`,
    e valores `vP = 1/a` em `T` e `vB = -1/b` em `S \ T` (com `M = |S| ≥ 2`, `1 ≤ nP < M`),
    a média exata de `(∑_{n ∈ W} F̃_T(n))²` sobre `S.powersetCard nP` é
    `((nP * (M - nP)) / (M * (M - 1))) * (vP - vB)² * c * (M - c) / M`
    quando `nP * vP + (M - nP) * vB = 0`, ou em forma geral `c * μ²` + variância hipergeométrica!
    Aqui formalizamos diretamente a identidade completa para qualquer par `(vP, vB)` de valores
    em `T` e `S \ T` (cobrindo simultaneamente o modelo global `μ = 0` e cada estrato `μ_s ≠ 0`!): -/
theorem powersetCard_window_sq_avg {ι : Type*} (S W : Finset ι) (hWS : W ⊆ S)
    {nP : ℕ} (hnP1 : 1 ≤ nP) (hnPM : nP < S.card) (vP vB : ℝ) :
    let M : ℕ := S.card
    let c : ℝ := (W.card : ℝ)
    let μ : ℝ := ((nP : ℝ) * vP + ((M - nP : ℕ) : ℝ) * vB) / (M : ℝ)
    let v : ℝ := ((nP : ℝ) * ((M - nP : ℕ) : ℝ) / ((M : ℝ) ^ 2)) * (vP - vB) ^ 2
    let Ω := S.powersetCard nP
    (∑ T ∈ Ω, (∑ n ∈ W, if n ∈ T then vP else vB) ^ 2) / (Ω.card : ℝ) =
      (c * μ) ^ 2 + (v / ((M : ℝ) - 1)) * (c * ((M : ℝ) - c)) := by
  intro M c μ v Ω
  have hM2 : 2 ≤ M := by omega
  have hMpos : (0 : ℝ) < (M : ℝ) := by exact_mod_cast (by omega : 0 < M)
  have hMne : (M : ℝ) ≠ 0 := ne_of_gt hMpos
  have hM1ne : (M : ℝ) - 1 ≠ 0 := by
    have : (1 : ℝ) < (M : ℝ) := by exact_mod_cast (by omega : 1 < M)
    linarith
  have hΩpos : 0 < Ω.card := by
    dsimp only [Ω]
    rw [Finset.card_powersetCard]
    exact Nat.choose_pos (by omega : nP ≤ M)
  have hΩne : (Ω.card : ℝ) ≠ 0 := Nat.cast_ne_zero.mpr (ne_of_gt hΩpos)
  -- Reescrevemos `if n ∈ T then vP else vB = vB + (vP - vB) * 1_{n ∈ T}`!
  have hsum_T : ∀ T : Finset ι,
      (∑ n ∈ W, if n ∈ T then vP else vB) =
        c * vB + (vP - vB) * (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) := by
    intro T
    have hpt : ∀ n ∈ W, (if n ∈ T then vP else vB) = vB + (vP - vB) * (if n ∈ T then (1 : ℝ) else 0) := by
      intro n _
      split_ifs <;> ring
    rw [Finset.sum_congr rfl hpt, Finset.sum_add_distrib, Finset.sum_const, nsmul_eq_mul,
        ← Finset.mul_sum]
  -- Momento 1: média de `K_T = ∑_{n ∈ W} 1_{n ∈ T}` sobre `Ω` é `c * nP / M`
  have h1 : (∑ T ∈ Ω, ∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) / (Ω.card : ℝ) =
      c * (nP : ℝ) / (M : ℝ) := by
    rw [Finset.sum_comm]
    have hterm : ∀ n ∈ W,
        ∑ T ∈ Ω, (if n ∈ T then (1 : ℝ) else 0) = ((M - 1).choose (nP - 1) : ℝ) := by
      intro n hn
      rw [Finset.sum_boole]
      exact_mod_cast card_powersetCard_mem S (hWS hn) hnP1
    rw [Finset.sum_congr rfl hterm, Finset.sum_const, nsmul_eq_mul]
    have hchoose : M * (M - 1).choose (nP - 1) = nP * M.choose nP := by
      have := Nat.succ_mul_choose_eq (M - 1) (nP - 1)
      have hM_eq : (M - 1).succ = M := by omega
      have hnP_eq : (nP - 1).succ = nP := by omega
      rw [hM_eq, hnP_eq] at this
      linarith
    have hΩcard : Ω.card = M.choose nP := Finset.card_powersetCard nP S
    have hchooseR : (M : ℝ) * ((M - 1).choose (nP - 1) : ℝ) = (nP : ℝ) * (Ω.card : ℝ) := by
      rw [hΩcard]
      exact_mod_cast hchoose
    field_simp [hΩne, hMne]
    nlinarith [hchooseR]
  -- Momento 2: média de `K_T²` sobre `Ω` é `c * nP / M + c*(c-1) * nP*(nP-1) / (M*(M-1))`
  have h2 : (∑ T ∈ Ω, (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) ^ 2) / (Ω.card : ℝ) =
      c * (nP : ℝ) / (M : ℝ) +
        c * (c - 1) * ((nP : ℝ) * ((nP : ℝ) - 1)) / ((M : ℝ) * ((M : ℝ) - 1)) := by
    have hsq_exp : ∀ T : Finset ι,
        (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) ^ 2 =
          (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) +
          ∑ n ∈ W, ∑ m ∈ W.erase n, if n ∈ T ∧ m ∈ T then (1 : ℝ) else 0 := by
      intro T
      rw [sq, Finset.sum_mul]
      have hrow : ∀ n ∈ W,
          (if n ∈ T then (1 : ℝ) else 0) * (∑ m ∈ W, if m ∈ T then (1 : ℝ) else 0) =
            (if n ∈ T then (1 : ℝ) else 0) +
              ∑ m ∈ W.erase n, if n ∈ T ∧ m ∈ T then (1 : ℝ) else 0 := by
        intro n hn
        rw [← Finset.add_sum_erase W (fun m => if m ∈ T then (1 : ℝ) else 0) hn, mul_add,
            Finset.mul_sum]
        congr 1
        · split_ifs <;> ring
        · refine Finset.sum_congr rfl fun m _ => ?_
          split_ifs <;> simp_all
      rw [Finset.sum_congr rfl hrow, Finset.sum_add_distrib]
    rw [Finset.sum_congr rfl (fun T _ => hsq_exp T), Finset.sum_add_distrib, add_div, h1]
    congr 1
    -- Termo de pares distintos `n ∈ W`, `m ∈ W.erase n`
    rw [Finset.sum_comm]
    have hpair_sum :
        ∑ n ∈ W, ∑ T ∈ Ω, ∑ m ∈ W.erase n, (if n ∈ T ∧ m ∈ T then (1 : ℝ) else 0) =
          c * (c - 1) * (if 2 ≤ nP then ((M - 2).choose (nP - 2) : ℝ) else 0) := by
      have hinner : ∀ n ∈ W,
          ∑ T ∈ Ω, ∑ m ∈ W.erase n, (if n ∈ T ∧ m ∈ T then (1 : ℝ) else 0) =
            (c - 1) * (if 2 ≤ nP then ((M - 2).choose (nP - 2) : ℝ) else 0) := by
        intro n hn
        rw [Finset.sum_comm]
        have hm_term : ∀ m ∈ W.erase n,
            ∑ T ∈ Ω, (if n ∈ T ∧ m ∈ T then (1 : ℝ) else 0) =
              if 2 ≤ nP then ((M - 2).choose (nP - 2) : ℝ) else 0 := by
          intro m hm
          have hne : n ≠ m := (Finset.mem_erase.mp hm).1.symm
          have hmW : m ∈ W := Finset.erase_subset n W hm
          by_cases hnP2 : 2 ≤ nP
          · simp only [hnP2, ↓reduceIte]
            rw [Finset.sum_boole]
            exact_mod_cast card_powersetCard_pair_mem S (hWS hn) (hWS hmW) hne hnP2
          · simp only [hnP2, ↓reduceIte]
            have hnP_eq1 : nP = 1 := by omega
            refine Finset.sum_eq_zero fun T hT => ?_
            have hTcard : T.card = 1 := by
              rw [← hnP_eq1]
              exact (Finset.mem_powersetCard.mp hT).2
            split_ifs with hboth
            · exfalso
              have hsub2 : ({n, m} : Finset ι) ⊆ T := by
                intro z hz
                rcases Finset.mem_insert.mp hz with rfl | hz'
                · exact hboth.1
                · rw [Finset.mem_singleton.mp hz']; exact hboth.2
              have hcard2 := Finset.card_le_card hsub2
              rw [Finset.card_pair hne, hTcard] at hcard2
              omega
            · rfl
        rw [Finset.sum_congr rfl hm_term, Finset.sum_const, nsmul_eq_mul,
            Finset.card_erase_of_mem hn]
        have hW1 : 1 ≤ W.card := Finset.one_le_card.mpr ⟨n, hn⟩
        rw [Nat.cast_sub hW1, Nat.cast_one]
      rw [Finset.sum_congr rfl hinner, Finset.sum_const, nsmul_eq_mul]
      dsimp only [c]
      ring
    rw [hpair_sum]
    by_cases hnP2 : 2 ≤ nP
    · simp only [hnP2, ↓reduceIte]
      have hΩcard : Ω.card = M.choose nP := Finset.card_powersetCard nP S
      have hc1 : M * (M - 1).choose (nP - 1) = nP * M.choose nP := by
        have := Nat.succ_mul_choose_eq (M - 1) (nP - 1)
        have h1' : (M - 1).succ = M := by omega
        have h2' : (nP - 1).succ = nP := by omega
        rw [h1', h2'] at this
        linarith
      have hc2 : (M - 1) * (M - 2).choose (nP - 2) = (nP - 1) * (M - 1).choose (nP - 1) := by
        have := Nat.succ_mul_choose_eq (M - 2) (nP - 2)
        have h1' : (M - 2).succ = M - 1 := by omega
        have h2' : (nP - 2).succ = nP - 1 := by omega
        rw [h1', h2'] at this
        linarith
      have hcomb : M * (M - 1) * (M - 2).choose (nP - 2) = nP * (nP - 1) * M.choose nP := by
        calc
          M * (M - 1) * (M - 2).choose (nP - 2)
              = M * ((M - 1) * (M - 2).choose (nP - 2)) := by ring
          _ = M * ((nP - 1) * (M - 1).choose (nP - 1)) := by rw [hc2]
          _ = (nP - 1) * (M * (M - 1).choose (nP - 1)) := by ring
          _ = (nP - 1) * (nP * M.choose nP) := by rw [hc1]
          _ = nP * (nP - 1) * M.choose nP := by ring
      have hcombR : (M : ℝ) * ((M : ℝ) - 1) * ((M - 2).choose (nP - 2) : ℝ) =
          (nP : ℝ) * ((nP : ℝ) - 1) * (Ω.card : ℝ) := by
        rw [hΩcard]
        have hM1cast : ((M - 1 : ℕ) : ℝ) = (M : ℝ) - 1 := by
          rw [Nat.cast_sub (by omega : 1 ≤ M), Nat.cast_one]
        have hnP1cast : ((nP - 1 : ℕ) : ℝ) = (nP : ℝ) - 1 := by
          rw [Nat.cast_sub hnP1, Nat.cast_one]
        rw [← hM1cast, ← hnP1cast]
        exact_mod_cast hcomb
      field_simp [hΩne, hMne, hM1ne]
      linear_combination c * (c - 1) * hcombR
    · simp only [hnP2, ↓reduceIte, mul_zero, zero_div]
      have hnP_eq1 : nP = 1 := by omega
      simp [hnP_eq1]
  -- Combinamos h1 e h2 para concluir a identidade exata!
  have hexp_all :
      (∑ T ∈ Ω, (∑ n ∈ W, if n ∈ T then vP else vB) ^ 2) / (Ω.card : ℝ) =
        (c * vB) ^ 2 +
        2 * (c * vB) * (vP - vB) *
          ((∑ T ∈ Ω, ∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) / (Ω.card : ℝ)) +
        (vP - vB) ^ 2 *
          ((∑ T ∈ Ω, (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) ^ 2) / (Ω.card : ℝ)) := by
    have hpt : ∀ T ∈ Ω,
        (∑ n ∈ W, if n ∈ T then vP else vB) ^ 2 =
          (c * vB) ^ 2 +
          2 * (c * vB) * (vP - vB) * (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) +
          (vP - vB) ^ 2 * (∑ n ∈ W, if n ∈ T then (1 : ℝ) else 0) ^ 2 := by
      intro T _
      rw [hsum_T T]
      ring
    rw [Finset.sum_congr rfl hpt, Finset.sum_add_distrib, Finset.sum_add_distrib,
        Finset.sum_const, nsmul_eq_mul, ← Finset.mul_sum, ← Finset.mul_sum]
    field_simp [hΩne]
    ring
  rw [hexp_all, h1, h2]
  have hcast : ((M - nP : ℕ) : ℝ) = (M : ℝ) - (nP : ℝ) := by
    rw [Nat.cast_sub (by omega : nP ≤ M)]
  dsimp only [μ, v]
  rw [hcast]
  field_simp [hMne, hM1ne]
  ring

/-! ### 4. Cancelamento da diagonal em `Δ(H)` e redução exata do modelo estratificado -/

/-- Cancelamento exato da diagonal em `Δ(H) = J(H) - E₀[J(H)]`:
    para todo `H ≥ 1`, o termo diagonal `H(1/a + 1/b)` cancela-se identicamente,
    em particular `Δ(1) = 0`. -/
theorem contrast_defect_diagonal_cancel (H : ℕ) (diag σ2 M : ℝ)
    (C KAA : ℕ → ℝ) :
    (H : ℝ) * diag + 2 * (∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * C d) -
      ((H : ℝ) * diag - 2 * (σ2 / (M - 1)) * (∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * KAA d)) =
      2 * ∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * (C d + (σ2 / (M - 1)) * KAA d) := by
  have hmul :
      (σ2 / (M - 1)) * (∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * KAA d) =
        ∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * ((σ2 / (M - 1)) * KAA d) := by
    rw [Finset.mul_sum]
    refine Finset.sum_congr rfl fun d _ => ?_
    ring
  have hadd :
      (∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * C d) +
        (∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * ((σ2 / (M - 1)) * KAA d)) =
      ∑ d ∈ Finset.Ico 1 H, ((H - d : ℕ) : ℝ) * (C d + (σ2 / (M - 1)) * KAA d) := by
    rw [← Finset.sum_add_distrib]
    refine Finset.sum_congr rfl fun d _ => ?_
    ring
  linarith

/-- Caso de fronteira `H = 1`: o defeito espectral anula-se identicamente (`Δ(1) = 0`). -/
theorem contrast_defect_at_one (diag σ2 M : ℝ) (C KAA : ℕ → ℝ) :
    ((1 : ℕ) : ℝ) * diag + 2 * (∑ d ∈ Finset.Ico 1 1, ((1 - d : ℕ) : ℝ) * C d) -
      (((1 : ℕ) : ℝ) * diag - 2 * (σ2 / (M - 1)) * (∑ d ∈ Finset.Ico 1 1, ((1 - d : ℕ) : ℝ) * KAA d)) = 0 := by
  simp

/-- Variância intrínseca exata de um estrato `s` com `M_s = P_s + B_s` sobreviventes (`M_s ≠ 0`),
    média local `μ_s = (P_s/a - B_s/b)/M_s` e valores `1/a` em `P` e `-1/b` em `B`:
    `(P_s/M_s)(1/a - μ_s)² + (B_s/M_s)(-1/b - μ_s)² = (P_s B_s / M_s²)(1/a + 1/b)²`. -/
theorem stratum_variance_eq {Ps Bs a b : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hMs : Ps + Bs ≠ 0) :
    let Ms : ℝ := Ps + Bs
    let μs : ℝ := (Ps / a - Bs / b) / Ms
    (Ps / Ms) * (1 / a - μs) ^ 2 + (Bs / Ms) * (-(1 / b) - μs) ^ 2 =
      (Ps * Bs / Ms ^ 2) * (1 / a + 1 / b) ^ 2 := by
  intro Ms μs
  dsimp only [μs, Ms]
  field_simp [ha, hb, hMs]
  ring

/-- Redução exata do modelo estratificado ao modelo global quando `K = 1` (`P_1 = a X`, `B_1 = b X`):
    `μ_1 = 0` e `v_1 = σ² = 1/(a b)`. -/
theorem stratified_reduces_to_global {a b X : ℝ} (ha : a ≠ 0) (hb : b ≠ 0)
    (hab : a + b ≠ 0) (hX : X ≠ 0) :
    let Ps : ℝ := a * X
    let Bs : ℝ := b * X
    let Ms : ℝ := Ps + Bs
    (Ps / a - Bs / b) / Ms = 0 ∧
      (Ps * Bs / Ms ^ 2) * (1 / a + 1 / b) ^ 2 = (1 / a + 1 / b) / (a + b) := by
  intro Ps Bs Ms
  have hMs : Ms ≠ 0 := by
    dsimp only [Ms, Ps, Bs]
    have : a * X + b * X = (a + b) * X := by ring
    rw [this]
    exact mul_ne_zero hab hX
  constructor
  · dsimp only [Ms, Ps, Bs]
    field_simp [ha, hb, hab, hX]
  · dsimp only [Ms, Ps, Bs]
    field_simp [ha, hb, hab, hX]
    ring

/-- Identidade exata de polarização de janelas (base de `J_det/((1/a+1/b)H) = f_P + f_B - f_A`):
    para quaisquer contagens `Px, Bx` com `Ax = Px + Bx`, `ρ = a + b`, `w = a/ρ`, `σ² = 1/(a b)`,
    `(Px/a - Bx/b)² = σ² (Px²/w + Bx²/(1 - w) - Ax²)`. -/
theorem contrast_polarization_identity {a b Px Bx : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hab : a + b ≠ 0) :
    let ρ : ℝ := a + b
    let w : ℝ := a / ρ
    let σ2 : ℝ := 1 / (a * b)
    (Px / a - Bx / b) ^ 2 = σ2 * (Px ^ 2 / w + Bx ^ 2 / (1 - w) - (Px + Bx) ^ 2) := by
  intro ρ w σ2
  have h1w : 1 - w ≠ 0 := by
    dsimp only [w, ρ]
    have : 1 - a / (a + b) = b / (a + b) := by field_simp [hab]
    rw [this]
    exact div_ne_zero hb hab
  dsimp only [σ2, w, ρ]
  field_simp [ha, hb, hab, h1w]
  ring

/-- Caso de fronteira `H = 2` com sobreviventes sem adjacentes (`K_AA(1) = 0`, válido para todo `y ≥ 2`):
    se `C(1) = 0` e `K_AA(1) = 0`, então `Δ(2) = 0` identicamente. -/
theorem contrast_defect_at_two_of_no_adj (diag σ2 M : ℝ) (C KAA : ℕ → ℝ)
    (hC1 : C 1 = 0) (hK1 : KAA 1 = 0) :
    ((2 : ℕ) : ℝ) * diag + 2 * (∑ d ∈ Finset.Ico 1 2, ((2 - d : ℕ) : ℝ) * C d) -
      (((2 : ℕ) : ℝ) * diag - 2 * (σ2 / (M - 1)) * (∑ d ∈ Finset.Ico 1 2, ((2 - d : ℕ) : ℝ) * KAA d)) = 0 := by
  have hIco : Finset.Ico 1 2 = {1} := by decide
  rw [hIco, Finset.sum_singleton, Finset.sum_singleton, hC1, hK1]
  ring

/-! ### 5. Projeção por blocos, identidade retificada `6X` e testemunha `Y = (1, 1, -1, -1)` (`THM-0024`) -/

/-- Identidade discreta exata da energia de interface numa janela de largura `B`
    deslizando entre dois blocos adjacentes com valores constantes `u` e `v`:
    `6 ∑_{r=0}^{B-1} ((B - r) u + r v)²
      = B ((2B² + 3B + 1) u² + 2(B² - 1) u v + (2B² - 3B + 1) v²)`. -/
theorem discrete_interface_sq_sum (B : ℕ) (u v : ℝ) :
    6 * ∑ r ∈ Finset.range B, (((B - r : ℕ) : ℝ) * u + (r : ℝ) * v) ^ 2 =
      (B : ℝ) * ((2 * (B : ℝ) ^ 2 + 3 * (B : ℝ) + 1) * u ^ 2 +
        2 * ((B : ℝ) ^ 2 - 1) * u * v +
        (2 * (B : ℝ) ^ 2 - 3 * (B : ℝ) + 1) * v ^ 2) := by
  have hsum1 : 2 * ∑ r ∈ Finset.range B, (r : ℝ) = (B : ℝ) * ((B : ℝ) - 1) := by
    induction B with
    | zero => simp
    | succ n ih =>
      rw [Finset.sum_range_succ, mul_add, ih]
      push_cast
      ring
  have hsum2 : 6 * ∑ r ∈ Finset.range B, (r : ℝ) ^ 2 =
      (B : ℝ) * ((B : ℝ) - 1) * (2 * (B : ℝ) - 1) := by
    clear hsum1
    induction B with
    | zero => simp
    | succ n ih =>
      rw [Finset.sum_range_succ, mul_add, ih]
      push_cast
      ring
  have hexp :
      ∑ r ∈ Finset.range B, (((B - r : ℕ) : ℝ) * u + (r : ℝ) * v) ^ 2 =
        (B : ℝ) ^ 3 * u ^ 2 +
          2 * (B : ℝ) * u * (v - u) * (∑ r ∈ Finset.range B, (r : ℝ)) +
          (v - u) ^ 2 * (∑ r ∈ Finset.range B, (r : ℝ) ^ 2) := by
    have hpt : ∀ r ∈ Finset.range B,
        (((B - r : ℕ) : ℝ) * u + (r : ℝ) * v) ^ 2 =
          (B : ℝ) ^ 2 * u ^ 2 +
            (2 * (B : ℝ) * u * (v - u)) * (r : ℝ) +
            (v - u) ^ 2 * (r : ℝ) ^ 2 := by
      intro r hr
      have hrB : r ≤ B := Nat.le_of_lt (Finset.mem_range.mp hr)
      rw [Nat.cast_sub hrB]
      ring
    rw [Finset.sum_congr rfl hpt, Finset.sum_add_distrib, Finset.sum_add_distrib,
        Finset.sum_const, Finset.card_range, nsmul_eq_mul,
        ← Finset.mul_sum, ← Finset.mul_sum]
    ring
  rw [hexp]
  linear_combination
    (6 * (B : ℝ) * u * (v - u)) * hsum1 + (v - u) ^ 2 * hsum2

/-- Identidade exata de projeção por blocos (`THM-0024` parte 2, fator retificado `6X`):
    para quaisquer alturas de bloco `Y : ℕ → ℝ` com extensão nula `Y 0 = 0` e `Y (K + 1) = 0`,
    `2 ∑_{k=0}^{K} (Y_k² + Y_k Y_{k+1} + Y_{k+1}²)
      = 6 ∑_{k=1}^{K} Y_k² - ∑_{k=0}^{K} (Y_{k+1} - Y_k)²`. -/
theorem block_interface_identity (K : ℕ) (Y : ℕ → ℝ)
    (h0 : Y 0 = 0) (hK1 : Y (K + 1) = 0) :
    2 * ∑ k ∈ Finset.range (K + 1), (Y k ^ 2 + Y k * Y (k + 1) + Y (k + 1) ^ 2) =
      6 * ∑ k ∈ Finset.Icc 1 K, Y k ^ 2 -
        ∑ k ∈ Finset.range (K + 1), (Y (k + 1) - Y k) ^ 2 := by
  have hpt : ∀ k ∈ Finset.range (K + 1),
      2 * (Y k ^ 2 + Y k * Y (k + 1) + Y (k + 1) ^ 2) + (Y (k + 1) - Y k) ^ 2 =
        3 * Y k ^ 2 + 3 * Y (k + 1) ^ 2 := by
    intro k _
    ring
  have hsum_add :
      2 * ∑ k ∈ Finset.range (K + 1), (Y k ^ 2 + Y k * Y (k + 1) + Y (k + 1) ^ 2) +
        ∑ k ∈ Finset.range (K + 1), (Y (k + 1) - Y k) ^ 2 =
        3 * ∑ k ∈ Finset.range (K + 1), Y k ^ 2 +
          3 * ∑ k ∈ Finset.range (K + 1), Y (k + 1) ^ 2 := by
    rw [Finset.mul_sum, ← Finset.sum_add_distrib, Finset.sum_congr rfl hpt,
        Finset.sum_add_distrib, ← Finset.mul_sum, ← Finset.mul_sum]
  have hleft : ∑ k ∈ Finset.range (K + 1), Y k ^ 2 = ∑ k ∈ Finset.Icc 1 K, Y k ^ 2 := by
    have hset : Finset.range (K + 1) = insert 0 (Finset.Icc 1 K) := by
      ext k
      simp only [Finset.mem_range, Finset.mem_insert, Finset.mem_Icc]
      omega
    rw [hset, Finset.sum_insert (by simp), h0, zero_pow (by decide : 2 ≠ 0), zero_add]
  have hright : ∑ k ∈ Finset.range (K + 1), Y (k + 1) ^ 2 = ∑ k ∈ Finset.Icc 1 K, Y k ^ 2 := by
    rw [Finset.sum_range_succ, hK1, zero_pow (by decide : 2 ≠ 0), add_zero]
    refine Finset.sum_bij (fun k _ => k + 1) ?_ ?_ ?_ ?_
    · intro k hk
      have hkK : k < K := Finset.mem_range.mp hk
      dsimp only
      exact Finset.mem_Icc.mpr ⟨by omega, by omega⟩
    · intro k1 _ k2 _ h
      dsimp only at h
      omega
    · intro m hm
      rcases Finset.mem_Icc.mp hm with ⟨hm1, hmK⟩
      exact ⟨m - 1, Finset.mem_range.mpr (by omega), by dsimp only; omega⟩
    · intro _ _
      rfl
  rw [hleft, hright] at hsum_add
  linarith

/-- Testemunha explícita de 4 blocos `Y = (1, 1, -1, -1)` (com `Y 0 = Y 5 = 0`) que refuta
    o fator `3X` em favor do fator retificado `6X` em `THM-0024` parte 2:
    `∑_{k=1}^4 Y_k = 0`, `∑_{k=1}^4 Y_k² = 4` e a energia normalizada exata é `3 ≠ 6`. -/
theorem block_projection_counterexample_6X :
    let Y : ℕ → ℝ := fun k =>
      if k = 1 ∨ k = 2 then 1 else if k = 3 ∨ k = 4 then -1 else 0
    (∑ k ∈ Finset.Icc 1 4, Y k = 0) ∧
    (∑ k ∈ Finset.Icc 1 4, Y k ^ 2 = 4) ∧
    ((1 / 3 : ℝ) * ∑ k ∈ Finset.range 5, (Y k ^ 2 + Y k * Y (k + 1) + Y (k + 1) ^ 2) = 3) := by
  intro Y
  have hIcc : Finset.Icc 1 4 = {1, 2, 3, 4} := by decide
  have hRange : Finset.range 5 = {0, 1, 2, 3, 4} := by decide
  refine ⟨?_, ?_, ?_⟩
  · rw [hIcc]
    simp [Y]
  · rw [hIcc]
    simp [Y]
    norm_num
  · rw [hRange]
    simp [Y]
    norm_num

end PrimeLab.Geometry
