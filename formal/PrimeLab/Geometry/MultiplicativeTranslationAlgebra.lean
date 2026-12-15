import Mathlib.NumberTheory.ArithmeticFunction
import Mathlib.NumberTheory.VonMangoldt
import Mathlib.Analysis.SpecialFunctions.Pow.Complex
import Mathlib.Analysis.SpecialFunctions.Log.Basic
import Mathlib.Tactic

/-!
# PrimeLab.Geometry.MultiplicativeTranslationAlgebra

Formalização algébrica em Lean 4 da arquitetura de operadores de translação
multiplicativa e estabilidade espectral de `INV-0009` Parte X (`REV-0012` / `SES-0026`).

## Conteúdo formalizado (zero `sorry`, zero axiomas customizados)

1. `shiftOp_add` e `shiftOp_comm`: lei de grupo comutativo das translações `U(α)f(t) = f(t - α)`.
2. `deltaOp_exp_half_eq_zero`: `Δ_q (e^{t/2}) = 0` para todo `q > 0` (`Δ_q = I - √q U(log q)`).
3. `deltaOp_sq_t_exp_half_eq_zero`: `Δ_q^2 (t e^{t/2}) = 0` para todo `q > 0` (eliminação do polo duplo em `s = 1`).
4. `dirichletTrans_causal`: preservação de causalidade (`f t = 0` para `t < 0`).
5. `dirichletTrans_comp`: homomorfismo de anel `T_a ∘ T_b = T_{a * b}` (convolução de Dirichlet) em funções causais.
6. `dirichletTrans_comm_shift` e `dirichletTrans_comm_deltaOp`: comutatividade entre `T_a`, `U(α)` (`α ≥ 0`) e `Δ_q` (`q ≥ 1`).
7. `identity3_S_eq_T1_P`: identidade exata (3) `S(t) = ∑ n^{-1/2} P(t - log n)` via `1 * Λ = log`.
8. `identity6_Hq_eq_Tmu_Jq`: identidade exata (6) `H_q(t) = ∑ μ(n) n^{-1/2} J_q(t - log n)` via `μ * 1 = δ_1`.
9. `deltaOp_sq_multiplier_ne_zero`: `(1 - q^{1 - s})^2 ≠ 0` para todo `q > 1` e `Re(s) < 1` (nenhum zero na faixa crítica é anulado por `Δ_q^2`).
10. `deltaOp_sq_decay_bound`: transferência explícita de decaimento exponencial através de `Δ_q^2`.
11. `prime_axis_energy_step` e `prime_axis_zero_corr_bound`: lei exata de energia por passo de eixo primo e cota `(1 + p⁻¹)` sob autocorrelação não negativa.
-/

namespace PrimeLab.Geometry

open scoped BigOperators
open ArithmeticFunction

/-- Operador de translação à direita `(U(α) f)(t) = f(t - α)`. -/
def shiftOp (α : ℝ) (f : ℝ → ℝ) (t : ℝ) : ℝ :=
  f (t - α)

/-- Operador de diferença multiplicativa `Δ_q = I - √q U(log q)`. -/
noncomputable def deltaOp (q : ℝ) (f : ℝ → ℝ) (t : ℝ) : ℝ :=
  f t - Real.sqrt q * shiftOp (Real.log q) f t

/-- Convolução de Dirichlet clássica sobre funções aritméticas `ℕ → ℝ`. -/
def dirConv (a b : ℕ → ℝ) (n : ℕ) : ℝ :=
  ∑ d ∈ n.divisors, a d * b (n / d)

/-- Operador de translação ponderado causal:
    `(T_a f)(t) = ∑_{1 ≤ n ≤ ⌊exp t⌋} (a(n) / √n) f(t - log n)`. -/
noncomputable def dirichletTrans (a : ℕ → ℝ) (f : ℝ → ℝ) (t : ℝ) : ℝ :=
  ∑ n ∈ Finset.Icc 1 (Nat.floor (Real.exp t)),
    (a n / Real.sqrt (n : ℝ)) * shiftOp (Real.log (n : ℝ)) f t

/-! ### 1. Grupo de translações e aniquilação por `Δ_q` e `Δ_q^2` -/

theorem shiftOp_add (α β : ℝ) (f : ℝ → ℝ) (t : ℝ) :
    shiftOp α (shiftOp β f) t = shiftOp (α + β) f t := by
  simp only [shiftOp]
  ring_nf

theorem shiftOp_comm (α β : ℝ) (f : ℝ → ℝ) (t : ℝ) :
    shiftOp α (shiftOp β f) t = shiftOp β (shiftOp α f) t := by
  simp only [shiftOp]
  ring_nf

private lemma exp_half_log_eq_sqrt {q : ℝ} (hq : 0 < q) :
    Real.exp (Real.log q / 2) = Real.sqrt q := by
  have h1 : Real.exp (Real.log q / 2) ^ 2 = q := by
    rw [sq, ← Real.exp_add]
    have hadd : Real.log q / 2 + Real.log q / 2 = Real.log q := by ring
    rw [hadd, Real.exp_log hq]
  have hpos : 0 ≤ Real.exp (Real.log q / 2) := le_of_lt (Real.exp_pos _)
  rw [← Real.sqrt_sq hpos, h1]

/-- `Δ_q` aniquila exatamente o modo principal `e^{t/2}` (`s = 1`) para todo `q > 0`. -/
theorem deltaOp_exp_half_eq_zero {q : ℝ} (hq : 0 < q) (t : ℝ) :
    deltaOp q (fun u => Real.exp (u / 2)) t = 0 := by
  unfold deltaOp shiftOp
  dsimp only
  have hsub : (t - Real.log q) / 2 = t / 2 - Real.log q / 2 := by ring
  rw [hsub, Real.exp_sub, exp_half_log_eq_sqrt hq]
  have hsq_ne : Real.sqrt q ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hq)
  field_simp [hsq_ne]

/-- `Δ_q^2` aniquila exatamente o modo logarítmico `t e^{t/2}` (polo duplo de `-ζ'(s)` em `s = 1`). -/
theorem deltaOp_sq_t_exp_half_eq_zero {q : ℝ} (hq : 0 < q) (t : ℝ) :
    deltaOp q (deltaOp q (fun u => u * Real.exp (u / 2))) t = 0 := by
  have hstep :
      deltaOp q (fun u => u * Real.exp (u / 2)) =
        fun u => Real.log q * Real.exp (u / 2) := by
    funext u
    unfold deltaOp shiftOp
    dsimp only
    have hsub : (u - Real.log q) / 2 = u / 2 - Real.log q / 2 := by ring
    rw [hsub, Real.exp_sub, exp_half_log_eq_sqrt hq]
    have hsq_ne : Real.sqrt q ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr hq)
    field_simp [hsq_ne]
    ring
  rw [hstep]
  unfold deltaOp shiftOp
  have h0 := deltaOp_exp_half_eq_zero hq t
  unfold deltaOp shiftOp at h0
  calc
    Real.log q * Real.exp (t / 2) - Real.sqrt q * (Real.log q * Real.exp ((t - Real.log q) / 2))
        = Real.log q * (Real.exp (t / 2) - Real.sqrt q * Real.exp ((t - Real.log q) / 2)) := by ring
    _ = Real.log q * 0 := by rw [h0]
    _ = 0 := mul_zero _

/-! ### 2. Homomorfismo de convolução de Dirichlet e identidades (1)–(6) -/

/-- Causalidade: se `f` se anula em `(-∞, 0)`, então `T_a f` também se anula em `(-∞, 0)`. -/
theorem dirichletTrans_causal (a : ℕ → ℝ) (f : ℝ → ℝ) {t : ℝ} (ht : t < 0) :
    dirichletTrans a f t = 0 := by
  unfold dirichletTrans
  have hexp : Real.exp t < 1 := Real.exp_lt_one_iff.mpr ht
  have hfl : Nat.floor (Real.exp t) = 0 := Nat.floor_eq_zero.mpr hexp
  rw [hfl]
  simp

private lemma le_floor_exp_sub_log_iff {m k : ℕ} (hm : 1 ≤ m) (t : ℝ) :
    k ≤ Nat.floor (Real.exp (t - Real.log (m : ℝ))) ↔ m * k ≤ Nat.floor (Real.exp t) := by
  have hm_pos : (0 : ℝ) < (m : ℝ) := by exact_mod_cast (lt_of_lt_of_le Nat.zero_lt_one hm)
  have hexp_pos : 0 ≤ Real.exp (t - Real.log (m : ℝ)) := le_of_lt (Real.exp_pos _)
  have hexp_t_pos : 0 ≤ Real.exp t := le_of_lt (Real.exp_pos _)
  rw [Nat.le_floor_iff hexp_pos, Nat.le_floor_iff hexp_t_pos, Real.exp_sub, Real.exp_log hm_pos]
  rw [le_div_iff₀ hm_pos]
  push_cast
  constructor <;> intro h <;> linarith

/-- Homomorfismo exato de convolução de Dirichlet sobre funções causais:
    `T_a (T_b f) = T_{a * b} f`. -/
theorem dirichletTrans_comp (a b : ℕ → ℝ) (f : ℝ → ℝ) (t : ℝ) :
    dirichletTrans a (dirichletTrans b f) t = dirichletTrans (dirConv a b) f t := by
  unfold dirichletTrans dirConv shiftOp
  set N := Nat.floor (Real.exp t) with hN_def
  -- Expande o lado esquerdo como soma dupla sobre pares `(m, k)` com `1 ≤ m`, `1 ≤ k`, `m * k ≤ N`
  have hlhs :
      ∑ m ∈ Finset.Icc 1 N,
        (a m / Real.sqrt (m : ℝ)) *
          (∑ k ∈ Finset.Icc 1 (Nat.floor (Real.exp (t - Real.log (m : ℝ)))),
            (b k / Real.sqrt (k : ℝ)) * f (t - Real.log (m : ℝ) - Real.log (k : ℝ))) =
      ∑ p ∈ (Finset.Icc 1 N ×ˢ Finset.Icc 1 N).filter (fun p => p.1 * p.2 ≤ N),
        (a p.1 * b p.2 / Real.sqrt ((p.1 * p.2 : ℕ) : ℝ)) * f (t - Real.log ((p.1 * p.2 : ℕ) : ℝ)) := by
    rw [Finset.sum_filter, Finset.sum_product]
    refine Finset.sum_congr rfl fun m hm => ?_
    have hm1 : 1 ≤ m := (Finset.mem_Icc.mp hm).1
    have hm_ne : (m : ℝ) ≠ 0 := by exact_mod_cast (Nat.pos_of_ne_zero (by omega)).ne'
    rw [Finset.mul_sum]
    have hsub :
        Finset.Icc 1 (Nat.floor (Real.exp (t - Real.log (m : ℝ)))) ⊆ Finset.Icc 1 N := by
      intro k hk
      rcases Finset.mem_Icc.mp hk with ⟨hk1, hk2⟩
      refine Finset.mem_Icc.mpr ⟨hk1, ?_⟩
      have hmk : m * k ≤ N := (le_floor_exp_sub_log_iff hm1 t).mp hk2
      exact le_trans (Nat.le_mul_of_pos_left k (by omega)) hmk
    rw [← Finset.sum_subset hsub]
    · refine Finset.sum_congr rfl fun k hk => ?_
      rcases Finset.mem_Icc.mp hk with ⟨hk1, hk2⟩
      have hmk : m * k ≤ N := (le_floor_exp_sub_log_iff hm1 t).mp hk2
      have hk_ne : (k : ℝ) ≠ 0 := by exact_mod_cast (Nat.pos_of_ne_zero (by omega)).ne'
      simp only [hmk, ite_true]
      have hlog : Real.log ((m * k : ℕ) : ℝ) = Real.log (m : ℝ) + Real.log (k : ℝ) := by
        push_cast
        exact Real.log_mul hm_ne hk_ne
      have hsqrt : Real.sqrt ((m * k : ℕ) : ℝ) = Real.sqrt (m : ℝ) * Real.sqrt (k : ℝ) := by
        push_cast
        exact Real.sqrt_mul (Nat.cast_nonneg m) (k : ℝ)
      rw [hlog, hsqrt]
      have harg : t - Real.log (m : ℝ) - Real.log (k : ℝ) = t - (Real.log (m : ℝ) + Real.log (k : ℝ)) := by
        ring
      rw [harg]
      ring
    · intro k hk hknot
      rcases Finset.mem_Icc.mp hk with ⟨hk1, _⟩
      have hnot : ¬ m * k ≤ N := by
        intro hmk
        apply hknot
        exact Finset.mem_Icc.mpr ⟨hk1, (le_floor_exp_sub_log_iff hm1 t).mpr hmk⟩
      simp [hnot]
  rw [hlhs]
  -- Reagrupa o lado direito por `n = p.1 * p.2 ∈ Icc 1 N` usando `Finset.sum_fiberwise_of_maps_to`
  have hmaps :
      ∀ p ∈ (Finset.Icc 1 N ×ˢ Finset.Icc 1 N).filter (fun p => p.1 * p.2 ≤ N),
        p.1 * p.2 ∈ Finset.Icc 1 N := by
    intro p hp
    rcases Finset.mem_filter.mp hp with ⟨hprod, hle⟩
    rcases Finset.mem_product.mp hprod with ⟨hp1, hp2⟩
    have h1 : 1 ≤ p.1 := (Finset.mem_Icc.mp hp1).1
    have h2 : 1 ≤ p.2 := (Finset.mem_Icc.mp hp2).1
    exact Finset.mem_Icc.mpr ⟨Nat.mul_pos (by omega) (by omega), hle⟩
  rw [← Finset.sum_fiberwise_of_maps_to hmaps]
  refine Finset.sum_congr rfl fun n hn => ?_
  rcases Finset.mem_Icc.mp hn with ⟨hn1, hnN⟩
  rw [Finset.sum_div, Finset.sum_mul]
  refine Finset.sum_bij (fun p _ => p.1) ?_ ?_ ?_ ?_
  · intro p hp
    rcases Finset.mem_filter.mp hp with ⟨hp', hmul⟩
    exact Nat.mem_divisors.mpr ⟨⟨p.2, hmul.symm⟩, by omega⟩
  · intro p1 hp1 p2 hp2 heq
    rcases Finset.mem_filter.mp hp1 with ⟨_, hmul1⟩
    rcases Finset.mem_filter.mp hp2 with ⟨_, hmul2⟩
    have hp1_pos : 0 < p1.1 := by
      rcases Finset.mem_filter.mp hp1 with ⟨h1, _⟩
      rcases Finset.mem_filter.mp h1 with ⟨h1', _⟩
      exact (Finset.mem_Icc.mp (Finset.mem_product.mp h1').1).1
    dsimp only at heq
    have h2eq : p1.2 = p2.2 := by
      have hmul : p1.1 * p1.2 = p1.1 * p2.2 := by
        calc
          p1.1 * p1.2 = n := hmul1
          _ = p2.1 * p2.2 := hmul2.symm
          _ = p1.1 * p2.2 := by rw [heq]
      exact Nat.eq_of_mul_eq_mul_left hp1_pos hmul
    exact Prod.ext heq h2eq
  · intro d hd
    rcases Nat.mem_divisors.mp hd with ⟨hdvd, hnne⟩
    refine ⟨(d, n / d), ?_, rfl⟩
    have hd_pos : 1 ≤ d := Nat.pos_of_dvd_of_pos hdvd (by omega)
    have hq_pos : 1 ≤ n / d := Nat.div_pos (Nat.le_of_dvd (by omega) hdvd) hd_pos
    have hmul : d * (n / d) = n := Nat.mul_div_cancel' hdvd
    have hd_le : d ≤ N := le_trans (Nat.le_of_dvd (by omega) hdvd) hnN
    have hq_le : n / d ≤ N := le_trans (Nat.div_le_self n d) hnN
    refine Finset.mem_filter.mpr ⟨Finset.mem_filter.mpr ⟨Finset.mem_product.mpr
      ⟨Finset.mem_Icc.mpr ⟨hd_pos, hd_le⟩, Finset.mem_Icc.mpr ⟨hq_pos, hq_le⟩⟩,
      by rw [hmul]; exact hnN⟩, hmul⟩
  · intro p hp
    rcases Finset.mem_filter.mp hp with ⟨hp', hmul⟩
    have hp1_pos : 0 < p.1 := by
      rcases Finset.mem_filter.mp hp' with ⟨h1', _⟩
      exact (Finset.mem_Icc.mp (Finset.mem_product.mp h1').1).1
    have hdiv : n / p.1 = p.2 := by
      rw [← hmul, Nat.mul_div_cancel_left p.2 hp1_pos]
    rw [hmul, hdiv]

/-- Comutatividade de `T_a` com deslocamento causal `U(α)` (`α ≥ 0`) em funções causais. -/
theorem dirichletTrans_comm_shift (a : ℕ → ℝ) (f : ℝ → ℝ) (hf : ∀ u < 0, f u = 0)
    {α : ℝ} (hα : 0 ≤ α) (t : ℝ) :
    dirichletTrans a (shiftOp α f) t = shiftOp α (dirichletTrans a f) t := by
  unfold dirichletTrans shiftOp
  have hexp_le : Real.exp (t - α) ≤ Real.exp t := Real.exp_le_exp.mpr (by linarith)
  have hfl_le : Nat.floor (Real.exp (t - α)) ≤ Nat.floor (Real.exp t) :=
    Nat.floor_mono hexp_le
  have hsub : Finset.Icc 1 (Nat.floor (Real.exp (t - α))) ⊆ Finset.Icc 1 (Nat.floor (Real.exp t)) :=
    Finset.Icc_subset_Icc_right hfl_le
  rw [← Finset.sum_subset hsub]
  · refine Finset.sum_congr rfl fun n _ => ?_
    have harg : t - Real.log (n : ℝ) - α = t - α - Real.log (n : ℝ) := by ring
    rw [harg]
  · intro n hn hnot
    rcases Finset.mem_Icc.mp hn with ⟨hn1, _⟩
    have hgt : Nat.floor (Real.exp (t - α)) < n := by
      by_contra hle
      push_neg at hle
      exact hnot (Finset.mem_Icc.mpr ⟨hn1, hle⟩)
    have hlt_real : Real.exp (t - α) < (n : ℝ) := (Nat.floor_lt (le_of_lt (Real.exp_pos _))).mp hgt
    have hn_pos : (0 : ℝ) < (n : ℝ) := by exact_mod_cast (lt_of_lt_of_le Nat.zero_lt_one hn1)
    have hlog_gt : t - α < Real.log (n : ℝ) := by
      have := Real.log_lt_log (Real.exp_pos (t - α)) hlt_real
      rwa [Real.log_exp] at this
    have hneg : t - Real.log (n : ℝ) - α < 0 := by linarith
    rw [hf _ hneg, mul_zero]

/-- Comutatividade de `T_a` com `Δ_q` (`q ≥ 1`) em funções causais. -/
theorem dirichletTrans_comm_deltaOp (a : ℕ → ℝ) (f : ℝ → ℝ) (hf : ∀ u < 0, f u = 0)
    {q : ℝ} (hq : 1 ≤ q) (t : ℝ) :
    dirichletTrans a (deltaOp q f) t = deltaOp q (dirichletTrans a f) t := by
  have hlog : 0 ≤ Real.log q := Real.log_nonneg hq
  have hcomm := dirichletTrans_comm_shift a f hf hlog t
  unfold deltaOp
  calc
    dirichletTrans a (fun u => f u - Real.sqrt q * shiftOp (Real.log q) f u) t
        = dirichletTrans a f t - Real.sqrt q * dirichletTrans a (shiftOp (Real.log q) f) t := by
          unfold dirichletTrans shiftOp
          rw [Finset.mul_sum, ← Finset.sum_sub_distrib]
          refine Finset.sum_congr rfl fun n _ => by ring
    _ = dirichletTrans a f t - Real.sqrt q * shiftOp (Real.log q) (dirichletTrans a f) t := by
          rw [hcomm]

/-- Identidade (3) da Parte X formalizada: `S(t) = (T_1 P)(t)` para toda janela `C`. -/
theorem identity3_S_eq_T1_P (C : ℝ → ℝ) (t : ℝ) :
    dirichletTrans (fun _ => (1 : ℝ)) (dirichletTrans (fun n => (Λ n : ℝ)) C) t =
      dirichletTrans (fun n => Real.log (n : ℝ)) C t := by
  rw [dirichletTrans_comp]
  unfold dirichletTrans dirConv
  refine Finset.sum_congr rfl fun n hn => ?_
  have hn0 : n ≠ 0 := by
    have := (Finset.mem_Icc.mp hn).1
    omega
  have hconv : (∑ d ∈ n.divisors, (1 : ℝ) * (Λ (n / d) : ℝ)) = Real.log (n : ℝ) := by
    simp only [one_mul]
    have hbij : ∑ d ∈ n.divisors, (Λ (n / d) : ℝ) = ∑ d ∈ n.divisors, (Λ d : ℝ) := by
      refine Finset.sum_bij (fun d _ => n / d) ?_ ?_ ?_ ?_
      · intro d hd
        exact Nat.mem_divisors.mpr ⟨Nat.div_dvd_of_dvd (Nat.dvd_of_mem_divisors hd), hn0⟩
      · intro d1 hd1 d2 hd2 hdiv
        dsimp only at hdiv
        have h1 := Nat.mul_div_cancel' (Nat.dvd_of_mem_divisors hd1)
        have h2 := Nat.mul_div_cancel' (Nat.dvd_of_mem_divisors hd2)
        have hpos : 0 < n / d1 := Nat.div_pos (Nat.le_of_dvd (Nat.pos_of_ne_zero hn0) (Nat.dvd_of_mem_divisors hd1))
          (Nat.pos_of_dvd_of_pos (Nat.dvd_of_mem_divisors hd1) (Nat.pos_of_ne_zero hn0))
        have hmul : d1 * (n / d1) = d2 * (n / d1) := by rw [h1, hdiv, h2]
        exact Nat.eq_of_mul_eq_mul_right hpos hmul
      · intro d hd
        refine ⟨n / d, Nat.mem_divisors.mpr ⟨Nat.div_dvd_of_dvd (Nat.dvd_of_mem_divisors hd), hn0⟩, ?_⟩
        exact Nat.div_div_self (Nat.dvd_of_mem_divisors hd) hn0
      · intro _ _
        rfl
    rw [hbij]
    exact ArithmeticFunction.vonMangoldt_sum
  rw [hconv]

/-- Identidade (6) da Parte X formalizada: `H_q(t) = (T_μ J_q)(t)` para toda janela `C`
    e todo `q ≥ 1`. -/
theorem identity6_Hq_eq_Tmu_Jq (C : ℝ → ℝ) {q : ℝ} (hq : 1 ≤ q) (t : ℝ) :
    dirichletTrans (fun n => (μ n : ℝ))
      (deltaOp q (deltaOp q (dirichletTrans (fun n => Real.log (n : ℝ)) C))) t =
      deltaOp q (deltaOp q (dirichletTrans (fun n => (Λ n : ℝ)) C)) t := by
  have hlog : 0 ≤ Real.log q := Real.log_nonneg hq
  have hS_causal : ∀ u < 0, dirichletTrans (fun n => Real.log (n : ℝ)) C u = 0 :=
    fun _ hu => dirichletTrans_causal _ _ hu
  have hdS_causal : ∀ u < 0, deltaOp q (dirichletTrans (fun n => Real.log (n : ℝ)) C) u = 0 := by
    intro u hu
    unfold deltaOp shiftOp
    rw [hS_causal u hu, hS_causal (u - Real.log q) (by linarith), mul_zero, sub_zero]
  rw [dirichletTrans_comm_deltaOp _ _ hdS_causal hq t]
  have hcomm1 :
      dirichletTrans (fun n => (μ n : ℝ))
        (deltaOp q (dirichletTrans (fun n => Real.log (n : ℝ)) C)) =
      deltaOp q (dirichletTrans (fun n => (μ n : ℝ))
        (dirichletTrans (fun n => Real.log (n : ℝ)) C)) := by
    funext u
    exact dirichletTrans_comm_deltaOp _ _ hS_causal hq u
  rw [hcomm1]
  have hinv :
      dirichletTrans (fun n => (μ n : ℝ)) (dirichletTrans (fun n => Real.log (n : ℝ)) C) =
        dirichletTrans (fun n => (Λ n : ℝ)) C := by
    funext u
    have hS : dirichletTrans (fun n => Real.log (n : ℝ)) C =
        dirichletTrans (fun _ => (1 : ℝ)) (dirichletTrans (fun n => (Λ n : ℝ)) C) := by
      funext v
      exact (identity3_S_eq_T1_P C v).symm
    rw [hS, dirichletTrans_comp]
    have hmu1 : ∀ n, dirConv (fun k => (μ k : ℝ)) (fun _ => (1 : ℝ)) n = if n = 1 then 1 else 0 := by
      intro n
      unfold dirConv
      simp only [mul_one]
      have hint : (∑ d ∈ n.divisors, μ d) = if n = 1 then (1 : ℤ) else 0 := by
        have h := congrArg (fun f : ArithmeticFunction ℤ => f n) ArithmeticFunction.moebius_mul_coe_zeta
        dsimp only at h
        rw [ArithmeticFunction.mul_apply, ArithmeticFunction.one_apply] at h
        have hsum :
            ∑ x ∈ n.divisorsAntidiagonal, μ x.1 * (↑ζ : ArithmeticFunction ℤ) x.2 =
              ∑ d ∈ n.divisors, μ d := by
          rw [Nat.sum_divisorsAntidiagonal (f := fun a b => μ a * (↑ζ : ArithmeticFunction ℤ) b)]
          refine Finset.sum_congr rfl fun d hd => ?_
          rcases Nat.mem_divisors.mp hd with ⟨hdvd, hn0⟩
          have hq_ne : n / d ≠ 0 :=
            Nat.pos_iff_ne_zero.mp (Nat.div_pos (Nat.le_of_dvd (Nat.pos_of_ne_zero hn0) hdvd)
              (Nat.pos_of_dvd_of_pos hdvd (Nat.pos_of_ne_zero hn0)))
          simp [ArithmeticFunction.natCoe_apply, ArithmeticFunction.zeta_apply, hq_ne]
        rwa [hsum] at h
      have hcast : (∑ d ∈ n.divisors, ((μ d : ℤ) : ℝ)) = ((∑ d ∈ n.divisors, μ d : ℤ) : ℝ) :=
        (Int.cast_sum (f := fun d => μ d) n.divisors).symm
      rw [hcast, hint]
      split_ifs <;> simp
    unfold dirichletTrans shiftOp
    by_cases hu : u < 0
    · have hexp : Real.exp u < 1 := Real.exp_lt_one_iff.mpr hu
      have hfl : Nat.floor (Real.exp u) = 0 := Nat.floor_eq_zero.mpr hexp
      rw [hfl]
      simp [dirichletTrans_causal _ _ hu]
    · push_neg at hu
      have h1mem : 1 ∈ Finset.Icc 1 (Nat.floor (Real.exp u)) := by
        refine Finset.mem_Icc.mpr ⟨le_rfl, ?_⟩
        rw [Nat.le_floor_iff (le_of_lt (Real.exp_pos _))]
        simpa using Real.one_le_exp hu
      rw [Finset.sum_eq_single 1]
      · simp [hmu1, Real.log_one, Real.sqrt_one]
      · intro n _ hne
        simp [hmu1, hne]
      · intro hnot
        exact absurd h1mem hnot
  rw [hinv]

/-! ### 3. Não-anulamento de `(1 - q^{1 - s})^2` na faixa crítica e transferência de decaimento -/

/-- Para `q > 1` e `Re(s) < 1`, o multiplicador `(1 - q^{1 - s})^2` de `Δ_q^2` nunca se anula:
    nenhum zero não trivial `ρ` de `ζ(s)` na faixa crítica pode ser mascarado por `Δ_q^2`. -/
theorem deltaOp_sq_multiplier_ne_zero {q : ℝ} (hq : 1 < q) {s : ℂ} (hs : s.re < 1) :
    (1 - (q : ℂ) ^ (1 - s)) ^ 2 ≠ 0 := by
  have hq0 : 0 < q := lt_trans zero_lt_one hq
  have hnorm : ‖(q : ℂ) ^ (1 - s)‖ = q ^ (1 - s.re) := by
    have hq_ne : (q : ℂ) ≠ 0 := Complex.ofReal_ne_zero.mpr (ne_of_gt hq0)
    rw [Complex.cpow_def_of_ne_zero hq_ne, Complex.norm_eq_abs, Complex.abs_exp, Real.rpow_def_of_pos hq0]
    have hlog : Complex.log (q : ℂ) = (Real.log q : ℂ) := (Complex.ofReal_log (le_of_lt hq0)).symm
    rw [hlog]
    have hre : ((Real.log q : ℂ) * (1 - s)).re = Real.log q * (1 - s.re) := by
      simp [Complex.mul_re]
    rw [hre]
  have hgt : 1 < q ^ (1 - s.re) := Real.one_lt_rpow hq (by linarith)
  have hne : (q : ℂ) ^ (1 - s) ≠ 1 := by
    intro heq
    have : ‖(q : ℂ) ^ (1 - s)‖ = 1 := by rw [heq, norm_one]
    linarith
  exact pow_ne_zero 2 (sub_ne_zero.mpr hne.symm)

/-- Transferência explícita de decaimento exponencial através de `Δ_q^2`:
    se `|R(u)| ≤ K e^{-α u}` globalmente, então `|(Δ_q^2 R)(t)| ≤ K (1 + q^{1/2 + α})^2 e^{-α t}`. -/
theorem deltaOp_sq_decay_bound {q α K : ℝ} (hq : 0 < q)
    (R : ℝ → ℝ) (hR : ∀ u, |R u| ≤ K * Real.exp (-α * u)) (t : ℝ) :
    |deltaOp q (deltaOp q R) t| ≤
      K * (1 + q ^ ((1 : ℝ) / 2 + α)) ^ 2 * Real.exp (-α * t) := by
  have hΔ2 :
      deltaOp q (deltaOp q R) t =
        R t - 2 * Real.sqrt q * R (t - Real.log q) + q * R (t - 2 * Real.log q) := by
    unfold deltaOp shiftOp
    dsimp only
    have hsq : Real.sqrt q * Real.sqrt q = q := Real.mul_self_sqrt (le_of_lt hq)
    have hsub : t - Real.log q - Real.log q = t - 2 * Real.log q := by ring
    rw [hsub]
    calc
      (R t - Real.sqrt q * R (t - Real.log q)) -
          Real.sqrt q * (R (t - Real.log q) - Real.sqrt q * R (t - 2 * Real.log q))
          = R t - 2 * Real.sqrt q * R (t - Real.log q) +
              (Real.sqrt q * Real.sqrt q) * R (t - 2 * Real.log q) := by ring
      _ = R t - 2 * Real.sqrt q * R (t - Real.log q) + q * R (t - 2 * Real.log q) := by rw [hsq]
  rw [hΔ2]
  have htri :
      |R t - 2 * Real.sqrt q * R (t - Real.log q) + q * R (t - 2 * Real.log q)| ≤
        |R t| + 2 * Real.sqrt q * |R (t - Real.log q)| + q * |R (t - 2 * Real.log q)| := by
    have h1 := abs_add_le (R t - 2 * Real.sqrt q * R (t - Real.log q)) (q * R (t - 2 * Real.log q))
    have h2 := abs_sub (R t) (2 * Real.sqrt q * R (t - Real.log q))
    rw [abs_mul, abs_of_nonneg (mul_nonneg (by norm_num) (Real.sqrt_nonneg q))] at h2
    rw [abs_mul, abs_of_nonneg (le_of_lt hq)] at h1
    linarith
  have he1 : Real.exp (-α * (t - Real.log q)) = q ^ α * Real.exp (-α * t) := by
    have : -α * (t - Real.log q) = α * Real.log q + (-α * t) := by ring
    rw [this, Real.exp_add, Real.rpow_def_of_pos hq]
    ring_nf
  have he2 : Real.exp (-α * (t - 2 * Real.log q)) = (q ^ α) ^ 2 * Real.exp (-α * t) := by
    have : -α * (t - 2 * Real.log q) = (α * Real.log q + α * Real.log q) + (-α * t) := by ring
    rw [this, Real.exp_add, Real.exp_add, Real.rpow_def_of_pos hq]
    ring_nf
  have hqhalf : Real.sqrt q * q ^ α = q ^ ((1 : ℝ) / 2 + α) := by
    rw [Real.sqrt_eq_rpow, ← Real.rpow_add hq]
  have hqfull : q * (q ^ α) ^ 2 = (q ^ ((1 : ℝ) / 2 + α)) ^ 2 := by
    rw [← hqhalf, mul_pow, Real.sq_sqrt (le_of_lt hq)]
  have hb0 := hR t
  have hb1 : 2 * Real.sqrt q * |R (t - Real.log q)| ≤
      2 * Real.sqrt q * (K * (q ^ α * Real.exp (-α * t))) := by
    rw [← he1]
    exact mul_le_mul_of_nonneg_left (hR _) (mul_nonneg (by norm_num) (Real.sqrt_nonneg q))
  have hb2 : q * |R (t - 2 * Real.log q)| ≤ q * (K * ((q ^ α) ^ 2 * Real.exp (-α * t))) := by
    rw [← he2]
    exact mul_le_mul_of_nonneg_left (hR _) (le_of_lt hq)
  calc
    |R t - 2 * Real.sqrt q * R (t - Real.log q) + q * R (t - 2 * Real.log q)|
        ≤ |R t| + 2 * Real.sqrt q * |R (t - Real.log q)| + q * |R (t - 2 * Real.log q)| := htri
    _ ≤ K * Real.exp (-α * t) + 2 * Real.sqrt q * (K * (q ^ α * Real.exp (-α * t))) +
          q * (K * ((q ^ α) ^ 2 * Real.exp (-α * t))) := by linarith
    _ = K * (1 + 2 * (Real.sqrt q * q ^ α) + q * (q ^ α) ^ 2) * Real.exp (-α * t) := by ring
    _ = K * (1 + 2 * q ^ ((1 : ℝ) / 2 + α) + (q ^ ((1 : ℝ) / 2 + α)) ^ 2) * Real.exp (-α * t) := by
          rw [hqhalf, hqfull]
    _ = K * (1 + q ^ ((1 : ℝ) / 2 + α)) ^ 2 * Real.exp (-α * t) := by ring

/-! ### 4. Lei de energia na cascata de eixos primos -/

/-- Identidade exata de passo de energia para o fator de eixo primo `I - p^{-1/2} U(log p)`
    em qualquer quadratura ponderada finita. -/
theorem prime_axis_energy_step {ι : Type*} (s : Finset ι) (w g h : ι → ℝ) {p : ℝ} (hp : 0 < p) :
    ∑ i ∈ s, w i * (g i - (Real.sqrt p)⁻¹ * h i) ^ 2 =
      (∑ i ∈ s, w i * (g i) ^ 2) + p⁻¹ * (∑ i ∈ s, w i * (h i) ^ 2) -
        2 * (Real.sqrt p)⁻¹ * (∑ i ∈ s, w i * g i * h i) := by
  have hsq : ((Real.sqrt p)⁻¹) ^ 2 = p⁻¹ := by
    rw [inv_pow, Real.sq_sqrt (le_of_lt hp)]
  rw [Finset.mul_sum, Finset.mul_sum, ← Finset.sum_add_distrib, ← Finset.sum_sub_distrib]
  refine Finset.sum_congr rfl fun i _ => ?_
  calc
    w i * (g i - (Real.sqrt p)⁻¹ * h i) ^ 2
        = w i * (g i) ^ 2 + ((Real.sqrt p)⁻¹) ^ 2 * (w i * (h i) ^ 2) -
            2 * (Real.sqrt p)⁻¹ * (w i * g i * h i) := by ring
    _ = w i * (g i) ^ 2 + p⁻¹ * (w i * (h i) ^ 2) -
          2 * (Real.sqrt p)⁻¹ * (w i * g i * h i) := by rw [hsq]

/-- Limiar de crescimento polinomial: sob autocorrelação não negativa `∑ w g h ≥ 0` e energia
    deslocada limitada `∑ w h^2 ≤ ∑ w g^2`, cada eixo primo amplifica a energia por no máximo
    `1 + p⁻¹` (cujo produto sobre `p ≤ e^T` cresce apenas polinomialmente como `O(T)`!). -/
theorem prime_axis_zero_corr_bound {ι : Type*} (s : Finset ι) (w g h : ι → ℝ) {p : ℝ} (hp : 0 < p)
    (hcorr : 0 ≤ ∑ i ∈ s, w i * g i * h i)
    (hshift : ∑ i ∈ s, w i * (h i) ^ 2 ≤ ∑ i ∈ s, w i * (g i) ^ 2) :
    ∑ i ∈ s, w i * (g i - (Real.sqrt p)⁻¹ * h i) ^ 2 ≤
      (1 + p⁻¹) * ∑ i ∈ s, w i * (g i) ^ 2 := by
  rw [prime_axis_energy_step s w g h hp]
  have hp_inv : 0 ≤ p⁻¹ := inv_nonneg.mpr (le_of_lt hp)
  have hcross : 0 ≤ 2 * (Real.sqrt p)⁻¹ * (∑ i ∈ s, w i * g i * h i) :=
    mul_nonneg (mul_nonneg (by norm_num) (inv_nonneg.mpr (Real.sqrt_nonneg p))) hcorr
  have h1 : p⁻¹ * (∑ i ∈ s, w i * (h i) ^ 2) ≤ p⁻¹ * (∑ i ∈ s, w i * (g i) ^ 2) :=
    mul_le_mul_of_nonneg_left hshift hp_inv
  linarith

end PrimeLab.Geometry
