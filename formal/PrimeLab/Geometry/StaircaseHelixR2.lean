import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Data.Finset.Interval
import Mathlib.Data.Real.Basic
import Mathlib.Tactic

/-!
# PrimeLab.Geometry.StaircaseHelixR2

Formalização em Lean 4 do núcleo finito e algébrico das Issues #87 (`INB-0051`)
e #88 (`INB-0052`), vinculadas a `INV-0003` e `QST-0004` (`REV-0025` / `SES-0072`):

1. Escada externa de 90° (`V(r) = (1 + ⌊r/2⌋, n - ⌈r/2⌉)`), diferença linear,
   paridade das fileiras `x + y = n + 1` / `x + y = n` e simetria diagonal;
2. Transporte diagonal de cordas de divisores `(a, b) ↦ V(n - 1 - (b - a))`,
   deslocamento exato `s = ⌊(a - 1)(b - 1)/2⌋` e caracterização da fileira inferior
   (`x + y = n ↔ Even a ∧ Even b`);
3. Ponte com circunferências diagonais (`2R² = 4n + k₁² + k₂²`) e teorema de
   separação estrita: todo círculo envolvendo a corda externa `(1, n)` tem raio
   estritamente maior do que todo círculo formado por dois pares internos;
4. Forma quadrática exata de `R_{ab}(x)²`, primeira e segunda diferenças divididas
   (`Q_{ab} = a⁻² + b⁻²`) e identidades finitas que recuperam `∑_{a=1}^m a⁻²`
   (tanto pela média de todos os pares quanto pela soma linear com a camada 1);
5. Contraexemplos adversariais formalizados: deslocamento negativo `s = -1/5` para
   `n = 4, a = 6/5` (fora de `a ∈ ℤ`) e quebra da segunda diferença por troca de
   ordem crescente de raio em `x = 16, 20, 24` (`-65/32 ≠ 5/16`).

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators

/-! ### 1. Escada externa de 90° (vértices inteiros) -/

/-- Abscissa do vértice inteiro `r` da escada externa: `1 + ⌊r/2⌋`. -/
def stairX (r : ℕ) : ℕ := 1 + r / 2

/-- Ordenada do vértice inteiro `r` da escada externa: `n - ⌈r/2⌉ = n - (r + 1)/2`. -/
def stairY (n r : ℕ) : ℕ := n - (r + 1) / 2

/-- Invariante linear da escada: `y - x = (n - 1) - r` em `ℤ` para `r ≤ 2(n - 1)`. -/
theorem stair_diff_int (n r : ℕ) (hn : 1 ≤ n) (hr : r ≤ 2 * (n - 1)) :
    (stairY n r : ℤ) - (stairX r : ℤ) = (n : ℤ) - 1 - (r : ℤ) := by
  unfold stairX stairY
  have hle : (r + 1) / 2 ≤ n := by omega
  omega

/-- Vértices de índice par `r = 2m` pertencem à fileira superior `x + y = n + 1`. -/
theorem stair_sum_even (n m : ℕ) (hm : m ≤ n) :
    stairX (2 * m) + stairY n (2 * m) = n + 1 := by
  unfold stairX stairY
  omega

/-- Vértices de índice ímpar `r = 2m + 1` pertencem à fileira inferior `x + y = n`. -/
theorem stair_sum_odd (n m : ℕ) (hm : m + 1 ≤ n) :
    stairX (2 * m + 1) + stairY n (2 * m + 1) = n := by
  unfold stairX stairY
  omega

/-- Simetria exata da escada externa pela diagonal `y = x`: `V(2(n-1) - r) = (y, x)`. -/
theorem stair_symm (n r : ℕ) (hn : 1 ≤ n) (hr : r ≤ 2 * (n - 1)) :
    stairX (2 * (n - 1) - r) = stairY n r ∧ stairY n (2 * (n - 1) - r) = stairX r := by
  unfold stairX stairY
  omega

/-! ### 2. Transporte diagonal de cordas de divisores e paridade das fileiras -/

/-- Para qualquer par divisor canônico `a * b = n` com `1 ≤ a ≤ b`, o transporte
    diagonal para `r₋ = n - 1 - (b - a)` desloca `(a, b)` exatamente por
    `s = ⌊(a - 1)(b - 1)/2⌋` em ambas as coordenadas. -/
theorem stair_transport_endpoints (n a b : ℕ) (hprod : a * b = n)
    (ha : 1 ≤ a) (hle : a ≤ b) :
    stairX (n - 1 - (b - a)) = a + ((a - 1) * (b - 1)) / 2 ∧
    stairY n (n - 1 - (b - a)) = b + ((a - 1) * (b - 1)) / 2 := by
  unfold stairX stairY
  have hba : b - a ≤ n - 1 := by
    have : 1 * b ≤ a * b := Nat.mul_le_mul_right b ha
    omega
  have hr : n - 1 - (b - a) = (a - 1) * (b + 1) := by
    have : (a - 1) * (b + 1) + (b - a) + 1 = a * b := by
      zify [ha, hle, hba]
      ring
    omega
  have hsub : (a - 1) * (b + 1) = (a - 1) * (b - 1) + 2 * (a - 1) := by
    have hb : 1 ≤ b := le_trans ha hle
    zify [ha, hb]
    ring
  have hsub2 : (a - 1) * (b + 1) + 1 = (a - 1) * (b - 1) + 1 + 2 * (a - 1) := by omega
  have hdiv1 : ((a - 1) * (b + 1)) / 2 = ((a - 1) * (b - 1)) / 2 + (a - 1) := by
    rw [hsub]
    omega
  have hdiv2 : ((a - 1) * (b + 1) + 1) / 2 = ((a - 1) * (b - 1) + 1) / 2 + (a - 1) := by
    rw [hsub2]
    omega
  have hrel : ((a - 1) * (b - 1)) / 2 + ((a - 1) * (b - 1) + 1) / 2 = (a - 1) * (b - 1) := by
    omega
  have hprod_id : a * b = a + b - 1 + (a - 1) * (b - 1) := by
    have hb : 1 ≤ b := le_trans ha hle
    have hab1 : 1 ≤ a + b := by omega
    zify [ha, hb, hab1]
    ring
  rw [hr, hdiv1, hdiv2]
  omega

/-- A ponta transportada de um par divisor canônico `(a, b)` de `n` cai na fileira
    inferior `x + y = n` se e somente se `a` e `b` forem ambos pares. -/
theorem stair_transport_lower_row_iff (n a b : ℕ) (hprod : a * b = n)
    (ha : 1 ≤ a) (hle : a ≤ b) :
    stairX (n - 1 - (b - a)) + stairY n (n - 1 - (b - a)) = n ↔ Even a ∧ Even b := by
  have hend := stair_transport_endpoints n a b hprod ha hle
  rw [hend.1, hend.2]
  have hb : 1 ≤ b := le_trans ha hle
  have hab1 : 1 ≤ a + b := by omega
  have hprod_id : n = a + b - 1 + (a - 1) * (b - 1) := by
    rw [← hprod]
    zify [ha, hb, hab1]
    ring
  constructor
  · intro hsum
    have hodd : (a - 1) * (b - 1) % 2 = 1 := by omega
    have hmul : ((a - 1) % 2) * ((b - 1) % 2) % 2 = 1 := by
      simpa [Nat.mul_mod] using hodd
    rcases Nat.mod_two_eq_zero_or_one (a - 1) with ha0 | ha1
    · rw [ha0] at hmul; norm_num at hmul
    rcases Nat.mod_two_eq_zero_or_one (b - 1) with hb0 | hb1
    · rw [hb0] at hmul; norm_num at hmul
    constructor
    · rw [Nat.even_iff]; omega
    · rw [Nat.even_iff]; omega
  · rintro ⟨hea, heb⟩
    rw [Nat.even_iff] at hea heb
    have hodd : (a - 1) * (b - 1) % 2 = 1 := by
      rw [Nat.mul_mod]
      have ha1 : (a - 1) % 2 = 1 := by omega
      have hb1 : (b - 1) % 2 = 1 := by omega
      rw [ha1, hb1]
    omega

/-! ### 3. Ponte com circunferências diagonais e separação estrita (Achado 3) -/

/-- Identidade algébrica exata `2R² = 4n + k₁² + k₂²` conectando o raio diagonal
    aos comprimentos de corda `k₁ = b - a` e `k₂ = d - c`. -/
theorem diagCircle_two_mul_r2_eq (n a b c d : ℝ) (hab : a * b = n) (hcd : c * d = n) :
    (a + b) ^ 2 + (c + d) ^ 2 - 4 * n = 4 * n + (b - a) ^ 2 + (d - c) ^ 2 := by
  nlinarith

/-- Separação estrita das circunferências externas (Achado 3): para dois pares
    internos distintos (`2 ≤ a₁`, `3 ≤ a₂`, com `aᵢ ≤ bᵢ` e `aᵢ bᵢ = n`), a soma
    `k₁² + k₂²` é estritamente menor do que `(n - 1)²`. Consequentemente, para
    todo natural `n` com `c(n) ≥ 3` pares canônicos, toda circunferência que usa
    a corda externa `(1, n)` tem raio estritamente maior do que toda circunferência
    puramente interna. -/
theorem outer_circle_strictly_larger_than_internal (n a₁ b₁ a₂ b₂ : ℝ)
    (ha₁ : 2 ≤ a₁) (hb₁ : a₁ ≤ b₁) (hab₁ : a₁ * b₁ = n)
    (ha₂ : 3 ≤ a₂) (hb₂ : a₂ ≤ b₂) (hab₂ : a₂ * b₂ = n) :
    (b₁ - a₁) ^ 2 + (b₂ - a₂) ^ 2 < (n - 1) ^ 2 := by
  have hn9 : 9 ≤ n := by nlinarith
  have hk1_nonneg : 0 ≤ b₁ - a₁ := by linarith
  have hk2_nonneg : 0 ≤ b₂ - a₂ := by linarith
  have hb1_le : b₁ ≤ n / 2 := by
    have : 2 * b₁ ≤ a₁ * b₁ := by nlinarith
    linarith
  have hb2_le : b₂ ≤ n / 3 := by
    have : 3 * b₂ ≤ a₂ * b₂ := by nlinarith
    linarith
  have hk1_le : b₁ - a₁ ≤ n / 2 - 2 := by linarith
  have hk2_le : b₂ - a₂ ≤ n / 3 - 3 := by linarith
  have hsq1 : (b₁ - a₁) ^ 2 ≤ (n / 2 - 2) ^ 2 := by nlinarith
  have hsq2 : (b₂ - a₂) ^ 2 ≤ (n / 3 - 3) ^ 2 := by nlinarith
  nlinarith

/-! ### 4. Segunda diferença de `R²` e momento de ordem 2 para `ζ(2)` (Issue #88) -/

/-- Quadrado do raio da circunferência diagonal para camadas fixas `a, b` em `x`. -/
noncomputable def diagR2 (a b x : ℝ) : ℝ :=
  ((a + x / a) ^ 2 + (b + x / b) ^ 2 - 4 * x) / 2

/-- Forma quadrática fechada: o termo linear `-4x` cancela-se identicamente. -/
theorem diagR2_closed_form {a b x : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) :
    diagR2 a b x = (a ^ 2 + b ^ 2) / 2 + x ^ 2 / 2 * (1 / a ^ 2 + 1 / b ^ 2) := by
  unfold diagR2
  field_simp [ha, hb]
  ring

/-- Primeira diferença dividida de `R_{ab}(x)²` com passo `h ≠ 0`. -/
theorem diagR2_first_diff {a b x h : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hh : h ≠ 0) :
    (diagR2 a b (x + h) - diagR2 a b x) / h = (x + h / 2) * (1 / a ^ 2 + 1 / b ^ 2) := by
  rw [diagR2_closed_form ha hb, diagR2_closed_form ha hb]
  field_simp [ha, hb, hh]
  ring

/-- Segunda diferença dividida de `R_{ab}(x)²`: recupera exatamente `a⁻² + b⁻²`,
    independente de `x` e do passo `h ≠ 0`. -/
theorem diagR2_second_diff {a b x h : ℝ} (ha : a ≠ 0) (hb : b ≠ 0) (hh : h ≠ 0) :
    (diagR2 a b (x + 2 * h) - 2 * diagR2 a b (x + h) + diagR2 a b x) / h ^ 2 =
      1 / a ^ 2 + 1 / b ^ 2 := by
  rw [diagR2_closed_form ha hb, diagR2_closed_form ha hb, diagR2_closed_form ha hb]
  field_simp [ha, hb, hh]
  ring

/-- Identidade combinatória finita: a soma de `a⁻² + b⁻²` sobre todos os pares
    `1 ≤ a < b ≤ m` vale exatamente `(m - 1) ∑_{a=1}^m a⁻²`. -/
theorem pair_sum_inv_sq_eq (m : ℕ) :
    (∑ a ∈ Finset.Icc 1 m, ∑ b ∈ Finset.Icc (a + 1) m,
      ((1 : ℝ) / (a : ℝ) ^ 2 + 1 / (b : ℝ) ^ 2)) =
      ((m : ℝ) - 1) * ∑ a ∈ Finset.Icc 1 m, (1 : ℝ) / (a : ℝ) ^ 2 := by
  induction m with
  | zero =>
    simp
  | succ k ih =>
    have hsplit : ∀ a ∈ Finset.Icc 1 k,
        (∑ b ∈ Finset.Icc (a + 1) (k + 1), ((1 : ℝ) / (a : ℝ) ^ 2 + 1 / (b : ℝ) ^ 2)) =
        (∑ b ∈ Finset.Icc (a + 1) k, ((1 : ℝ) / (a : ℝ) ^ 2 + 1 / (b : ℝ) ^ 2)) +
        ((1 : ℝ) / (a : ℝ) ^ 2 + 1 / ((k + 1 : ℕ) : ℝ) ^ 2) := by
      intro a ha
      have hle : a + 1 ≤ k + 1 := by
        have := (Finset.mem_Icc.mp ha).2
        omega
      have hsub : Finset.Icc (a + 1) (k + 1) = insert (k + 1) (Finset.Icc (a + 1) k) := by
        ext x
        simp only [Finset.mem_Icc, Finset.mem_insert]
        omega
      have hnotmem : k + 1 ∉ Finset.Icc (a + 1) k := by
        simp only [Finset.mem_Icc]
        omega
      rw [hsub, Finset.sum_insert hnotmem, add_comm]
    have hIcc_succ : Finset.Icc 1 (k + 1) = insert (k + 1) (Finset.Icc 1 k) := by
      ext x
      simp only [Finset.mem_Icc, Finset.mem_insert]
      omega
    have hk_notmem : k + 1 ∉ Finset.Icc 1 k := by
      simp only [Finset.mem_Icc]
      omega
    rw [hIcc_succ, Finset.sum_insert hk_notmem]
    have hempty : Finset.Icc (k + 1 + 1) (k + 1) = ∅ := by
      ext x
      simp only [Finset.mem_Icc, Finset.not_mem_empty, iff_false]
      omega
    rw [hempty, Finset.sum_empty, zero_add]
    rw [Finset.sum_congr rfl hsplit, Finset.sum_add_distrib, ih]
    rw [Finset.sum_add_distrib, Finset.sum_const, Nat.card_Icc]
    have hcard : k + 1 - 1 = k := by omega
    rw [hcard, nsmul_eq_mul, Finset.sum_insert hk_notmem]
    push_cast
    ring

/-- Soma linear pela camada exterior `a = 1`: `1 + ∑_{b=2}^m (Q_{1,b} - 1) = ∑_{a=1}^m a⁻²`. -/
theorem linear_outer_sum_inv_sq_eq (m : ℕ) (hm : 1 ≤ m) :
    (1 : ℝ) + ∑ b ∈ Finset.Icc 2 m, (((1 : ℝ) / (1 : ℝ) ^ 2 + 1 / (b : ℝ) ^ 2) - 1) =
      ∑ a ∈ Finset.Icc 1 m, (1 : ℝ) / (a : ℝ) ^ 2 := by
  have hIcc : Finset.Icc 1 m = insert 1 (Finset.Icc 2 m) := by
    ext x
    simp only [Finset.mem_Icc, Finset.mem_insert]
    omega
  have h1not : (1 : ℕ) ∉ Finset.Icc 2 m := by
    simp only [Finset.mem_Icc]
    omega
  rw [hIcc, Finset.sum_insert h1not]
  have hterm : ∀ b ∈ Finset.Icc 2 m,
      (((1 : ℝ) / (1 : ℝ) ^ 2 + 1 / (b : ℝ) ^ 2) - 1) = (1 : ℝ) / (b : ℝ) ^ 2 := by
    intro b _
    ring
  rw [Finset.sum_congr rfl hterm]
  norm_num

/-! ### 5. Contraexemplos adversariais formalizados (Achados 1 e 4A) -/

/-- Achado Adversarial 1: para `n = 4` e `a = 6/5` (não inteiro), temos `b = 10/3`,
    `k = 32/15` e `r₋ = 4 - 1 - 32/15 = 13/15 ∈ (0, 1)`, situando `V(r₋)` sobre o
    primeiro cateto vertical `x = 1` com deslocamento diagonal estritamente negativo
    `s = 1 - 6/5 = -1/5 < 0`. -/
theorem non_integer_negative_shift_witness :
    let n : ℝ := 4
    let a : ℝ := 6 / 5
    let b : ℝ := n / a
    let rMinus : ℝ := (n - 1) - (b - a)
    (0 < rMinus ∧ rMinus < 1) ∧ (1 - a = -1 / 5) ∧ (1 - a < 0) := by
  norm_num

/-- Achado Adversarial 4A: acompanhar o menor círculo diagonal inteiro em
    `x = 16, 20, 24` (`h = 4`, corte fixo `m = 4`) troca o par `(2, 4)` pelo par
    `(3, 4)` em `x = 24`, gerando segunda diferença negativa `-65/32` em vez de `5/16`. -/
theorem rank_swap_counterexample_16_20_24 :
    (diagR2 3 4 24 - 2 * diagR2 2 4 20 + diagR2 2 4 16) / (4 : ℝ) ^ 2 = -65 / 32 ∧
    (diagR2 2 4 24 - 2 * diagR2 2 4 20 + diagR2 2 4 16) / (4 : ℝ) ^ 2 = 5 / 16 := by
  unfold diagR2
  norm_num

end PrimeLab.Geometry
