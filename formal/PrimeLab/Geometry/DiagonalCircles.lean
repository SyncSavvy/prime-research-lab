import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Analysis.SpecialFunctions.Trigonometric.Basic
import Mathlib.Data.Finset.Card
import Mathlib.Data.Finset.Powerset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic

/-!
# PrimeLab.Geometry.DiagonalCircles

Formalização em Lean 4 das identidades geométricas, combinatórias, algébricas e
espectrais da família de circunferências diagonais (`INV-0003` / `QST-0004` / `SES-0037` / `REV-0017`):

1. Equivalência da equação `(x + y - s₁)(x + y - s₂) = 2(xy - n)` com a forma centro–raio
   `(x - h)² + (y - h)² = R²` (`2h = s₁ + s₂`, `2R² = s₁² + s₂² - 4n`) e positividade de `R²`;
2. Subtração de dois círculos com índice comum recuperando exatamente `x + y = s₁` e `xy = n`,
   unicidade da circunferência determinada por `(h, R²)` e tangência interna em `(r, r)` para `n = r²`;
3. Lema combinatório de multiplicidade: qualquer família de pares 2-a-2 disjuntos em um conjunto de
   tamanho `m` tem cardinalidade `≤ m / 2`, separando `m ≥ 3` (`m - 1 > m / 2`) de `m = 1, 2`;
4. Reconstrução algébrica exata de `n` e dos pares `(s_i, s_j)` a partir das somas `A = 2h` e `B = 2R²`
   para `m ≥ 3`, e identidade exata de reconstrução inteira para `m = 2`;
5. Contraexemplos formais de interseções espúrias (`n = 66` em `(1, 26)` com multiplicidade 2;
   `n = 360` em `(12, 50)` com multiplicidade 3);
6. Identidade espectral quadrática para `8 W_n(u)` e identidade de fases da decomposição coprima
   `(b/a) * (d/c) = (h/g)²`.

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators

/-! ### 1. Equação da circunferência diagonal, forma centro–raio e tangência -/

/-- Equação implícita da circunferência diagonal associada às somas de pares `s₁, s₂` de `n`. -/
def onDiagonalCircle (n s₁ s₂ x y : ℝ) : Prop :=
  (x + y - s₁) * (x + y - s₂) = 2 * (x * y - n)

/-- Equivalência exata entre a equação implícita e a forma centro–raio com
    centro `(h, h) = ((s₁+s₂)/2, (s₁+s₂)/2)` e raio ao quadrado `R² = (s₁² + s₂² - 4n)/2`. -/
theorem onDiagonalCircle_iff_center_radius (n s₁ s₂ x y : ℝ) :
    onDiagonalCircle n s₁ s₂ x y ↔
      (x - (s₁ + s₂) / 2) ^ 2 + (y - (s₁ + s₂) / 2) ^ 2 = (s₁ ^ 2 + s₂ ^ 2 - 4 * n) / 2 := by
  unfold onDiagonalCircle
  constructor <;> intro h <;> linarith

/-- Todo ponto sobre a hipérbole `xy = n` com soma `x + y = s₁` pertence à circunferência. -/
theorem onDiagonalCircle_of_sum_prod_left {n s₁ s₂ x y : ℝ}
    (hsum : x + y = s₁) (hprod : x * y = n) :
    onDiagonalCircle n s₁ s₂ x y := by
  unfold onDiagonalCircle
  rw [hsum, hprod]
  ring

/-- Todo ponto sobre a hipérbole `xy = n` com soma `x + y = s₂` pertence à circunferência. -/
theorem onDiagonalCircle_of_sum_prod_right {n s₁ s₂ x y : ℝ}
    (hsum : x + y = s₂) (hprod : x * y = n) :
    onDiagonalCircle n s₁ s₂ x y := by
  unfold onDiagonalCircle
  rw [hsum, hprod]
  ring

/-- Simetria em `(x, y)` (reflexão pela diagonal `y = x`). -/
theorem onDiagonalCircle_symm_xy {n s₁ s₂ x y : ℝ}
    (h : onDiagonalCircle n s₁ s₂ x y) : onDiagonalCircle n s₁ s₂ y x := by
  unfold onDiagonalCircle at h ⊢
  linarith

/-- Positividade estrita do raio ao quadrado para somas distintas `s₁ > s₂ ≥ 0` com `s₂² ≥ 4n`. -/
theorem diagonalCircle_radius_sq_pos {n s₁ s₂ : ℝ}
    (hlt : s₂ < s₁) (hnonneg : 0 ≤ s₂) (hbound : 4 * n ≤ s₂ ^ 2) :
    0 < (s₁ ^ 2 + s₂ ^ 2 - 4 * n) / 2 := by
  have hsq : s₂ ^ 2 < s₁ ^ 2 := by nlinarith
  have hsq0 : 0 ≤ s₂ ^ 2 := sq_nonneg s₂
  linarith

/-- Subtração de dois círculos com um índice comum `s₁` e segundo índice distinto `s₂ ≠ s₃`:
    todo ponto de interseção satisfaz exatamente `x + y = s₁` e `x * y = n`. -/
theorem diagonalCircle_common_index_inter {n s₁ s₂ s₃ x y : ℝ}
    (h12 : onDiagonalCircle n s₁ s₂ x y)
    (h13 : onDiagonalCircle n s₁ s₃ x y)
    (hne : s₂ ≠ s₃) :
    x + y = s₁ ∧ x * y = n := by
  unfold onDiagonalCircle at h12 h13
  have hsub : (x + y - s₁) * (s₃ - s₂) = 0 := by linarith
  have hne' : s₃ - s₂ ≠ 0 := sub_ne_zero.mpr hne.symm
  have hsum0 : x + y - s₁ = 0 := (mul_eq_zero.mp hsub).resolve_right hne'
  have hsum : x + y = s₁ := sub_eq_zero.mp hsum0
  have hprod : x * y = n := by
    rw [hsum] at h12
    linarith
  exact ⟨hsum, hprod⟩

/-- Nenhum ponto fundamental `(x, y)` com `x + y = sᵢ` e `xy = n` pertence a uma circunferência
    cujos dois índices são ambos distintos de `sᵢ`. -/
theorem fundamental_not_on_disjoint_circle {n sᵢ sₖ sₗ x y : ℝ}
    (hsum : x + y = sᵢ) (hprod : x * y = n)
    (hk : sᵢ ≠ sₖ) (hl : sᵢ ≠ sₗ) :
    ¬ onDiagonalCircle n sₖ sₗ x y := by
  unfold onDiagonalCircle
  rw [hsum, hprod]
  have h1 : sᵢ - sₖ ≠ 0 := sub_ne_zero.mpr hk
  have h2 : sᵢ - sₗ ≠ 0 := sub_ne_zero.mpr hl
  intro heq
  have hmul : (sᵢ - sₖ) * (sᵢ - sₗ) = 0 := by linarith
  exact (mul_ne_zero h1 h2) hmul

/-- Duas circunferências diagonais com o mesmo centro e o mesmo raio ao quadrado determinam
    exatamente o mesmo par não ordenado `{s₁, s₂} = {s₃, s₄}`. -/
theorem diagonalCircle_unique_of_center_radius {n s₁ s₂ s₃ s₄ : ℝ}
    (hcenter : s₁ + s₂ = s₃ + s₄)
    (hrad : s₁ ^ 2 + s₂ ^ 2 - 4 * n = s₃ ^ 2 + s₄ ^ 2 - 4 * n) :
    (s₁ = s₃ ∧ s₂ = s₄) ∨ (s₁ = s₄ ∧ s₂ = s₃) := by
  have hsq : (s₁ + s₂) ^ 2 = (s₃ + s₄) ^ 2 := congrArg (· ^ 2) hcenter
  have hprod : s₁ * s₂ = s₃ * s₄ := by linarith
  have hfac : (s₁ - s₃) * (s₁ - s₄) = 0 := by
    calc (s₁ - s₃) * (s₁ - s₄)
        = s₁ * (s₁ + s₂ - (s₃ + s₄)) - (s₁ * s₂ - s₃ * s₄) := by ring
      _ = 0 := by rw [hcenter, hprod]; ring
  rcases mul_eq_zero.mp hfac with h13 | h14
  · left
    have hs1 : s₁ = s₃ := sub_eq_zero.mp h13
    exact ⟨hs1, by linarith⟩
  · right
    have hs1 : s₁ = s₄ := sub_eq_zero.mp h14
    exact ⟨hs1, by linarith⟩

/-- Caso de tangência interna na diagonal para quadrados `n = r²` (`r ≥ 0`, `s₁ = 2r < s₂`):
    o ponto `(r, r)` pertence à circunferência, o centro `(h, h)` satisfaz `h > r` e
    a distância ao quadrado `2(r - h)²` iguala exatamente o raio ao quadrado `R² = s₂²/2`. -/
theorem diagonalCircle_tangency_at_diag {r s₂ : ℝ} (hr : 0 ≤ r) (hgt : 2 * r < s₂) :
    onDiagonalCircle (r ^ 2) (2 * r) s₂ r r ∧
    r < (2 * r + s₂) / 2 ∧
    (r - (2 * r + s₂) / 2) ^ 2 + (r - (2 * r + s₂) / 2) ^ 2 = ((2 * r) ^ 2 + s₂ ^ 2 - 4 * r ^ 2) / 2 := by
  refine ⟨?_, by linarith, by ring⟩
  unfold onDiagonalCircle
  ring

/-! ### 2. Lema combinatório de multiplicidade máxima e fronteiras `m = 1, 2` -/

/-- Lema combinatório do emparelhamento: qualquer coleção `F` de subconjuntos de tamanho 2 de `V`,
    dois a dois disjuntos, satisfaz `2 * F.card ≤ V.card` (logo `F.card ≤ V.card / 2`). -/
theorem matching_card_le_half {α : Type*} [DecidableEq α]
    (V : Finset α) (F : Finset (Finset α))
    (hsub : ∀ e ∈ F, e ⊆ V)
    (hcard : ∀ e ∈ F, e.card = 2)
    (hdisj : (F : Set (Finset α)).PairwiseDisjoint id) :
    2 * F.card ≤ V.card := by
  have hbi : (F.biUnion id).card = ∑ e ∈ F, e.card := Finset.card_biUnion hdisj
  have hsum : ∑ e ∈ F, e.card = 2 * F.card := by
    rw [Finset.sum_congr rfl (fun e he => hcard e he), Finset.sum_const, smul_eq_mul, mul_comm]
  have hsubU : F.biUnion id ⊆ V := Finset.biUnion_subset.mpr hsub
  have hle : (F.biUnion id).card ≤ V.card := Finset.card_le_card hsubU
  omega

/-- Para `m ≥ 3`, a multiplicidade fundamental `m - 1` supera estritamente o limite espúrio `m / 2`. -/
theorem fundamental_mult_gt_spurious_bound {m : ℕ} (hm : 3 ≤ m) :
    m / 2 < m - 1 := by
  omega

/-- Fronteira `m = 2`: a multiplicidade fundamental iguala o limite espúrio (`2 - 1 = 2 / 2 = 1`). -/
theorem mult_tie_at_two : 2 - 1 = 2 / 2 := rfl

/-! ### 3. Reconstrução algébrica exata a partir de centros e raios (`m ≥ 3` e `m = 2`) -/

/-- Identidade de incidência linear sobre pares ordenados distintos `(i, j)` em `I`:
    `∑_{i ≠ j} (s i + s j) = 2 (m - 1) ∑_i s i`. -/
theorem offDiag_sum_add {ι : Type*} [DecidableEq ι] (I : Finset ι) (s : ι → ℝ) :
    ∑ p ∈ I.offDiag, (s p.1 + s p.2) = 2 * ((I.card : ℝ) - 1) * ∑ i ∈ I, s i := by
  have hsplit : ∑ p ∈ I.offDiag, (s p.1 + s p.2) =
      ∑ p ∈ I ×ˢ I, (s p.1 + s p.2) - ∑ i ∈ I, (s i + s i) := by
    have hdisj : Disjoint I.offDiag (I.image (fun i => (i, i))) := by
      rw [Finset.disjoint_left]
      intro p hp hdiag
      rw [Finset.mem_offDiag] at hp
      rw [Finset.mem_image] at hdiag
      rcases hdiag with ⟨i, _, rfl⟩
      exact hp.2.2 rfl
    have hunion : I.offDiag ∪ I.image (fun i => (i, i)) = I ×ˢ I := by
      ext ⟨a, b⟩
      simp only [Finset.mem_union, Finset.mem_offDiag, Finset.mem_image, Finset.mem_product,
        Prod.mk.injEq]
      constructor
      · rintro (⟨ha, hb, _⟩ | ⟨i, hi, rfl, rfl⟩)
        · exact ⟨ha, hb⟩
        · exact ⟨hi, hi⟩
      · rintro ⟨ha, hb⟩
        by_cases hab : a = b
        · right; exact ⟨a, ha, rfl, hab⟩
        · left; exact ⟨ha, hb, hab⟩
    have hsumU := Finset.sum_union hdisj (f := fun p : ι × ι => s p.1 + s p.2)
    rw [hunion] at hsumU
    have himg : ∑ p ∈ I.image (fun i => (i, i)), (s p.1 + s p.2) = ∑ i ∈ I, (s i + s i) := by
      rw [Finset.sum_image]
      intro a _ b _ hab
      exact (Prod.mk.inj hab).1
    linarith
  rw [hsplit, Finset.sum_product]
  have hprod : ∑ i ∈ I, ∑ j ∈ I, (s i + s j) =
      2 * (I.card : ℝ) * ∑ i ∈ I, s i := by
    have hinner : ∀ i ∈ I, ∑ j ∈ I, (s i + s j) = (I.card : ℝ) * s i + ∑ j ∈ I, s j := by
      intro i _
      rw [Finset.sum_add_distrib, Finset.sum_const, nsmul_eq_mul]
    rw [Finset.sum_congr rfl hinner, Finset.sum_add_distrib, ← Finset.mul_sum,
      Finset.sum_const, nsmul_eq_mul]
    ring
  have hdiag : ∑ i ∈ I, (s i + s i) = 2 * ∑ i ∈ I, s i := by
    rw [Finset.sum_add_distrib]
    ring
  rw [hprod, hdiag]
  ring

/-- Identidade quadrática de incidência sobre pares ordenados distintos `(i, j)` em `I`:
    `∑_{i ≠ j} (s i + s j)² = 2 (m - 2) ∑_i s_i² + 2 (∑_i s_i)²`. -/
theorem offDiag_sum_add_sq {ι : Type*} [DecidableEq ι] (I : Finset ι) (s : ι → ℝ) :
    ∑ p ∈ I.offDiag, (s p.1 + s p.2) ^ 2 =
      2 * ((I.card : ℝ) - 2) * (∑ i ∈ I, (s i) ^ 2) + 2 * (∑ i ∈ I, s i) ^ 2 := by
  have hsplit : ∑ p ∈ I.offDiag, (s p.1 + s p.2) ^ 2 =
      ∑ p ∈ I ×ˢ I, (s p.1 + s p.2) ^ 2 - ∑ i ∈ I, (s i + s i) ^ 2 := by
    have hdisj : Disjoint I.offDiag (I.image (fun i => (i, i))) := by
      rw [Finset.disjoint_left]
      intro p hp hdiag
      rw [Finset.mem_offDiag] at hp
      rw [Finset.mem_image] at hdiag
      rcases hdiag with ⟨i, _, rfl⟩
      exact hp.2.2 rfl
    have hunion : I.offDiag ∪ I.image (fun i => (i, i)) = I ×ˢ I := by
      ext ⟨a, b⟩
      simp only [Finset.mem_union, Finset.mem_offDiag, Finset.mem_image, Finset.mem_product,
        Prod.mk.injEq]
      constructor
      · rintro (⟨ha, hb, _⟩ | ⟨i, hi, rfl, rfl⟩)
        · exact ⟨ha, hb⟩
        · exact ⟨hi, hi⟩
      · rintro ⟨ha, hb⟩
        by_cases hab : a = b
        · right; exact ⟨a, ha, rfl, hab⟩
        · left; exact ⟨ha, hb, hab⟩
    have hsumU := Finset.sum_union hdisj (f := fun p : ι × ι => (s p.1 + s p.2) ^ 2)
    rw [hunion] at hsumU
    have himg : ∑ p ∈ I.image (fun i => (i, i)), (s p.1 + s p.2) ^ 2 = ∑ i ∈ I, (s i + s i) ^ 2 := by
      rw [Finset.sum_image]
      intro a _ b _ hab
      exact (Prod.mk.inj hab).1
    linarith
  rw [hsplit, Finset.sum_product]
  have hprod : ∑ i ∈ I, ∑ j ∈ I, (s i + s j) ^ 2 =
      2 * (I.card : ℝ) * (∑ i ∈ I, (s i) ^ 2) + 2 * (∑ i ∈ I, s i) ^ 2 := by
    have hinner : ∀ i ∈ I, ∑ j ∈ I, (s i + s j) ^ 2 =
        (I.card : ℝ) * (s i) ^ 2 + 2 * s i * (∑ j ∈ I, s j) + ∑ j ∈ I, (s j) ^ 2 := by
      intro i _
      have hexp : ∀ j ∈ I, (s i + s j) ^ 2 = (s i) ^ 2 + 2 * s i * s j + (s j) ^ 2 := fun j _ => by ring
      rw [Finset.sum_congr rfl hexp, Finset.sum_add_distrib, Finset.sum_add_distrib,
        Finset.sum_const, nsmul_eq_mul, ← Finset.mul_sum]
    rw [Finset.sum_congr rfl hinner, Finset.sum_add_distrib, Finset.sum_add_distrib,
      ← Finset.mul_sum, ← Finset.sum_mul, ← Finset.mul_sum, Finset.sum_const, nsmul_eq_mul]
    ring
  have hdiag : ∑ i ∈ I, (s i + s i) ^ 2 = 4 * ∑ i ∈ I, (s i) ^ 2 := by
    have hpt : ∀ i ∈ I, (s i + s i) ^ 2 = 4 * (s i) ^ 2 := fun i _ => by ring
    rw [Finset.sum_congr rfl hpt, ← Finset.mul_sum]
  rw [hprod, hdiag]
  ring

/-- Soma dos termos `B_{ij} = s_i² + s_j² - 4n` sobre pares ordenados distintos `(i, j)` em `I`:
    `∑_{i ≠ j} (s_i² + s_j² - 4n) = 2 (m - 1) ∑_i s_i² - 4 m(m - 1) n`. -/
theorem offDiag_sum_radius_sq {ι : Type*} [DecidableEq ι] (I : Finset ι) (s : ι → ℝ) (n : ℝ) :
    ∑ p ∈ I.offDiag, ((s p.1) ^ 2 + (s p.2) ^ 2 - 4 * n) =
      2 * ((I.card : ℝ) - 1) * (∑ i ∈ I, (s i) ^ 2) - 4 * ((I.card : ℝ) * ((I.card : ℝ) - 1)) * n := by
  have hsub : ∑ p ∈ I.offDiag, ((s p.1) ^ 2 + (s p.2) ^ 2 - 4 * n) =
      (∑ p ∈ I.offDiag, ((s p.1) ^ 2 + (s p.2) ^ 2)) - ∑ _p ∈ I.offDiag, (4 * n) :=
    Finset.sum_sub_distrib
  rw [hsub, offDiag_sum_add I (fun i => (s i) ^ 2), Finset.sum_const, nsmul_eq_mul]
  have hcard : (I.offDiag.card : ℝ) = (I.card : ℝ) * ((I.card : ℝ) - 1) := by
    rw [Finset.offDiag_card]
    have hle : I.card ≤ I.card * I.card := Nat.le_mul_self I.card
    rw [Nat.cast_sub hle, Nat.cast_mul]
    ring
  rw [hcard]
  ring

/-- Identidade algébrica para recuperar `|s_i - s_j|` a partir de `A = s_i + s_j`,
    `B = s_i² + s_j² - 4n` e `n`: `2 B + 8 n - A² = (s_i - s_j)²`. -/
theorem reconstruct_pair_diff_sq (n s₁ s₂ : ℝ) :
    2 * (s₁ ^ 2 + s₂ ^ 2 - 4 * n) + 8 * n - (s₁ + s₂) ^ 2 = (s₁ - s₂) ^ 2 := by
  ring

/-- Identidade de reconstrução para o caso de fronteira `m = 2` (um único círculo com `s₁ = n + 1`):
    `(n - 1) + s₂ = A - 2`, `(n - 1)² + s₂² = B` e `2B - (A - 2)² = (n - 1 - s₂)²`. -/
theorem reconstruct_m2_identity (n s₂ : ℝ) :
    let A := (n + 1) + s₂
    let B := (n + 1) ^ 2 + s₂ ^ 2 - 4 * n
    (n - 1) + s₂ = A - 2 ∧
    (n - 1) ^ 2 + s₂ ^ 2 = B ∧
    2 * B - (A - 2) ^ 2 = (n - 1 - s₂) ^ 2 := by
  dsimp only
  refine ⟨by ring, by ring, by ring⟩

/-! ### 4. Contraexemplos formais de interseções inteiras espúrias (`n = 66` e `n = 360`) -/

/-- Contraexemplo de `SES-0037` (`n = 66`): o ponto inteiro `(1, 26)` pertence aos dois círculos
    diagonais de somas `(67, 25)` e `(35, 17)`, mas `1 * 26 ≠ 66`. -/
theorem spurious_counterexample_66 :
    onDiagonalCircle 66 67 25 1 26 ∧
    onDiagonalCircle 66 35 17 1 26 ∧
    (1 : ℝ) * 26 ≠ 66 := by
  unfold onDiagonalCircle
  norm_num

/-- Contraexemplo de multiplicidade espúria 3 (`n = 360`, `REV-0017`): o ponto inteiro `(12, 50)`
    pertence a três círculos diagonais distintos `(182, 66)`, `(94, 77)` e `(42, 38)`, mas `12 * 50 ≠ 360`. -/
theorem spurious_mult3_counterexample_360 :
    onDiagonalCircle 360 182 66 12 50 ∧
    onDiagonalCircle 360 94 77 12 50 ∧
    onDiagonalCircle 360 42 38 12 50 ∧
    (12 : ℝ) * 50 ≠ 360 := by
  unfold onDiagonalCircle
  norm_num

/-! ### 5. Identidade espectral de `8 W_n(u)` e identidade de fase da decomposição coprima -/

/-- Identidade algébrica central de `8 W_n(u)`:
    `4 ∑_{i ≠ j} w_i w_j c_i c_j = (2 ∑_i w_i c_i)² - 4 ∑_i w_i² c_i²`. -/
theorem spectral_W_algebraic_identity {ι : Type*} [DecidableEq ι]
    (I : Finset ι) (w c : ι → ℝ) :
    4 * (∑ p ∈ I.offDiag, (w p.1 * c p.1) * (w p.2 * c p.2)) =
      (2 * ∑ i ∈ I, w i * c i) ^ 2 - 4 * ∑ i ∈ I, (w i * c i) ^ 2 := by
  have hsq : (∑ i ∈ I, w i * c i) ^ 2 =
      (∑ p ∈ I.offDiag, (w p.1 * c p.1) * (w p.2 * c p.2)) + ∑ i ∈ I, (w i * c i) ^ 2 := by
    have hdisj : Disjoint I.offDiag (I.image (fun i => (i, i))) := by
      rw [Finset.disjoint_left]
      intro p hp hdiag
      rw [Finset.mem_offDiag] at hp
      rw [Finset.mem_image] at hdiag
      rcases hdiag with ⟨i, _, rfl⟩
      exact hp.2.2 rfl
    have hunion : I.offDiag ∪ I.image (fun i => (i, i)) = I ×ˢ I := by
      ext ⟨a, b⟩
      simp only [Finset.mem_union, Finset.mem_offDiag, Finset.mem_image, Finset.mem_product,
        Prod.mk.injEq]
      constructor
      · rintro (⟨ha, hb, _⟩ | ⟨i, hi, rfl, rfl⟩)
        · exact ⟨ha, hb⟩
        · exact ⟨hi, hi⟩
      · rintro ⟨ha, hb⟩
        by_cases hab : a = b
        · right; exact ⟨a, ha, rfl, hab⟩
        · left; exact ⟨ha, hb, hab⟩
    have hsumU := Finset.sum_union hdisj (f := fun p : ι × ι => (w p.1 * c p.1) * (w p.2 * c p.2))
    rw [hunion, Finset.sum_product] at hsumU
    have hprod : ∑ i ∈ I, ∑ j ∈ I, (w i * c i) * (w j * c j) = (∑ i ∈ I, w i * c i) ^ 2 := by
      rw [sq, Finset.sum_mul]
      refine Finset.sum_congr rfl (fun i _ => ?_)
      rw [← Finset.mul_sum]
    have himg : ∑ p ∈ I.image (fun i => (i, i)), (w p.1 * c p.1) * (w p.2 * c p.2) =
        ∑ i ∈ I, (w i * c i) ^ 2 := by
      rw [Finset.sum_image]
      · refine Finset.sum_congr rfl (fun i _ => by ring)
      · intro a _ b _ hab
        exact (Prod.mk.inj hab).1
    linarith
  linarith

/-- Identidade trigonométrica para termos individuais fora da diagonal: `4 cos²(θ) = 2 + 2 cos(2θ)`. -/
theorem four_cos_sq_eq (θ : ℝ) : 4 * Real.cos θ ^ 2 = 2 + 2 * Real.cos (2 * θ) := by
  have h := Real.cos_two_mul θ
  linarith

/-- Identidade de produto de razões na decomposição coprima `a = g x`, `b = h y`, `c = g y`, `d = h x`:
    `a b = c d` e `(b / a) * (d / c) = (h / g)²`. -/
theorem coprime_factorization_phase_identity {g h x y : ℝ}
    (hg : g ≠ 0) (hx : x ≠ 0) (hy : y ≠ 0) :
    (g * x) * (h * y) = (g * y) * (h * x) ∧
    ((h * y) / (g * x)) * ((h * x) / (g * y)) = (h / g) ^ 2 := by
  refine ⟨by ring, ?_⟩
  field_simp [hg, hx, hy]
  ring

end PrimeLab.Geometry
