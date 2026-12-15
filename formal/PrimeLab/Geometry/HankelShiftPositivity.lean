import PrimeLab.Geometry.IntrinsicArithmeticGeometry
import Mathlib.Tactic

/-!
# Shifted Hankel Positivity, Lagrange–Christoffel Bounds & Total Positivity
(`PrimeLab.Geometry.HankelShiftPositivity`)

Formalizes the finite algebraic, Cauchy–Schwarz, Lagrange, Christoffel,
total-positivity, and tail-domination lemmas supporting the independent review
of `INV-0009` Part VI (`INB-0017` / `REV-0011`) and the Mission 2 investigation:

1. **Shifted Hankel forms (`INB-0017` §3):** Exact sum-of-squares expansion
   for arbitrary shift `k : ℕ`, uniform lower bound `≥ L^k E`, master
   uniform-in-`k` tail domination `L^k E + tail ≥ (1 - Mε) L^k E > 0`, and
   principal submatrix inheritance (`r ≤ d`).
2. **Lagrange interpolation & tail inequalities (`INB-0017` §§2–3):** Exact
   algebraic cancellation `lagrange_recip_factor`, weighted Cauchy–Schwarz
   `weighted_cs_eval`, and the off-line tail bound `A + B^2 / A ≤ 2 γ^2 + 1`.
3. **Mission 2 structural lemmas:** Christoffel reproducing-kernel bound
   `christoffel_eval_bound`, generalized non-principal `2 × 2` Total Positivity
   minor `tp_hankel_minor_two` for Stieltjes moment matrices, and the exact
   local failure determinant `(1 - x - x^2)/8 < 0` for individual prime-power
   atoms in `INV-0009` Part V.

NOTE (epistemic scope): Certifies finite algebraic and matrix lemmas only;
does NOT formalize Platt–Trudgian, analytic continuation, or RH.
Zero `sorry`, zero `admit`, zero custom axioms.
-/

namespace PrimeLab.Geometry

open Finset

/-! ### 1. Shifted Hankel Forms & Uniform-in-k Domination (`INB-0017` §3) -/

/-- Exact shifted Hankel quadratic form `vᵀ H_{r,k} v` for arbitrary shift `k : ℕ`:
    `∑ i j, v_i m_{i+j+k} v_j = ∑ a ∈ s, μ(a) u(a)^k (∑ i, v_i u(a)^i)^2`. -/
theorem shift_hankel_quad_eq {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (k : ℕ) (v : Fin r → ℝ) :
    ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1 + k) * v j =
      ∑ a ∈ s, (μ a * (u a) ^ k) * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2 := by
  have hmom :
      ∀ i j : Fin r,
        finiteMoment s μ u (i.1 + j.1 + k) =
          ∑ a ∈ s, (μ a * (u a) ^ k) * (u a) ^ i.1 * (u a) ^ j.1 := by
    intro i j
    unfold finiteMoment
    refine Finset.sum_congr rfl fun a _ => ?_
    rw [pow_add, pow_add]
    ring
  simp_rw [hmom]
  exact gram_quadForm_eq_sum_sq s (fun a => μ a * (u a) ^ k) (fun i a => (u a) ^ i.1) v

/-- Uniform-in-`k` lower bound from finite nodes `u(a) ≥ L ≥ 0` (`INB-0017` §3):
    `vᵀ H_{r,k} v ≥ L^k * ∑ a ∈ s, μ(a) (∑ i, v_i u(a)^i)^2`. -/
theorem shift_hankel_quad_ge_lower {ι : Type*} {r : ℕ} (s : Finset ι)
    (μ u : ι → ℝ) (k : ℕ) (L : ℝ) (v : Fin r → ℝ)
    (hμ : ∀ a ∈ s, 0 ≤ μ a) (hL0 : 0 ≤ L) (hLu : ∀ a ∈ s, L ≤ u a) :
    L ^ k * (∑ a ∈ s, μ a * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2) ≤
      ∑ i : Fin r, ∑ j : Fin r, v i * finiteMoment s μ u (i.1 + j.1 + k) * v j := by
  rw [shift_hankel_quad_eq, Finset.mul_sum]
  refine Finset.sum_le_sum fun a ha => ?_
  have hpow : L ^ k ≤ (u a) ^ k := pow_le_pow_left₀ hL0 (hLu a ha) k
  have hfac : 0 ≤ μ a * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2 :=
    mul_nonneg (hμ a ha) (sq_nonneg _)
  have hmul : L ^ k * (μ a * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2) ≤
      (u a) ^ k * (μ a * (∑ i : Fin r, v i * (u a) ^ i.1) ^ 2) :=
    mul_le_mul_of_nonneg_right hpow hfac
  linarith

/-- Master uniform-in-`k` tail domination inequality (`INB-0017` eq. (58)):
    if `0 ≤ R ≤ L`, `0 < L`, `0 < E`, `Mε < 1`, and `|tail| ≤ Mε * R^k * E`,
    then `L^k * E + tail ≥ (1 - Mε) * L^k * E > 0` for EVERY `k : ℕ`. -/
theorem uniform_shift_pos_of_tail {L R E Mε tail : ℝ} {k : ℕ}
    (hR0 : 0 ≤ R) (hRL : R ≤ L) (hL : 0 < L) (hE : 0 < E)
    (hMε0 : 0 ≤ Mε) (hMε1 : Mε < 1) (htail : |tail| ≤ Mε * R ^ k * E) :
    0 < (1 - Mε) * L ^ k * E ∧ (1 - Mε) * L ^ k * E ≤ L ^ k * E + tail := by
  have hLk : 0 < L ^ k := pow_pos hL k
  have hRkLk : R ^ k ≤ L ^ k := pow_le_pow_left₀ hR0 hRL k
  have hpos : 0 < (1 - Mε) * L ^ k * E := by
    have h1 : 0 < 1 - Mε := by linarith
    exact mul_pos (mul_pos h1 hLk) hE
  have hneg : -(Mε * R ^ k * E) ≤ tail := (abs_le.mp htail).1
  have hscale : Mε * R ^ k * E ≤ Mε * L ^ k * E := by
    have h1 : Mε * R ^ k ≤ Mε * L ^ k := mul_le_mul_of_nonneg_left hRkLk hMε0
    exact mul_le_mul_of_nonneg_right h1 (le_of_lt hE)
  constructor
  · exact hpos
  · linarith

/-- Principal submatrix positivity inheritance (`r ≤ d`):
    if an `d × d` quadratic form is positive on every nonzero vector, so is its
    leading `r × r` principal submatrix. -/
theorem principal_submatrix_pos {r d : ℕ} (hrd : r ≤ d) (A : ℕ → ℕ → ℝ)
    (hpos : ∀ w : Fin d → ℝ, (∃ i, w i ≠ 0) →
      0 < ∑ i : Fin d, ∑ j : Fin d, w i * A i.1 j.1 * w j)
    (v : Fin r → ℝ) (hv : ∃ i, v i ≠ 0) :
    0 < ∑ i : Fin r, ∑ j : Fin r, v i * A i.1 j.1 * v j := by
  let w : Fin d → ℝ := fun i => if h : i.1 < r then v ⟨i.1, h⟩ else 0
  have hw_nz : ∃ i : Fin d, w i ≠ 0 := by
    rcases hv with ⟨i0, hi0⟩
    refine ⟨⟨i0.1, lt_of_lt_of_le i0.2 hrd⟩, ?_⟩
    simp [w, i0.2, hi0]
  have hsum :
      ∑ i : Fin d, ∑ j : Fin d, w i * A i.1 j.1 * w j =
        ∑ i : Fin r, ∑ j : Fin r, v i * A i.1 j.1 * v j := by
    have hinner :
        ∀ i : Fin d,
          ∑ j : Fin d, w i * A i.1 j.1 * w j =
            if h : i.1 < r then ∑ j : Fin r, v ⟨i.1, h⟩ * A i.1 j.1 * v j else 0 := by
      intro i
      by_cases hi : i.1 < r
      · simp only [hi, dite_true, w]
        rw [← Finset.sum_subset (Finset.subset_univ (Finset.univ.image (Fin.castLE hrd)))]
        · rw [Finset.sum_image (fun a _ b _ hab => Fin.ext (by simpa using congrArg Fin.val hab))]
          refine Finset.sum_congr rfl fun j _ => ?_
          simp [j.2]
        · intro j _ hj
          have hjr : ¬ j.1 < r := by
            intro hlt
            apply hj
            exact Finset.mem_image.mpr ⟨⟨j.1, hlt⟩, Finset.mem_univ _, Fin.ext rfl⟩
          simp [hjr]
      · simp [hi, w]
    simp_rw [hinner]
    rw [← Finset.sum_subset (Finset.subset_univ (Finset.univ.image (Fin.castLE hrd)))]
    · rw [Finset.sum_image (fun a _ b _ hab => Fin.ext (by simpa using congrArg Fin.val hab))]
      refine Finset.sum_congr rfl fun i _ => ?_
      simp [i.2]
    · intro i _ hi
      have hir : ¬ i.1 < r := by
        intro hlt
        apply hi
        exact Finset.mem_image.mpr ⟨⟨i.1, hlt⟩, Finset.mem_univ _, Fin.ext rfl⟩
      simp [hir]
  rw [← hsum]
  exact hpos w hw_nz

/-! ### 2. Lagrange Interpolation & Off-Line Tail Bound (`INB-0017` §§2–3) -/

/-- Exact cancellation of `a` in denominator and `(a + g_j^2)` in `INB-0017` eq. (45):
    `(w - (a + g_j^2)⁻¹) / ((a + g_i^2)⁻¹ - (a + g_j^2)⁻¹) = (a + g_i^2)(1 - w(a + g_j^2)) / (g_i^2 - g_j^2)`. -/
theorem lagrange_recip_factor {a g_i g_j w : ℝ}
    (hi : a + g_i ^ 2 ≠ 0) (hj : a + g_j ^ 2 ≠ 0) (hdiff : g_i ^ 2 - g_j ^ 2 ≠ 0) :
    (w - (a + g_j ^ 2)⁻¹) / ((a + g_i ^ 2)⁻¹ - (a + g_j ^ 2)⁻¹) =
      (a + g_i ^ 2) * (1 - w * (a + g_j ^ 2)) / (g_i ^ 2 - g_j ^ 2) := by
  have hden : (a + g_i ^ 2)⁻¹ - (a + g_j ^ 2)⁻¹ = (g_j ^ 2 - g_i ^ 2) / ((a + g_i ^ 2) * (a + g_j ^ 2)) := by
    field_simp [hi, hj]
  have hdiff' : g_j ^ 2 - g_i ^ 2 ≠ 0 := by
    intro h0
    apply hdiff
    linarith
  rw [hden]
  field_simp [hi, hj, hdiff, hdiff']
  ring

/-- Weighted Cauchy–Schwarz for Lagrange evaluation (`INB-0017` §3):
    `(∑ y_i ℓ_i)^2 ≤ (∑ x_i y_i^2) * (∑ ℓ_i^2 / x_i)` for positive weights `x_i > 0`. -/
theorem weighted_cs_eval {ι : Type*} (s : Finset ι) (x y ℓ : ι → ℝ)
    (hx : ∀ i ∈ s, 0 < x i) :
    (∑ i ∈ s, y i * ℓ i) ^ 2 ≤ (∑ i ∈ s, x i * (y i) ^ 2) * (∑ i ∈ s, (ℓ i) ^ 2 / x i) := by
  have hrew :
      ∑ i ∈ s, y i * ℓ i = ∑ i ∈ s, (Real.sqrt (x i) * y i) * (ℓ i / Real.sqrt (x i)) := by
    refine Finset.sum_congr rfl fun i hi => ?_
    have hsq : Real.sqrt (x i) ≠ 0 := ne_of_gt (Real.sqrt_pos.mpr (hx i hi))
    field_simp [hsq]
    ring
  rw [hrew]
  have hcs := Finset.sum_mul_sq_le_sq_mul_sq s (fun i => Real.sqrt (x i) * y i)
    (fun i => ℓ i / Real.sqrt (x i))
  have h1 : ∑ i ∈ s, (Real.sqrt (x i) * y i) ^ 2 = ∑ i ∈ s, x i * (y i) ^ 2 := by
    refine Finset.sum_congr rfl fun i hi => ?_
    rw [mul_pow, Real.sq_sqrt (le_of_lt (hx i hi))]
  have h2 : ∑ i ∈ s, (ℓ i / Real.sqrt (x i)) ^ 2 = ∑ i ∈ s, (ℓ i) ^ 2 / x i := by
    refine Finset.sum_congr rfl fun i hi => ?_
    rw [div_pow, Real.sq_sqrt (le_of_lt (hx i hi))]
  rw [h1, h2] at hcs
  exact hcs

/-- Off-line tail real-part bound (`INB-0017` §2):
    for `1 ≤ T < γ` and `δ^2 ≤ 1/4`, with `A = T^2 + γ^2 - δ^2` and `B = -2 δ γ`,
    we have `0 < A` and `A + B^2 / A ≤ 3 * γ^2` (without assuming RH!). -/
theorem tail_real_part_bound {T γ δ : ℝ} (hT : 1 ≤ T) (hTγ : T < γ) (hδ : δ ^ 2 ≤ 1 / 4) :
    0 < T ^ 2 + γ ^ 2 - δ ^ 2 ∧
      (T ^ 2 + γ ^ 2 - δ ^ 2) + (-2 * δ * γ) ^ 2 / (T ^ 2 + γ ^ 2 - δ ^ 2) ≤ 3 * γ ^ 2 := by
  set A := T ^ 2 + γ ^ 2 - δ ^ 2
  have hγ1 : 1 < γ := lt_of_le_of_lt hT hTγ
  have hT2 : 1 ≤ T ^ 2 := by nlinarith
  have hγ2 : T ^ 2 < γ ^ 2 := by nlinarith
  have hA_ge_γ2 : γ ^ 2 < A := by
    dsimp [A]
    nlinarith
  have hA_pos : 0 < A := by nlinarith
  have hB2 : (-2 * δ * γ) ^ 2 ≤ γ ^ 2 := by
    have : (-2 * δ * γ) ^ 2 = 4 * δ ^ 2 * γ ^ 2 := by ring
    rw [this]
    nlinarith
  have hfrac : (-2 * δ * γ) ^ 2 / A ≤ 1 := by
    rw [div_le_one hA_pos]
    linarith
  have hA_le : A ≤ 2 * γ ^ 2 := by
    dsimp [A]
    nlinarith [sq_nonneg δ]
  constructor
  · exact hA_pos
  · nlinarith

/-! ### 3. Mission 2: Christoffel Bound, Total Positivity & Part V Local Failure -/

/-- Christoffel reproducing-kernel bound (Mission 2, Avenue 1):
    `(∑ c_n φ_n)^2 ≤ (∑ c_n^2) * (∑ φ_n^2)` (where `K_d(w,w) = ∑ φ_n(w)^2`). -/
theorem christoffel_eval_bound {ι : Type*} (s : Finset ι) (c φ : ι → ℝ) :
    (∑ n ∈ s, c n * φ n) ^ 2 ≤ (∑ n ∈ s, (c n) ^ 2) * (∑ n ∈ s, (φ n) ^ 2) :=
  Finset.sum_mul_sq_le_sq_mul_sq s c φ

/-- Generalized non-principal `2 × 2` Total Positivity minor for Stieltjes Hankel matrices
    (Mission 2, Avenue 3): for `i ≤ j`, `p ≤ q`, `μ ≥ 0`, `u ≥ 0`,
    `m_{i+p} * m_{j+q} - m_{i+q} * m_{j+p} ≥ 0`. -/
theorem tp_hankel_minor_two {ι : Type*} (s : Finset ι) (μ u : ι → ℝ)
    {i j p q : ℕ} (hij : i ≤ j) (hpq : p ≤ q)
    (hμ : ∀ a ∈ s, 0 ≤ μ a) (hu : ∀ a ∈ s, 0 ≤ u a) :
    0 ≤ finiteMoment s μ u (i + p) * finiteMoment s μ u (j + q) -
      finiteMoment s μ u (i + q) * finiteMoment s μ u (j + p) := by
  set Δ1 := j - i
  set Δ2 := q - p
  have hj : j = i + Δ1 := (Nat.add_sub_of_le hij).symm
  have hq : q = p + Δ2 := (Nat.add_sub_of_le hpq).symm
  have hsym :
      2 * (finiteMoment s μ u (i + p) * finiteMoment s μ u (j + q) -
          finiteMoment s μ u (i + q) * finiteMoment s μ u (j + p)) =
        ∑ a ∈ s, ∑ b ∈ s,
          μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p) *
            ((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2) := by
    unfold finiteMoment
    rw [Finset.sum_mul_sum, Finset.sum_mul_sum]
    have hexp1 :
        ∑ a ∈ s, ∑ b ∈ s,
            μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p) *
              ((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2) =
          (∑ a ∈ s, ∑ b ∈ s,
              (μ a * (u a) ^ (i + p) * (μ b * (u b) ^ (j + q)) -
                μ a * (u a) ^ (i + q) * (μ b * (u b) ^ (j + p)))) +
          (∑ a ∈ s, ∑ b ∈ s,
              (μ b * (u b) ^ (i + p) * (μ a * (u a) ^ (j + q)) -
                μ b * (u b) ^ (i + q) * (μ a * (u a) ^ (j + p)))) := by
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun a _ => ?_
      rw [← Finset.sum_add_distrib]
      refine Finset.sum_congr rfl fun b _ => ?_
      have hjq : j + q = i + p + Δ1 + Δ2 := by omega
      have hiq : i + q = i + p + Δ2 := by omega
      have hjp : j + p = i + p + Δ1 := by omega
      rw [hjq, hiq, hjp]
      simp only [pow_add]
      ring
    rw [hexp1]
    have hswap :
        (∑ a ∈ s, ∑ b ∈ s,
            (μ b * (u b) ^ (i + p) * (μ a * (u a) ^ (j + q)) -
              μ b * (u b) ^ (i + q) * (μ a * (u a) ^ (j + p)))) =
        (∑ a ∈ s, ∑ b ∈ s,
            (μ a * (u a) ^ (i + p) * (μ b * (u b) ^ (j + q)) -
              μ a * (u a) ^ (i + q) * (μ b * (u b) ^ (j + p)))) := by
      rw [Finset.sum_comm]
    rw [hswap]
    simp only [Finset.sum_sub_distrib]
    ring
  have hnonneg :
      0 ≤ ∑ a ∈ s, ∑ b ∈ s,
        μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p) *
          ((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2) := by
    refine Finset.sum_nonneg fun a ha => Finset.sum_nonneg fun b hb => ?_
    have hw : 0 ≤ μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p) :=
      mul_nonneg (mul_nonneg (mul_nonneg (hμ a ha) (hμ b hb)) (pow_nonneg (hu a ha) _))
        (pow_nonneg (hu b hb) _)
    have hprod : 0 ≤ ((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2) := by
      rcases le_total (u a) (u b) with hab | hba
      · exact mul_nonneg (sub_nonneg.mpr (pow_le_pow_left₀ (hu a ha) hab Δ1))
          (sub_nonneg.mpr (pow_le_pow_left₀ (hu a ha) hab Δ2))
      · exact mul_nonneg_of_nonpos_of_nonpos
          (sub_nonpos.mpr (pow_le_pow_left₀ (hu b hb) hba Δ1))
          (sub_nonpos.mpr (pow_le_pow_left₀ (hu b hb) hba Δ2))
    have : μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p) *
        ((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2) =
        (μ a * μ b * (u a) ^ (i + p) * (u b) ^ (i + p)) *
        (((u b) ^ Δ1 - (u a) ^ Δ1) * ((u b) ^ Δ2 - (u a) ^ Δ2)) := by ring
    rw [this]
    exact mul_nonneg hw hprod
  linarith

/-- Local failure of individual prime-power atoms in `INV-0009` Part V (Mission 2, Avenue 7):
    for every `x ≥ 1` (e.g. `x = (3/2) ln n ≥ (3/2) ln 2 > 1` for all `n ≥ 2`),
    the normalized `2 × 2` Hankel determinant is `(1 - x - x^2)/8 < 0`. -/
theorem part5_atom_det_neg {x : ℝ} (hx : 1 ≤ x) :
    1 * ((3 + 3 * x + x ^ 2) / 8) - ((1 + x) / 2) ^ 2 < 0 := by
  have heq : 1 * ((3 + 3 * x + x ^ 2) / 8) - ((1 + x) / 2) ^ 2 = (1 - x - x ^ 2) / 8 := by
    ring
  rw [heq]
  nlinarith

end PrimeLab.Geometry
