import Mathlib.Tactic

/-! Integer identities used in INB-0034. No assertion about factorization or class counts. -/
namespace PrimeLab.Geometry.QuadraticNorm

def norm (a b : ℤ) : ℤ := a^2 - 2*b^2

theorem multiplicative (a b c d : ℤ) :
    norm (a*c+2*b*d) (a*d+b*c) = norm a b * norm c d := by
  unfold norm
  ring

theorem step_preserves (a b : ℤ) :
    norm (3*a+4*b) (2*a+3*b) = norm a b := by
  unfold norm
  ring

theorem step_inverse (a b : ℤ) :
    3*(3*a+4*b)-4*(2*a+3*b) = a ∧ 3*(2*a+3*b)-2*(3*a+4*b) = b := by
  constructor <;> ring

theorem step_leaves_strip (a b : ℤ) (ha : 0 ≤ a) (hb : 0 ≤ b) :
    4 * norm a b ≤ (2*a+3*b)^2 := by
  unfold norm
  nlinarith [mul_nonneg ha hb, sq_nonneg b]

theorem diagonal (a b : ℤ) : (a+b)^2 - (b-a)^2 = 4*a*b := by
  ring

theorem square_reduction (a : ℤ) :
    a^2 = 8*(2*(a/4)^2+(a/4)*(a%4))+(a%4)^2 := by
  have ha : a = 4*(a/4)+a%4 := by omega
  calc
    a^2 = (4*(a/4)+a%4)^2 := congrArg (fun x : ℤ => x^2) ha
    _ = _ := by ring

theorem square_residue (a : ℤ) : a^2 % 8 = 0 ∨ a^2 % 8 = 1 ∨ a^2 % 8 = 4 := by
  have hs := square_reduction a
  have hr : a%4 = 0 ∨ a%4 = 1 ∨ a%4 = 2 ∨ a%4 = 3 := by omega
  rcases hr with h | h | h | h <;> rw [h] at hs <;> norm_num at hs <;> omega

theorem odd_norm_residue (a b : ℤ) (h : norm a b % 2 = 1) :
    norm a b % 8 = 1 ∨ norm a b % 8 = 7 := by
  unfold norm at *
  have ha := square_residue a
  have hb := square_residue b
  omega

end PrimeLab.Geometry.QuadraticNorm
