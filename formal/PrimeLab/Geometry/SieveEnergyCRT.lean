import Mathlib.Data.ZMod.Basic
import Mathlib.Data.Nat.Totient
import Mathlib.Algebra.BigOperators.Group.Finset
import Mathlib.Tactic

/-!
# PrimeLab.Geometry.SieveEnergyCRT

Formalização em Lean 4 das identidades finitas fundamentais da Issue #42 (`INV-0010` / `REV-0013` / `SES-0027`):
CRT, conservação da média global do crivo, decomposição ortogonal da energia (Lei da Variância Total),
recorrência exata para `p ≥ H`, caso de controle `H = 1`, decomposição variância + viés²,
correlações periódicas `K_p(d)` / `G_p(d)` e expansão em pares de distâncias `d`.

Zero `sorry`, zero `admit`, zero axiomas customizados.
-/

namespace PrimeLab.Geometry

open scoped BigOperators Classical

/-- Indicador de coprimalidade `A_Q(n) = 1` se `gcd(n, Q) = 1`, senão `0`. -/
def sieveInd (Q n : ℕ) : ℝ :=
  if Nat.Coprime n Q then 1 else 0

/-- Contagem periódica numa janela de comprimento `H`: `C_Q(x, H) = ∑_{j=1}^H A_Q(x + j)`. -/
noncomputable def sieveCount (Q H : ℕ) (x : ZMod Q) : ℝ :=
  ∑ j ∈ Finset.Icc 1 H, if IsUnit (x + (j : ZMod Q)) then (1 : ℝ) else 0

/-! ### 1. Decomposição variância + viés² e Lei da Variância Total -/

/-- Decomposição exata da energia local em variância centrada + viés ao quadrado
    para qualquer amostra finita não vazia (`Issue #42`, Seção C). -/
theorem local_energy_bias_variance {ι : Type*} (s : Finset ι) (hs : s.Nonempty)
    (F : ι → ℝ) (H : ℝ) :
    let N : ℝ := (s.card : ℝ)
    let μ : ℝ := (∑ i ∈ s, F i) / N
    (∑ i ∈ s, (F i - H) ^ 2) / N = (∑ i ∈ s, (F i - μ) ^ 2) / N + (μ - H) ^ 2 := by
  intro N μ
  have hN_pos : (0 : ℝ) < N := Nat.cast_pos.mpr hs.card_pos
  have hN_ne : N ≠ 0 := ne_of_gt hN_pos
  have hsum_zero : ∑ i ∈ s, (F i - μ) = 0 := by
    rw [Finset.sum_sub_distrib, Finset.sum_const, nsmul_eq_mul]
    have hμN : N * μ = ∑ i ∈ s, F i := by
      dsimp only [μ]
      field_simp [hN_ne]
    linarith
  have hexp :
      ∑ i ∈ s, (F i - H) ^ 2 =
        (∑ i ∈ s, (F i - μ) ^ 2) + 2 * (μ - H) * (∑ i ∈ s, (F i - μ)) +
          N * (μ - H) ^ 2 := by
    have hpt : ∀ i ∈ s, (F i - H) ^ 2 = (F i - μ) ^ 2 + 2 * (μ - H) * (F i - μ) + (μ - H) ^ 2 := by
      intro i _
      ring
    rw [Finset.sum_congr rfl hpt, Finset.sum_add_distrib, Finset.sum_add_distrib,
        ← Finset.mul_sum, Finset.sum_const, nsmul_eq_mul]
  rw [hexp, hsum_zero, mul_zero, add_zero]
  field_simp [hN_ne]
  ring

/-- Lei da Variância Total finita em produto cartesiano `s × t` (base exata de `E_{Qp} = E_Q + Δ_p`). -/
theorem sieve_law_of_total_variance {α β : Type*} (s : Finset α) (t : Finset β)
    (hs : s.Nonempty) (ht : t.Nonempty) (X : α → β → ℝ) (H : ℝ) :
    let Ns : ℝ := (s.card : ℝ)
    let Nt : ℝ := (t.card : ℝ)
    let M : α → ℝ := fun a => (∑ b ∈ t, X a b) / Nt
    (∑ a ∈ s, ∑ b ∈ t, (X a b - H) ^ 2) / (Ns * Nt) =
      (∑ a ∈ s, (M a - H) ^ 2) / Ns +
        (∑ a ∈ s, (∑ b ∈ t, (X a b - M a) ^ 2) / Nt) / Ns := by
  intro Ns Nt M
  have hNs : Ns ≠ 0 := ne_of_gt (Nat.cast_pos.mpr hs.card_pos)
  have hNt : Nt ≠ 0 := ne_of_gt (Nat.cast_pos.mpr ht.card_pos)
  have hinner : ∀ a ∈ s,
      (∑ b ∈ t, (X a b - H) ^ 2) / Nt = (∑ b ∈ t, (X a b - M a) ^ 2) / Nt + (M a - H) ^ 2 := by
    intro a _
    exact local_energy_bias_variance t ht (X a) H
  calc
    (∑ a ∈ s, ∑ b ∈ t, (X a b - H) ^ 2) / (Ns * Nt)
        = (∑ a ∈ s, (∑ b ∈ t, (X a b - H) ^ 2) / Nt) / Ns := by
          rw [← Finset.sum_div, div_div, mul_comm]
    _ = (∑ a ∈ s, ((∑ b ∈ t, (X a b - M a) ^ 2) / Nt + (M a - H) ^ 2)) / Ns := by
          rw [Finset.sum_congr rfl hinner]
    _ = (∑ a ∈ s, (M a - H) ^ 2) / Ns + (∑ a ∈ s, (∑ b ∈ t, (X a b - M a) ^ 2) / Nt) / Ns := by
          rw [Finset.sum_add_distrib, add_div, add_comm]

/-- Não-negatividade do incremento de energia por eixo primo (Cauchy–Schwarz em `B_r`, Issue #42 §A):
    `0 ≤ p * ∑_{r=0}^{p-1} B_r^2 - (∑_{r=0}^{p-1} B_r)^2`. -/
theorem sieve_increment_cs_nonneg {p : ℕ} (B : Fin p → ℝ) :
    0 ≤ (p : ℝ) * (∑ r : Fin p, (B r) ^ 2) - (∑ r : Fin p, B r) ^ 2 := by
  have hcs := Finset.sum_mul_sq_le_sq_mul_sq (Finset.univ : Finset (Fin p)) (fun _ => (1 : ℝ)) B
  simp only [one_mul, one_pow, Finset.sum_const, Finset.card_univ, Fintype.card_fin, nsmul_eq_mul,
    mul_one] at hcs
  linarith

/-! ### 2. CRT, fatoração multiplicativa e conservação global da média -/

/-- Fatoração multiplicativa do indicador `A_{Qp}(n) = A_Q(n) * A_p(n)` para `gcd(Q, p) = 1`. -/
theorem crt_coprime_indicator_mul {Q p : ℕ} (n : ℕ) :
    sieveInd (Q * p) n = sieveInd Q n * sieveInd p n := by
  unfold sieveInd
  have hiff : n.Coprime (Q * p) ↔ n.Coprime Q ∧ n.Coprime p := Nat.coprime_mul_iff_right
  split_ifs with hQp hQ hp <;> simp_all

/-- Fatoração CRT de somas sobre `ZMod (Q * p)` via `ZMod.chineseRemainder` (`gcd(Q, p) = 1`). -/
theorem crt_zmod_sum_factor {Q p : ℕ} [NeZero Q] [NeZero p] (hcop : Nat.Coprime Q p)
    (f : ZMod Q → ℝ) (g : ZMod p → ℝ) :
    ∑ x : ZMod (Q * p),
      f (ZMod.castHom (dvd_mul_right Q p) (ZMod Q) x) *
        g (ZMod.castHom (dvd_mul_left p Q) (ZMod p) x) =
      (∑ a : ZMod Q, f a) * (∑ b : ZMod p, g b) := by
  let e := ZMod.chineseRemainder hcop
  have hbij :
      ∑ x : ZMod (Q * p),
        f (ZMod.castHom (dvd_mul_right Q p) (ZMod Q) x) *
          g (ZMod.castHom (dvd_mul_left p Q) (ZMod p) x) =
      ∑ ab : ZMod Q × ZMod p, f ab.1 * g ab.2 := by
    refine Fintype.sum_equiv e.toEquiv _ _ fun x => ?_
    simp [e, ZMod.chineseRemainder]
  rw [hbij, Fintype.sum_prod_type, Finset.sum_mul]
  refine Finset.sum_congr rfl fun a _ => ?_
  dsimp only
  rw [← Finset.mul_sum]

/-- Conservação global da média do crivo (`Issue #42`, Seção A):
    `∑_{x mod Q} C_Q(x, H) = H * φ(Q)` para todo `Q ≥ 1` e todo `H`. -/
theorem sieve_mean_conservation (Q H : ℕ) [NeZero Q] :
    ∑ x : ZMod Q, sieveCount Q H x = (H : ℝ) * (Nat.totient Q : ℝ) := by
  unfold sieveCount
  rw [Finset.sum_comm]
  have hconst :
      ∑ j ∈ Finset.Icc 1 H, (Nat.totient Q : ℝ) = (H : ℝ) * (Nat.totient Q : ℝ) := by
    rw [Finset.sum_const, Nat.card_Icc, Nat.add_sub_cancel, nsmul_eq_mul]
  rw [← hconst]
  refine Finset.sum_congr rfl fun j _ => ?_
  trans ∑ y : ZMod Q, if IsUnit y then (1 : ℝ) else 0
  · refine Fintype.sum_equiv (Equiv.addRight (j : ZMod Q)) _ _ fun x => ?_
    dsimp [Equiv.addRight]
    split_ifs <;> rfl
  rw [Finset.sum_boole]
  have hcard : (Finset.univ.filter fun y : ZMod Q => IsUnit y).card = Nat.totient Q := by
    rw [← ZMod.card_units_eq_totient Q]
    symm
    rw [← Finset.card_univ]
    refine Finset.card_bij (fun (u : (ZMod Q)ˣ) _ => (u : ZMod Q)) ?_ ?_ ?_
    · intro u _
      exact Finset.mem_filter.mpr ⟨Finset.mem_univ _, u.isUnit⟩
    · intro u1 _ u2 _ h
      exact Units.ext h
    · intro y hy
      rcases (Finset.mem_filter.mp hy).2 with ⟨u, rfl⟩
      exact ⟨u, Finset.mem_univ _, rfl⟩
  exact_mod_cast hcard

/-! ### 3. Recorrência exata `p ≥ H`, caso de controle `H = 1` e expansão em pares -/

/-- Recorrência algébrica exata para `p ≥ H` (`Issue #42`, Seção B):
    quando `∑ B_r^2 = C_Q`, o incremento `(p H ρ - ρ^2 (E + H^2)) / ((p-1)^2 ρ^2)`
    simplifica-se exatamente para `(p H / ρ - H^2 - E) / (p - 1)^2`. -/
theorem sieve_recurrence_p_ge_H {p H ρ E : ℝ} (hρ : ρ ≠ 0) (hp1 : p - 1 ≠ 0) :
    (p * (H * ρ) - ρ ^ 2 * (E + H ^ 2)) / ((p - 1) ^ 2 * ρ ^ 2) =
      (p * H / ρ - H ^ 2 - E) / (p - 1) ^ 2 := by
  field_simp [hρ, hp1]
  ring

/-- Caso de controle `H = 1`: a recorrência para `p ≥ H` preserva exatamente `E_Q(1) = 1/ρ_Q - 1`. -/
theorem sieve_energy_H_one {p ρ : ℝ} (hρ : ρ ≠ 0) (hp : p ≠ 0) (hp1 : p - 1 ≠ 0) :
    (1 / ρ - 1) + (p * 1 / ρ - 1 ^ 2 - (1 / ρ - 1)) / (p - 1) ^ 2 =
      1 / (ρ * (1 - 1 / p)) - 1 := by
  have h1p : 1 - 1 / p ≠ 0 := by
    intro h0
    apply hp1
    have : 1 / p = 1 := by linarith
    have : p = 1 := by
      have := congrArg (fun z => z * p) this
      field_simp [hp] at this
      linarith
    linarith
  field_simp [hρ, hp, hp1, h1p]
  ring

/-- Expansão exata de `(∑_{j=0}^{H-1} f(j))^2` em diagonal + `2 ∑_{d=1}^{H-1}` correlações de pares. -/
theorem sieve_energy_corr_expansion (H : ℕ) (f : ℕ → ℝ) :
    (∑ j ∈ Finset.range H, f j) ^ 2 =
      (∑ j ∈ Finset.range H, (f j) ^ 2) +
        2 * ∑ d ∈ Finset.Ico 1 H, ∑ j ∈ Finset.range (H - d), f j * f (j + d) := by
  induction H with
  | zero => simp
  | succ n ih =>
    rw [Finset.sum_range_succ, add_sq, ih, Finset.sum_range_succ]
    have hIco :
        ∑ d ∈ Finset.Ico 1 (n + 1), ∑ j ∈ Finset.range (n + 1 - d), f j * f (j + d) =
          (∑ d ∈ Finset.Ico 1 n, ∑ j ∈ Finset.range (n - d), f j * f (j + d)) +
            ∑ j ∈ Finset.range n, f j * f n := by
      cases n with
      | zero => simp
      | succ m =>
        rw [Finset.sum_Ico_succ_top (by omega : 1 ≤ m + 1)]
        have hlast : ∑ j ∈ Finset.range (m + 1 + 1 - (m + 1)), f j * f (j + (m + 1)) = f 0 * f (m + 1) := by
          simp
        rw [hlast]
        have hsplit :
            ∀ d ∈ Finset.Ico 1 (m + 1),
              ∑ j ∈ Finset.range (m + 1 + 1 - d), f j * f (j + d) =
                (∑ j ∈ Finset.range (m + 1 - d), f j * f (j + d)) + f (m + 1 - d) * f (m + 1) := by
          intro d hd
          rcases Finset.mem_Ico.mp hd with ⟨hd1, hd2⟩
          have hsub : m + 1 + 1 - d = (m + 1 - d) + 1 := by omega
          rw [hsub, Finset.sum_range_succ]
          have hadd : m + 1 - d + d = m + 1 := by omega
          rw [hadd]
        rw [Finset.sum_congr rfl hsplit, Finset.sum_add_distrib]
        have hrev :
            (∑ d ∈ Finset.Ico 1 (m + 1), f (m + 1 - d) * f (m + 1)) + f 0 * f (m + 1) =
              ∑ j ∈ Finset.range (m + 1), f j * f (m + 1) := by
          have h1 :
              ∑ d ∈ Finset.Ico 1 (m + 1), f (m + 1 - d) * f (m + 1) =
                ∑ j ∈ Finset.Ico 1 (m + 1), f j * f (m + 1) := by
            refine Finset.sum_bij (fun d _ => m + 1 - d) ?_ ?_ ?_ ?_
            · intro d hd
              rcases Finset.mem_Ico.mp hd with ⟨hd1, hd2⟩
              dsimp only
              exact Finset.mem_Ico.mpr ⟨by omega, by omega⟩
            · intro d1 hd1 d2 hd2 heq
              rcases Finset.mem_Ico.mp hd1 with ⟨_, h1'⟩
              rcases Finset.mem_Ico.mp hd2 with ⟨_, h2'⟩
              dsimp only at heq
              omega
            · intro j hj
              rcases Finset.mem_Ico.mp hj with ⟨hj1, hj2⟩
              refine ⟨m + 1 - j, Finset.mem_Ico.mpr ⟨by omega, by omega⟩, ?_⟩
              dsimp only
              omega
            · intro _ _
              rfl
          rw [h1]
          have hrange : Finset.range (m + 1) = insert 0 (Finset.Ico 1 (m + 1)) := by
            ext k
            simp only [Finset.mem_range, Finset.mem_insert, Finset.mem_Ico]
            omega
          rw [hrange, Finset.sum_insert (by simp)]
          ring
        linarith
    rw [hIco]
    have hmul : (∑ j ∈ Finset.range n, f j) * f n = ∑ j ∈ Finset.range n, f j * f n :=
      Finset.sum_mul _ _ _
    linarith

/-! ### 4. Correlações periódicas `K_p(d)` e `G_p(d)` por eixo primo -/

/-- Contagem exata de pares coprimos mod `p` quando `p ∣ d`: `K_p(d) = 1 - 1/p`. -/
theorem corr_single_prime_dvd {p : ℕ} (hp : Nat.Prime p) {d : ℕ} (hd : p ∣ d) :
    haveI : Fact p.Prime := ⟨hp⟩
    ∑ x : ZMod p, (if x ≠ 0 ∧ x + (d : ZMod p) ≠ 0 then (1 : ℝ) else 0) = (p : ℝ) - 1 := by
  haveI : Fact p.Prime := ⟨hp⟩
  have hd0 : (d : ZMod p) = 0 := (ZMod.natCast_zmod_eq_zero_iff_dvd d p).mpr hd
  simp only [hd0, add_zero, and_self]
  rw [Finset.sum_boole]
  have hcard : (Finset.univ.filter fun x : ZMod p => x ≠ 0).card = p - 1 := by
    have h1 : Finset.univ.filter (fun x : ZMod p => x ≠ 0) = Finset.univ.erase (0 : ZMod p) := by
      ext x
      simp [Finset.mem_erase]
    rw [h1, Finset.card_erase_of_mem (Finset.mem_univ _), Finset.card_univ, ZMod.card]
  rw [hcard, Nat.cast_sub (Nat.Prime.one_le hp), Nat.cast_one]

/-- Contagem exata de pares coprimos mod `p` quando `p ∤ d`: `K_p(d) = 1 - 2/p`. -/
theorem corr_single_prime_not_dvd {p : ℕ} (hp : Nat.Prime p) {d : ℕ} (hd : ¬ p ∣ d) :
    haveI : Fact p.Prime := ⟨hp⟩
    ∑ x : ZMod p, (if x ≠ 0 ∧ x + (d : ZMod p) ≠ 0 then (1 : ℝ) else 0) = (p : ℝ) - 2 := by
  haveI : Fact p.Prime := ⟨hp⟩
  have hd_ne : (d : ZMod p) ≠ 0 := fun h0 => hd ((ZMod.natCast_zmod_eq_zero_iff_dvd d p).mp h0)
  have hneg_ne : -(d : ZMod p) ≠ 0 := neg_ne_zero.mpr hd_ne
  rw [Finset.sum_boole]
  have hcard : (Finset.univ.filter fun x : ZMod p => x ≠ 0 ∧ x + (d : ZMod p) ≠ 0).card = p - 2 := by
    have hset :
        Finset.univ.filter (fun x : ZMod p => x ≠ 0 ∧ x + (d : ZMod p) ≠ 0) =
          (Finset.univ.erase (0 : ZMod p)).erase (-(d : ZMod p)) := by
      ext x
      simp only [Finset.mem_filter, Finset.mem_univ, true_and, Finset.mem_erase, ne_eq]
      constructor
      · rintro ⟨hx0, hxd⟩
        refine ⟨?_, hx0, trivial⟩
        intro heq
        apply hxd
        rw [heq, neg_add_cancel]
      · rintro ⟨hxnd, hx0, _⟩
        refine ⟨hx0, ?_⟩
        intro h0
        apply hxnd
        exact eq_neg_of_add_eq_zero_left h0
    rw [hset, Finset.card_erase_of_mem (Finset.mem_erase.mpr ⟨hneg_ne, Finset.mem_univ _⟩),
        Finset.card_erase_of_mem (Finset.mem_univ _), Finset.card_univ, ZMod.card]
    omega
  rw [hcard, Nat.cast_sub (Nat.Prime.two_le hp), Nat.cast_ofNat]

/-- Fatores exatos de evolução da correlação normalizada `G_p(d) = K_p(d) / (1 - 1/p)^2`:
    reforço `p/(p-1) > 1` quando `p ∣ d`, repulsão `1 - 1/(p-1)^2 < 1` quando `p ∤ d`
    (e anulação exata `= 0` para `p = 2`, distância ímpar). -/
theorem norm_corr_single_prime_factors {p : ℝ} (hp : 1 < p) :
    (1 - 1 / p) / (1 - 1 / p) ^ 2 = p / (p - 1) ∧
    1 < p / (p - 1) ∧
    (1 - 2 / p) / (1 - 1 / p) ^ 2 = 1 - 1 / (p - 1) ^ 2 ∧
    1 - 1 / (p - 1) ^ 2 < 1 := by
  have hp0 : p ≠ 0 := by linarith
  have hp1 : p - 1 ≠ 0 := by linarith
  have hp1_pos : 0 < p - 1 := by linarith
  have h1p : 1 - 1 / p ≠ 0 := by
    have : 1 - 1 / p = (p - 1) / p := by field_simp [hp0]
    rw [this]
    exact div_ne_zero hp1 hp0
  refine ⟨?_, ?_, ?_, ?_⟩
  · field_simp [hp0, hp1, h1p]
    ring
  · rw [one_lt_div hp1_pos]
    linarith
  · field_simp [hp0, hp1, h1p]
    ring
  · have hpos : 0 < 1 / (p - 1) ^ 2 := div_pos zero_lt_one (sq_pos_of_pos hp1_pos)
    linarith

/-- Crescimento estrito de `G_Q(d)` ao incorporar um novo eixo primo `p ∣ d` (`THM-0022`):
    justifica a hipótese necessária `y ≥ P⁺(d)` (ex.: `G_2(6) = 2 < 3 = G_6(6)` ao incluir `p = 3`). -/
theorem norm_corr_strict_increase_of_dvd {g p : ℝ} (hg : 0 < g) (hp : 1 < p) :
    g < g * ((1 - 1 / p) / (1 - 1 / p) ^ 2) := by
  have ⟨heq, hgt, _, _⟩ := norm_corr_single_prime_factors hp
  rw [heq]
  nlinarith

end PrimeLab.Geometry
