import Mathlib.Data.Nat.Factorization.Basic
import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Data.Real.Basic
import Mathlib.Tactic

/-!
# Divisor Wave Arithmetic Core (`PrimeLab.Geometry.DivisorWaveCore`)

Formalizes the finite arithmetic, Diophantine, lattice, and discrete-variance
identities underlying the independent review `REV-0009` of Issue #37:

1. **Prop B (Integer core of the universal window):** For every prime `p ∣ n`
   (`n ≥ 2`), `p ^ (ν_p(n) + 1) ≤ n ^ 2`, with equality iff `n = p`.
2. **Prop E (Rational grid intersection):** The Diophantine equation
   `2 * a * k = (a + 1) * (2 * j + 1)` has no solution when `a` is even, and
   forces `(m + 1) ∣ k` when `a = 2 * m + 1`.
3. **Prop F & G (Shifted-exponent spectral lattice):** Coordinatewise laws for
   `g(a, b) = Nat.gcd (a + 1) (b + 1) - 1`, including `g(a, b) ≤ min a b`,
   strict gap witness `g(1, 2) < min 1 2` (`G(2, 4) = 1 < 2 = gcd(2, 4)`),
   partial-order axioms, and universal meet property.
4. **Prop I (Additive shift witnesses):** Coordinatewise exponent identities
   for odd `h` (`n = h`) and power-of-two `h = 2^e` (`n = 2^(2e+1) - 2^e`).
5. **Spectral curvature (`B(n) = Λ(n)^2`):** Exact discrete centered variance
   `3 * ∑ j ∈ range (a + 1), (a - 2 * j : ℤ)^2 = a * (a + 1) * (a + 2)`
   and the linear cancellation `a * (a + 2) - a * a = 2 * a`.

Zero `sorry`, zero `admit`, zero custom axioms.
-/

namespace PrimeLab.Geometry

open Finset

/-- Prop B (upper bound): For `n ≥ 2` and any prime `p ∣ n`,
    `p ^ (n.factorization p + 1) ≤ n ^ 2`. -/
theorem prime_pow_succ_le_sq {n p : ℕ} (hn : n ≠ 0) (hdvd : p ∣ n) :
    p ^ (n.factorization p + 1) ≤ n ^ 2 := by
  have h1 : p ^ n.factorization p ≤ n :=
    Nat.le_of_dvd (Nat.pos_of_ne_zero hn) (Nat.ordProj_dvd n p)
  have h2 : p ≤ n :=
    Nat.le_of_dvd (Nat.pos_of_ne_zero hn) hdvd
  calc
    p ^ (n.factorization p + 1) = p ^ n.factorization p * p := by rw [pow_succ]
    _ ≤ n * n := Nat.mul_le_mul h1 h2
    _ = n ^ 2 := by ring

/-- Prop B (primality characterization): For `n ≠ 0` and prime `p ∣ n`,
    `p ^ (n.factorization p + 1) = n ^ 2 ↔ n = p`. -/
theorem prime_pow_succ_eq_sq_iff {n p : ℕ} (hn : n ≠ 0) (hp : p.Prime) (hdvd : p ∣ n) :
    p ^ (n.factorization p + 1) = n ^ 2 ↔ n = p := by
  constructor
  · intro heq
    have h1 : p ^ n.factorization p ≤ n :=
      Nat.le_of_dvd (Nat.pos_of_ne_zero hn) (Nat.ordProj_dvd n p)
    have h2 : p ≤ n :=
      Nat.le_of_dvd (Nat.pos_of_ne_zero hn) hdvd
    have hmul : p ^ n.factorization p * p = n * n := by
      rw [← pow_succ, heq, sq]
    by_contra hne
    have hlt : p < n := lt_of_le_of_ne h2 (Ne.symm hne)
    have hpos : 0 < n := Nat.pos_of_ne_zero hn
    have hstrict : p ^ n.factorization p * p < n * n := by
      calc
        p ^ n.factorization p * p ≤ n * p := Nat.mul_le_mul_right p h1
        _ < n * n := Nat.mul_lt_mul_of_pos_left hlt hpos
    omega
  · intro hnp
    subst hnp
    rw [Nat.Prime.factorization_self hp]

/-- Prop E (even exponent obstruction): When `a` is even, the normalized zero-grid
    equation `2 * a * k = (a + 1) * (2 * j + 1)` has no natural-number solution. -/
theorem grid_no_sol_of_even {a k j : ℕ} (ha : Even a) :
    2 * a * k ≠ (a + 1) * (2 * j + 1) := by
  rcases ha with ⟨m, rfl⟩
  intro h
  have hmod : (2 * (m + m) * k) % 2 = ((m + m + 1) * (2 * j + 1)) % 2 :=
    congrArg (· % 2) h
  have hL : (2 * (m + m) * k) % 2 = 0 := by
    rw [Nat.mul_assoc]
    exact Nat.mul_mod_right 2 ((m + m) * k)
  have hR : ((m + m + 1) * (2 * j + 1)) % 2 = 1 := by
    rw [Nat.mul_mod]
    have h1 : (m + m + 1) % 2 = 1 := by omega
    have h2 : (2 * j + 1) % 2 = 1 := by omega
    rw [h1, h2]
  omega

/-- Prop E (odd exponent divisibility): When `a = 2 * m + 1`, any solution to
    `2 * a * k = (a + 1) * (2 * j + 1)` satisfies `(m + 1) ∣ k`. -/
theorem grid_sol_of_odd {m k j : ℕ}
    (h : 2 * (2 * m + 1) * k = (2 * m + 2) * (2 * j + 1)) :
    (m + 1) ∣ k := by
  have h1 : (2 * m + 1) * k = (m + 1) * (2 * j + 1) := by
    have h2 : 2 * ((2 * m + 1) * k) = 2 * ((m + 1) * (2 * j + 1)) := by linarith
    exact Nat.eq_of_mul_eq_mul_left (by decide : 0 < 2) h2
  have hcop : Nat.Coprime (m + 1) (2 * m + 1) := by
    have hrewrite : 2 * m + 1 = m + (m + 1) := by omega
    rw [hrewrite, Nat.coprime_add_self_right]
    exact (Nat.coprime_self_add_left.mpr (Nat.coprime_one_left m))
  have hdvd : (m + 1) ∣ (2 * m + 1) * k := ⟨2 * j + 1, h1⟩
  exact hcop.dvd_of_dvd_mul_left hdvd

/-- Prop F (spectral gcd bound): Coordinatewise,
    `Nat.gcd (a + 1) (b + 1) - 1 ≤ min a b`. -/
theorem shifted_gcd_le_min (a b : ℕ) :
    Nat.gcd (a + 1) (b + 1) - 1 ≤ min a b := by
  have h1 : Nat.gcd (a + 1) (b + 1) ≤ a + 1 :=
    Nat.le_of_dvd (Nat.succ_pos a) (Nat.gcd_dvd_left (a + 1) (b + 1))
  have h2 : Nat.gcd (a + 1) (b + 1) ≤ b + 1 :=
    Nat.le_of_dvd (Nat.succ_pos b) (Nat.gcd_dvd_right (a + 1) (b + 1))
  omega

/-- Prop F (strict gap witness): At `a = 1, b = 2` (corresponding to `m = 2, n = 4`),
    `G(2, 4) = 1 < 2 = gcd(2, 4)` because `gcd(1+1, 2+1) - 1 = 0 < 1 = min(1, 2)`. -/
theorem shifted_gcd_strict_witness :
    Nat.gcd (1 + 1) (2 + 1) - 1 < min 1 2 := by
  decide

/-- Prop G (lattice meet universal property on shifted exponents):
    `(d + 1) ∣ Nat.gcd (a + 1) (b + 1) ↔ (d + 1) ∣ (a + 1) ∧ (d + 1) ∣ (b + 1)`. -/
theorem shifted_le_gcd_iff (d a b : ℕ) :
    (d + 1) ∣ Nat.gcd (a + 1) (b + 1) ↔ (d + 1) ∣ (a + 1) ∧ (d + 1) ∣ (b + 1) :=
  Nat.dvd_gcd_iff

/-- Prop G (shifted-exponent order reflexivity). -/
theorem shifted_div_refl (a : ℕ) : (a + 1) ∣ (a + 1) :=
  dvd_refl (a + 1)

/-- Prop G (shifted-exponent order antisymmetry). -/
theorem shifted_div_antisymm {a b : ℕ} (hab : (a + 1) ∣ (b + 1)) (hba : (b + 1) ∣ (a + 1)) :
    a = b := by
  have h := Nat.dvd_antisymm hab hba
  omega

/-- Prop G (shifted-exponent order transitivity). -/
theorem shifted_div_trans {a b c : ℕ} (hab : (a + 1) ∣ (b + 1)) (hbc : (b + 1) ∣ (c + 1)) :
    (a + 1) ∣ (c + 1) :=
  dvd_trans hab hbc

/-- Prop I (odd shift witness exponent identity):
    For `n = h`, `n + h = 2h`, any odd prime `p ∣ h` has equal valuation `e` in both,
    giving `Nat.gcd (e + 1) (e + 1) - 1 = e`. -/
theorem shifted_gcd_self (e : ℕ) :
    Nat.gcd (e + 1) (e + 1) - 1 = e := by
  rw [Nat.gcd_self]
  omega

/-- Prop I (power-of-two shift witness exponent identity):
    For `h = 2^e` and `n = 2^(2e+1) - 2^e`, `ν_2(n) = e` and `ν_2(n+h) = 2e+1`,
    giving `Nat.gcd (e + 1) ((2 * e + 1) + 1) - 1 = e`. -/
theorem shifted_gcd_pow2_witness (e : ℕ) :
    Nat.gcd (e + 1) ((2 * e + 1) + 1) - 1 = e := by
  have h : (2 * e + 1) + 1 = (e + 1) * 2 := by ring
  rw [h, Nat.gcd_comm, Nat.gcd_mul_right_left]
  omega

/-- Companion symmetry lemma for discrete centered arithmetic progression:
    `∑ j ∈ range (a + 1), (a - 2 * j : ℤ) = 0`. -/
theorem sum_centered_eq_zero (a : ℕ) :
    ∑ j ∈ range (a + 1), ((a : ℤ) - 2 * (j : ℤ)) = 0 := by
  induction a with
  | zero => simp
  | succ a ih =>
    rw [Finset.sum_range_succ]
    have hsplit :
        ∑ j ∈ range (a + 1), (((a + 1 : ℕ) : ℤ) - 2 * (j : ℤ)) =
          ∑ j ∈ range (a + 1), (((a : ℤ) - 2 * (j : ℤ)) + 1) := by
      refine Finset.sum_congr rfl ?_
      intro j _
      push_cast
      ring
    rw [hsplit, Finset.sum_add_distrib, ih]
    simp
    ring

/-- Spectral curvature core (`B(n) = Λ(n)^2`): Exact discrete uniform variance
    on `{-a, -a+2, ..., a}`:
    `3 * ∑ j ∈ range (a + 1), (a - 2 * j : ℤ)^2 = a * (a + 1) * (a + 2)`. -/
theorem three_mul_sum_sq_centered (a : ℕ) :
    3 * ∑ j ∈ range (a + 1), ((a : ℤ) - 2 * (j : ℤ)) ^ 2 =
      (a : ℤ) * ((a : ℤ) + 1) * ((a : ℤ) + 2) := by
  induction a with
  | zero => simp
  | succ a ih =>
    rw [Finset.sum_range_succ]
    have hsplit :
        ∑ j ∈ range (a + 1), (((a + 1 : ℕ) : ℤ) - 2 * (j : ℤ)) ^ 2 =
          ∑ j ∈ range (a + 1),
            (((a : ℤ) - 2 * (j : ℤ)) ^ 2 + 2 * ((a : ℤ) - 2 * (j : ℤ)) + 1) := by
      refine Finset.sum_congr rfl ?_
      intro j _
      push_cast
      ring
    rw [hsplit, Finset.sum_add_distrib, Finset.sum_add_distrib, ← Finset.mul_sum,
      sum_centered_eq_zero]
    simp only [Finset.sum_const, Finset.card_range, nsmul_eq_mul, mul_one, mul_zero, add_zero]
    push_cast
    linarith

/-- Spectral curvature linear cancellation: `(3 * (a * (a + 2) / 3) - a^2) = 2 * a`,
    written integrally as `a * (a + 2) - a * a = 2 * a`. -/
theorem curvature_cancel_nat (a : ℕ) :
    a * (a + 2) - a * a = 2 * a := by
  have h : a * (a + 2) = a * a + 2 * a := by ring
  omega

/-- Sharp zero-counting discrepancy bound for prime powers `n = p^e` (`INV-0006`):
    with `x = (e + 1) T log(p) / π`, the exact zero count is `⌊x⌋ - ⌊x / (e + 1)⌋`
    and its deviation from `(e / (e + 1)) x` is bounded by `e / (e + 1)`. -/
theorem prime_pow_zero_discrepancy_bound (e : ℕ) (x : ℝ) :
    |(((⌊x⌋ - ⌊x / ((e : ℝ) + 1)⌋ : ℤ) : ℝ)) - (e : ℝ) / ((e : ℝ) + 1) * x| ≤
      (e : ℝ) / ((e : ℝ) + 1) := by
  set k : ℤ := ⌊x⌋
  set q : ℤ := ⌊x / ((e : ℝ) + 1)⌋
  have he1 : (0 : ℝ) < (e : ℝ) + 1 := by positivity
  have hk_le : (k : ℝ) ≤ x := Int.floor_le x
  have hx_lt : x < (k : ℝ) + 1 := Int.lt_floor_add_one x
  have hq_le : (q : ℝ) ≤ x / ((e : ℝ) + 1) := Int.floor_le (x / ((e : ℝ) + 1))
  have hxq_lt : x / ((e : ℝ) + 1) < (q : ℝ) + 1 := Int.lt_floor_add_one (x / ((e : ℝ) + 1))
  have hq_mul : ((e : ℝ) + 1) * (q : ℝ) ≤ x := by
    have := (le_div_iff₀ he1).mp hq_le
    linarith
  have hq1_mul : x < ((e : ℝ) + 1) * ((q : ℝ) + 1) := by
    have := (div_lt_iff₀ he1).mp hxq_lt
    linarith
  have hk_ge_int : ((e : ℤ) + 1) * q ≤ k := by
    exact Int.le_floor.mpr (by exact_mod_cast hq_mul)
  have hk_lt_int : k < ((e : ℤ) + 1) * (q + 1) := by
    have h1 : (k : ℝ) < (((e : ℤ) + 1) * (q + 1) : ℤ) := by
      push_cast
      linarith
    exact_mod_cast h1
  have hk_le_int : k ≤ ((e : ℤ) + 1) * q + (e : ℤ) := by
    have hexp : ((e : ℤ) + 1) * (q + 1) = ((e : ℤ) + 1) * q + (e : ℤ) + 1 := by ring
    omega
  have hr0 : (0 : ℝ) ≤ (k : ℝ) - ((e : ℝ) + 1) * (q : ℝ) := by
    have : (((e : ℤ) + 1) * q : ℝ) ≤ (k : ℝ) := by exact_mod_cast hk_ge_int
    push_cast at this
    linarith
  have hre : (k : ℝ) - ((e : ℝ) + 1) * (q : ℝ) ≤ (e : ℝ) := by
    have : (k : ℝ) ≤ ((((e : ℤ) + 1) * q + (e : ℤ) : ℤ) : ℝ) := by exact_mod_cast hk_le_int
    push_cast at this
    linarith
  have hdiff :
      (((k - q : ℤ) : ℝ) - (e : ℝ) / ((e : ℝ) + 1) * x) =
        (((k : ℝ) - ((e : ℝ) + 1) * (q : ℝ)) - (e : ℝ) * (x - (k : ℝ))) / ((e : ℝ) + 1) := by
    push_cast
    field_simp [ne_of_gt he1]
    ring
  rw [hdiff, abs_le]
  have he_nn : (0 : ℝ) ≤ (e : ℝ) := Nat.cast_nonneg e
  constructor
  · rw [← neg_div, div_le_div_iff_of_pos_right he1]
    nlinarith
  · rw [div_le_div_iff_of_pos_right he1]
    nlinarith

/-- Sharpness witness for `INV-0006`: for every prime power exponent `e` and every `q : ℕ`,
    at `x = (e + 1) q + e` (corresponding to `T = (q + e / (e + 1)) π / log p`),
    the zero-counting discrepancy attains `e / (e + 1)` exactly. -/
theorem prime_pow_zero_discrepancy_attained (e q : ℕ) :
    let x : ℝ := (((e + 1) * q + e : ℕ) : ℝ)
    (((⌊x⌋ - ⌊x / ((e : ℝ) + 1)⌋ : ℤ) : ℝ)) - (e : ℝ) / ((e : ℝ) + 1) * x =
      (e : ℝ) / ((e : ℝ) + 1) := by
  intro x
  have he1 : (0 : ℝ) < (e : ℝ) + 1 := by positivity
  have hfl1 : ⌊x⌋ = (((e + 1) * q + e : ℕ) : ℤ) := Int.floor_natCast ((e + 1) * q + e)
  have hfl2 : ⌊x / ((e : ℝ) + 1)⌋ = (q : ℤ) := by
    rw [Int.floor_eq_iff]
    dsimp only [x]
    push_cast
    constructor
    · rw [le_div_iff₀ he1]
      nlinarith
    · rw [div_lt_iff₀ he1]
      nlinarith
  rw [hfl1, hfl2]
  dsimp only [x]
  push_cast
  field_simp [ne_of_gt he1]
  ring

end PrimeLab.Geometry
