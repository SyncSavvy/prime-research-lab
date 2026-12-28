import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Data.Real.Sqrt
import Mathlib.Tactic

/-!
# Intrinsic Arithmetic Geometry & Finite Moment Matrices (`PrimeLab.Geometry.IntrinsicArithmeticGeometry`)

Formalizes the finite algebraic, variance, Gram-matrix, Stieltjes–Hankel moment,
and rational-inversion lemmas supporting `INV-0008` / `REV-0010`:

1. **Weighted variance & negative curvature core:** Exact identity
   `Z * ∑ w_i (x_i - μ)^2 = Z * ∑ w_i x_i^2 - (∑ w_i x_i)^2 ≥ 0`, strict
   positivity when two distinct values carry positive weight, and negativity
   of `-2 * Var / V`.
2. **Curvature subtraction & single-factor identities:** Exact algebraic
   subtraction `-2(L_U + L_w)/(U(1+w)) - (-2 L_U / U) = -2(L_w - w L_U)/(U(1+w))`,
   constant curvature `-4` for a single Euler factor (`L_V = 2 * V`), and the
   quadratic parameter recovery identity for `r > 1`.
3. **Gram & finite Stieltjes–Hankel moment matrices:** Exact sum-of-squares
   representation and positive semidefiniteness of Gram matrices, Hankel
   matrices `H_r = (m_{i+j})`, shifted Stieltjes–Hankel matrices
   `H'_r = (m_{i+j+1})`, and the 2×2 Hankel/Turán determinant inequality.
4. **Exact rational inversion & revolution embedding lemmas:** Algebraic
   identity `m^2 + m^(-2) - 2 = (m - m⁻¹)^2`, exact integer-floor square-root
   and half-rounding criteria (`4 * t ≥ (2 * n + 1)^2`), and the local
   isometric surface-of-revolution embedding criterion `V / 4 - V'^2 / (4 V) ≥ 0 ↔ V'^2 ≤ V^2`.

NOTE (epistemic scope): These theorems certify finite algebraic and moment-matrix
identities only. They do NOT formalize analytic continuation, Euler products,
or the Riemann Hypothesis. Zero `sorry`, zero `admit`, zero custom axioms.
-/

namespace PrimeLab.Geometry

open Finset

/-! ### 1. Weighted Variance & Negative Curvature Core -/

/-- Exact algebraic weighted variance identity:
    with `Z = ∑ w_i` and `S = ∑ w_i x_i`,
    `Z * ∑ w_i (Z * x_i - S)^2 = Z^2 * (Z * ∑ w_i x_i^2 - S^2)`
    (stated cleanly via `Z * ∑ w_i x_i^2 - S^2 = ∑ w_i (x_i - μ)^2 * Z` when `Z ≠ 0`). -/
theorem weighted_var_identity {ι : Type*} (s : Finset ι) (w x : ι → ℝ)
    (hZ : ∑ i ∈ s, w i ≠ 0) :
    (∑ i ∈ s, w i) * (∑ i ∈ s, w i * (x i - (∑ j ∈ s, w j * x j) / (∑ j ∈ s, w j)) ^ 2) =
      (∑ i ∈ s, w i) * (∑ i ∈ s, w i * (x i) ^ 2) - (∑ i ∈ s, w i * x i) ^ 2 := by
  set Z := ∑ i ∈ s, w i
  set S := ∑ i ∈ s, w i * x i
  set Q := ∑ i ∈ s, w i * (x i) ^ 2
  have hexp :
      ∑ i ∈ s, w i * (x i - S / Z) ^ 2 =
        Q - 2 * (S / Z) * S + (S / Z) ^ 2 * Z := by
    have hterm :
        ∀ i ∈ s,
          w i * (x i - S / Z) ^ 2 =
            w i * (x i) ^ 2 - (2 * (S / Z)) * (w i * x i) + (S / Z) ^ 2 * w i := by
      intro i _
      ring
    rw [Finset.sum_congr rfl hterm, Finset.sum_add_distrib, Finset.sum_sub_distrib,
      ← Finset.mul_sum, ← Finset.mul_sum]
  rw [hexp]
  field_simp [hZ]
  ring

/-- Nonnegativity of weighted variance: for nonnegative weights `w ≥ 0`,
    `0 ≤ (∑ w_i) * (∑ w_i x_i^2) - (∑ w_i x_i)^2`. -/
theorem weighted_var_nonneg {ι : Type*} (s : Finset ι) (w x : ι → ℝ)
    (hw : ∀ i ∈ s, 0 ≤ w i) :
    0 ≤ (∑ i ∈ s, w i) * (∑ i ∈ s, w i * (x i) ^ 2) - (∑ i ∈ s, w i * x i) ^ 2 := by
  set Z := ∑ i ∈ s, w i
  by_cases hZ : Z = 0
  · have hw0 : ∀ i ∈ s, w i = 0 := (Finset.sum_eq_zero_iff_of_nonneg hw).mp hZ
    have hS0 : ∑ i ∈ s, w i * x i = 0 :=
      Finset.sum_eq_zero (fun i hi => by rw [hw0 i hi, zero_mul])
    rw [hZ, hS0]
    norm_num
  · rw [← weighted_var_identity s w x hZ]
    have hZpos : 0 ≤ Z := Finset.sum_nonneg hw
    have hsq : 0 ≤ ∑ i ∈ s, w i * (x i - (∑ j ∈ s, w j * x j) / Z) ^ 2 :=
      Finset.sum_nonneg (fun i hi => mul_nonneg (hw i hi) (sq_nonneg _))
    exact mul_nonneg hZpos hsq

/-- Strict positivity of weighted variance whenever two elements carry strictly
    positive weight and distinct observable values (algebraic core of `V(s) > 0`
    and `Var(k log p) > 0`). -/
theorem weighted_var_pos_of_two {ι : Type*} [DecidableEq ι] (s : Finset ι) (w x : ι → ℝ)
    (hw : ∀ i ∈ s, 0 ≤ w i) {a b : ι} (ha : a ∈ s) (hb : b ∈ s)
    (hwa : 0 < w a) (hwb : 0 < w b) (hneq : x a ≠ x b) :
    0 < (∑ i ∈ s, w i) * (∑ i ∈ s, w i * (x i) ^ 2) - (∑ i ∈ s, w i * x i) ^ 2 := by
  set Z := ∑ i ∈ s, w i
  have hZpos : 0 < Z :=
    lt_of_lt_of_le hwa (Finset.single_le_sum hw ha)
  rw [← weighted_var_identity s w x (ne_of_gt hZpos)]
  set μ := (∑ j ∈ s, w j * x j) / Z
  have hne : x a - μ ≠ 0 ∨ x b - μ ≠ 0 := by
    by_contra h
    push_neg at h
    exact hneq (by linarith)
  have hterm_pos : 0 < ∑ i ∈ s, w i * (x i - μ) ^ 2 := by
    rcases hne with ha' | hb'
    · have hpa : 0 < w a * (x a - μ) ^ 2 := mul_pos hwa (sq_pos_of_ne_zero ha')
      exact lt_of_lt_of_le hpa
        (Finset.single_le_sum (f := fun i => w i * (x i - μ) ^ 2)
          (fun i hi => mul_nonneg (hw i hi) (sq_nonneg (x i - μ))) ha)
    · have hpb : 0 < w b * (x b - μ) ^ 2 := mul_pos hwb (sq_pos_of_ne_zero hb')
      exact lt_of_lt_of_le hpb
        (Finset.single_le_sum (f := fun i => w i * (x i - μ) ^ 2)
          (fun i hi => mul_nonneg (hw i hi) (sq_nonneg (x i - μ))) hb)
  exact mul_pos hZpos hterm_pos

/-- Curvature sign core: if `V > 0` and `Var > 0`, then `-2 * Var / V < 0`. -/
theorem weighted_curv_neg {V Var : ℝ} (hV : 0 < V) (hVar : 0 < Var) :
    -2 * Var / V < 0 := by
  have hnum : -2 * Var < 0 := by linarith
  exact div_neg_of_neg_of_pos hnum hV

/-! ### 2. Curvature Subtraction, Single Euler Factor & Parameter Recovery -/

/-- Exact subtraction identity for `K_P - K_A` with `V = U * (1 + w)`
    (Page 2 of `Curvatura_e_primos.pdf`). -/
theorem curvature_sub_identity {U w L_U L_w : ℝ} (hU : U ≠ 0) (hw : 1 + w ≠ 0) :
    -2 * (L_U + L_w) / (U * (1 + w)) - (-2 * L_U / U) =
      -2 * (L_w - w * L_U) / (U * (1 + w)) := by
  field_simp [hU, hw]
  ring

/-- Single Euler factor constant curvature core:
    when `(log V)'' = 2 * V` and `V ≠ 0`, `K = -2 * (log V)'' / V = -4`. -/
theorem single_euler_curv_const {V : ℝ} (hV : V ≠ 0) :
    -2 * (2 * V) / V = -4 := by
  field_simp [hV]
  ring

/-- Quadratic recovery of `r = b / a > 1` from amplitude `C = 2 * r^2 * (r - 1)^2`:
    `(1 + √(1 + 4 * √(C / 2))) / 2 = r`. -/
theorem quadratic_r_recovery {r : ℝ} (hr : 1 < r) :
    (1 + Real.sqrt (1 + 4 * Real.sqrt (2 * r ^ 2 * (r - 1) ^ 2 / 2))) / 2 = r := by
  have hr0 : 0 < r := by linarith
  have hr1 : 0 < r - 1 := by linarith
  have hprod : 0 ≤ r * (r - 1) := mul_nonneg (le_of_lt hr0) (le_of_lt hr1)
  have hinner : 2 * r ^ 2 * (r - 1) ^ 2 / 2 = (r * (r - 1)) ^ 2 := by ring
  rw [hinner, Real.sqrt_sq hprod]
  have hdisc : 1 + 4 * (r * (r - 1)) = (2 * r - 1) ^ 2 := by ring
  have h2r : 0 ≤ 2 * r - 1 := by linarith
  rw [hdisc, Real.sqrt_sq h2r]
  ring

/-! ### 3. Gram Matrices & Finite Stieltjes–Hankel Moment Matrices -/

/-- Finite weighted moment `m_k = ∑ a ∈ s, μ(a) * u(a)^k`. -/
def finiteMoment {ι : Type*} (s : Finset ι) (μ u : ι → ℝ) (k : ℕ) : ℝ :=
  ∑ a ∈ s, μ a * (u a) ^ k

/-- General Gram quadratic form equals weighted sum of squares (hence ≥ 0). -/
theorem gram_quadForm_eq_sum_sq {ι : Type*} {r : ℕ} (s : Finset ι)
    (w : ι → ℝ) (φ : Fin r → ι → ℝ) (v : Fin r → ℝ) :
    ∑ i : Fin r, ∑ j : Fin r, v i * (∑ a ∈ s, w a * φ i a * φ j a) * v j =
      ∑ a ∈ s, w a * (∑ i : Fin r, v i * φ i a) ^ 2 := by
  have hinner :
      ∀ a ∈ s,
        w a * (∑ i : Fin r, v i * φ i a) ^ 2 =
          ∑ i : Fin r, ∑ j : Fin r, v i * (w a * φ i a * φ j a) * v j := by
    intro a _
    rw [sq, Finset.sum_mul, Finset.mul_sum]
    refine Finset.sum_congr rfl fun i _ => ?_
    rw [← mul_assoc, Finset.mul_sum]
    refine Finset.sum_congr rfl fun j _ => ?_
    ring
  calc
    ∑ i : Fin r, ∑ j : Fin r, v i * (∑ a ∈ s, w a * φ i a * φ j a) * v j
      = ∑ i : Fin r, ∑ j : Fin r, ∑ a ∈ s, v i * (w a * φ i a * φ j a) * v j := by
        refine Finset.sum_congr rfl fun i _ => Finset.sum_congr rfl fun j _ => ?_
        rw [Finset.mul_sum, Finset.sum_mul]
    _ = ∑ i : Fin r, ∑ a ∈ s, ∑ j : Fin r, v i * (w a * φ i a * φ j a) * v j := by
        refine Finset.sum_congr rfl fun i _ => Finset.sum_comm
    _ = ∑ a ∈ s, ∑ i : Fin r, ∑ j : Fin r, v i * (w a * φ i a * φ j a) * v j :=
        Finset.sum_comm
    _ = ∑ a ∈ s, w a * (∑ i : Fin r, v i * φ i a) ^ 2 := by
        refine Finset.sum_congr rfl fun a ha => (hinner a ha).symm

/-- Positive semidefiniteness of any nonnegative-weight Gram matrix. -/
theorem gram_quadForm_nonneg {ι : Type*} {r : ℕ} (s : Finset ι)
    (w : ι → ℝ) (φ : Fin r → ι → ℝ) (v : Fin r → ℝ)
    (hw : ∀ a ∈ s, 0 ≤ w a) :
    0 ≤ ∑ i : Fin r, ∑ j : Fin r, v i * (∑ a ∈ s, w a * φ i a * φ j a) * v j := by
  rw [gram_quadForm_eq_sum_sq]
  exact Finset.sum_nonneg (fun a ha => mul_nonneg (hw a ha) (sq_nonneg _))

/-- Hankel quadratic form `vᵀ H_r v` for finite Stieltjes moments equals
    `∑ μ(a) * (∑ v_i u(a)^i)^2`. -/
theorem hankel_quadForm_eq_sum_sq {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (v : Fin r → ℝ) :
    ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1) * v j =
      ∑ a ∈ s, μ a * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2 := by
  have hmom :
      ∀ i j : Fin r,
        finiteMoment s μ u (i.1 + j.1) =
          ∑ a ∈ s, μ a * (u a) ^ i.1 * (u a) ^ j.1 := by
    intro i j
    unfold finiteMoment
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [pow_add]
    ring
  simp_rw [hmom]
  exact gram_quadForm_eq_sum_sq s μ (fun i a => (u a) ^ i.1) v

/-- Positive semidefiniteness of `H_r = (m_{i+j})` for any nonnegative finite measure `μ ≥ 0`. -/
theorem hankel_quadForm_nonneg {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (v : Fin r → ℝ) (hμ : ∀ a ∈ s, 0 ≤ μ a) :
    0 ≤ ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1) * v j := by
  rw [hankel_quadForm_eq_sum_sq]
  exact Finset.sum_nonneg (fun a ha => mul_nonneg (hμ a ha) (sq_nonneg _))

/-- Shifted Stieltjes–Hankel quadratic form `vᵀ H'_r v` equals
    `∑ μ(a) * u(a) * (∑ v_i u(a)^i)^2`. -/
theorem shifted_hankel_quadForm_eq_sum_sq {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (v : Fin r → ℝ) :
    ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1 + 1) * v j =
      ∑ a ∈ s, (μ a * u a) * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2 := by
  have hmom :
      ∀ i j : Fin r,
        finiteMoment s μ u (i.1 + j.1 + 1) =
          ∑ a ∈ s, (μ a * u a) * (u a) ^ i.1 * (u a) ^ j.1 := by
    intro i j
    unfold finiteMoment
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [pow_succ, pow_add]
    ring
  simp_rw [hmom]
  exact gram_quadForm_eq_sum_sq s (fun a => μ a * u a) (fun i a => (u a) ^ i.1) v

/-- Positive semidefiniteness of the shifted Stieltjes–Hankel matrix `H'_r = (m_{i+j+1})`
    whenever `μ ≥ 0` and support points satisfy `u ≥ 0`. -/
theorem shifted_hankel_quadForm_nonneg {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (v : Fin r → ℝ)
    (hμ : ∀ a ∈ s, 0 ≤ μ a) (hu : ∀ a ∈ s, 0 ≤ u a) :
    0 ≤ ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1 + 1) * v j := by
  rw [shifted_hankel_quadForm_eq_sum_sq]
  exact Finset.sum_nonneg (fun a ha =>
    mul_nonneg (mul_nonneg (hμ a ha) (hu a ha)) (sq_nonneg _))

/-- 2×2 Hankel / Turán determinant inequality for finite Stieltjes moments:
    `m_{2k} * m_{2k+2} - m_{2k+1}^2 ≥ 0` whenever `μ ≥ 0`. -/
theorem hankel_two_by_two_nonneg {ι : Type*} (s : Finset ι) (μ u : ι → ℝ) (k : ℕ)
    (hμ : ∀ a ∈ s, 0 ≤ μ a) :
    0 ≤ finiteMoment s μ u (2 * k) * finiteMoment s μ u (2 * k + 2) -
      (finiteMoment s μ u (2 * k + 1)) ^ 2 := by
  have hw : ∀ a ∈ s, 0 ≤ μ a * (u a) ^ (2 * k) := by
    intro a ha
    have hpow : 0 ≤ (u a) ^ (2 * k) := by
      rw [pow_mul]
      exact pow_nonneg (sq_nonneg (u a)) k
    exact mul_nonneg (hμ a ha) hpow
  have h := weighted_var_nonneg s (fun a => μ a * (u a) ^ (2 * k)) u hw
  have h1 : ∑ a ∈ s, μ a * (u a) ^ (2 * k) * (u a) ^ 2 = finiteMoment s μ u (2 * k + 2) := by
    unfold finiteMoment
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [pow_add]
    ring
  have h2 : ∑ a ∈ s, μ a * (u a) ^ (2 * k) * u a = finiteMoment s μ u (2 * k + 1) := by
    unfold finiteMoment
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [pow_succ]
    ring
  have h0 : ∑ a ∈ s, μ a * (u a) ^ (2 * k) = finiteMoment s μ u (2 * k) := rfl
  rw [h0, h1, h2] at h
  exact h

/-! ### 4. Rational Inversion & Isometric Revolution Embedding Lemmas -/

/-- Exact rational second-difference kernel identity:
    `m^2 + m^(-2) - 2 = (m - m⁻¹)^2` (Page 4 of `Curvatura_e_primos.pdf`). -/
theorem rational_diff_sq_identity {m : ℝ} (hm : m ≠ 0) :
    m ^ 2 + (m ^ 2)⁻¹ - 2 = (m - m⁻¹) ^ 2 := by
  field_simp [hm]
  ring

/-- Exact floor-of-square-root equivalence for positive rationals `a / b`:
    `n^2 ≤ a / b ↔ n^2 * b ≤ a` (justifying `isqrt(t.numerator // t.denominator)`). -/
theorem floor_sqrt_rat_iff {n a b : ℕ} (hb : 0 < b) :
    n ^ 2 ≤ a / b ↔ n ^ 2 * b ≤ a :=
  Nat.le_div_iff_mul_le hb

/-- Exact rational half-rounding test in `curvatura_primos.py`:
    `n + 1/2 ≤ √t ↔ (2*n + 1)^2 ≤ 4*t` for `t ≥ 0`. -/
theorem half_round_sq_iff {n : ℕ} {t : ℝ} (ht : 0 ≤ t) :
    (n : ℝ) + 1 / 2 ≤ Real.sqrt t ↔ ((2 * n + 1 : ℕ) : ℝ) ^ 2 ≤ 4 * t := by
  have hpos : 0 ≤ (n : ℝ) + 1 / 2 := by positivity
  rw [Real.le_sqrt hpos ht]
  push_cast
  constructor <;> intro h <;> nlinarith

/-- Local isometric surface-of-revolution embedding criterion in `ℝ³`
    for `dℓ² = V(s)(ds²/4 + dt²)`: `z'(s)² = V/4 - V'²/(4V) ≥ 0 ↔ V'² ≤ V²`. -/
theorem rev_embed_cond {V Vp : ℝ} (hV : 0 < V) :
    0 ≤ V / 4 - Vp ^ 2 / (4 * V) ↔ Vp ^ 2 ≤ V ^ 2 := by
  have h4V : 0 < 4 * V := by linarith
  have heq : V / 4 - Vp ^ 2 / (4 * V) = (V ^ 2 - Vp ^ 2) / (4 * V) := by
    field_simp [ne_of_gt hV]
    ring
  rw [heq, div_nonneg_iff]
  constructor
  · rintro (⟨h1, _⟩ | ⟨_, h2⟩)
    · linarith
    · linarith
  · intro h
    left
    exact ⟨by linarith, le_of_lt h4V⟩

/-- General angular-speed local isometric revolution embedding criterion (`THM-0018`(3)):
    for `(r(s) cos(c t), r(s) sin(c t), z(s))` with `c > 0` and `r(s) = √V(s) / c`,
    `z'(s)² = V/4 - V'²/(4 c² V) ≥ 0 ↔ V'² ≤ c² V²`. -/
theorem rev_embed_cond_general {V Vp c : ℝ} (hV : 0 < V) (hc : 0 < c) :
    0 ≤ V / 4 - Vp ^ 2 / (4 * c ^ 2 * V) ↔ Vp ^ 2 ≤ c ^ 2 * V ^ 2 := by
  have hden : 0 < 4 * c ^ 2 * V := by positivity
  have heq : V / 4 - Vp ^ 2 / (4 * c ^ 2 * V) = (c ^ 2 * V ^ 2 - Vp ^ 2) / (4 * c ^ 2 * V) := by
    field_simp [ne_of_gt hV, ne_of_gt hc]
    ring
  rw [heq, div_nonneg_iff]
  constructor
  · rintro (⟨h1, _⟩ | ⟨_, h2⟩)
    · linarith
    · linarith
  · intro h
    left
    exact ⟨by linarith, le_of_lt hden⟩

/-- Non-embeddability half of `THM-0018`(3): whenever `|V'| / V > c > 0`
    (`c² V² < V'²`), `z'(s)² = V/4 - V'²/(4 c² V) < 0` so no local isometric
    surface of revolution with angular speed `c` exists in `ℝ³`. -/
theorem rev_embed_strict_general {V Vp c : ℝ} (hV : 0 < V) (hc : 0 < c)
    (h : c ^ 2 * V ^ 2 < Vp ^ 2) :
    V / 4 - Vp ^ 2 / (4 * c ^ 2 * V) < 0 := by
  have hden : 0 < 4 * c ^ 2 * V := by positivity
  have heq : V / 4 - Vp ^ 2 / (4 * c ^ 2 * V) = (c ^ 2 * V ^ 2 - Vp ^ 2) / (4 * c ^ 2 * V) := by
    field_simp [ne_of_gt hV, ne_of_gt hc]
    ring
  rw [heq]
  exact div_neg_of_neg_of_pos (by linarith) hden

/-- Exact Stieltjes measure normalization identity (`THM-0020`):
    writing `ν(a) = m(a) / γ(a)²` and `u(a) = 1 / γ(a)²`, the `k`-th moment of `ν`
    equals `∑ m(a) / γ(a)^(2k + 2)`. -/
theorem stieltjes_weighted_moment_eq {ι : Type*} (s : Finset ι) (m γ : ι → ℝ) (k : ℕ)
    (hγ : ∀ a ∈ s, γ a ≠ 0) :
    finiteMoment s (fun a => m a / (γ a) ^ 2) (fun a => 1 / (γ a) ^ 2) k =
      ∑ a ∈ s, m a / (γ a) ^ (2 * k + 2) := by
  unfold finiteMoment
  refine Finset.sum_congr rfl fun a ha => ?_
  have hγa : γ a ≠ 0 := hγ a ha
  rw [one_div_pow, ← pow_mul, div_mul_div_comm, mul_one, ← pow_add, add_comm 2 (2 * k)]

/-- Positive semidefiniteness of the Hankel matrix `H_r = (m_{i+j})` for the
    normalized Stieltjes moment sequence `m_k = ∑ m(a) / γ(a)^(2k + 2)` (`THM-0020`). -/
theorem stieltjes_weighted_hankel_nonneg {ι : Type*} {r : ℕ} (s : Finset ι)
    (m γ : ι → ℝ) (v : Fin r → ℝ)
    (hm : ∀ a ∈ s, 0 ≤ m a) (hγ : ∀ a ∈ s, γ a ≠ 0) :
    0 ≤ ∑ i : Fin r, ∑ j : Fin r,
      v i * (∑ a ∈ s, m a / (γ a) ^ (2 * (i.1 + j.1) + 2)) * v j := by
  have hrew :
      ∀ i j : Fin r,
        ∑ a ∈ s, m a / (γ a) ^ (2 * (i.1 + j.1) + 2) =
          finiteMoment s (fun a => m a / (γ a) ^ 2) (fun a => 1 / (γ a) ^ 2) (i.1 + j.1) :=
    fun i j => (stieltjes_weighted_moment_eq s m γ (i.1 + j.1) hγ).symm
  simp_rw [hrew]
  exact hankel_quadForm_nonneg s (fun a => m a / (γ a) ^ 2) (fun a => 1 / (γ a) ^ 2) v
    (fun a ha => div_nonneg (hm a ha) (sq_nonneg (γ a)))

/-- Positive semidefiniteness of the shifted Stieltjes–Hankel matrix `H'_r = (m_{i+j+1})`
    for `m_k = ∑ m(a) / γ(a)^(2k + 2)` (`THM-0020`). -/
theorem stieltjes_weighted_shifted_hankel_nonneg {ι : Type*} {r : ℕ} (s : Finset ι)
    (m γ : ι → ℝ) (v : Fin r → ℝ)
    (hm : ∀ a ∈ s, 0 ≤ m a) (hγ : ∀ a ∈ s, γ a ≠ 0) :
    0 ≤ ∑ i : Fin r, ∑ j : Fin r,
      v i * (∑ a ∈ s, m a / (γ a) ^ (2 * (i.1 + j.1 + 1) + 2)) * v j := by
  have hrew :
      ∀ i j : Fin r,
        ∑ a ∈ s, m a / (γ a) ^ (2 * (i.1 + j.1 + 1) + 2) =
          finiteMoment s (fun a => m a / (γ a) ^ 2) (fun a => 1 / (γ a) ^ 2) (i.1 + j.1 + 1) :=
    fun i j => (stieltjes_weighted_moment_eq s m γ (i.1 + j.1 + 1) hγ).symm
  simp_rw [hrew]
  exact shifted_hankel_quadForm_nonneg s (fun a => m a / (γ a) ^ 2) (fun a => 1 / (γ a) ^ 2) v
    (fun a ha => div_nonneg (hm a ha) (sq_nonneg (γ a)))
    (fun a _ => div_nonneg zero_le_one (sq_nonneg (γ a)))

end PrimeLab.Geometry
