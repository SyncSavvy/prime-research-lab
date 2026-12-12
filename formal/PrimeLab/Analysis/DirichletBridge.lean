import Mathlib.Tactic.NormNum
import PrimeLab.Geometry.DivisorCount

/-!
# Analytic Bridge Preparation (`THM-0004`, `INV-0004`)

Prepares elementary arithmetic identities feeding the Dirichlet series bridge
`∑ c(n) / n^s = (ζ(s)^2 + ζ(2s)) / 2` for `Re(s) > 1`.

Full complex-analytic L-series proof of `THM-0004` is tracked as a pending task
in `STATE.json` and `research/pending/queue.md` (no `sorry` allowed here).
-/

namespace PrimeLab.Analysis

/-- Indicator of perfect squares on `ℕ`. -/
def isSquareIndicator (n : ℕ) : ℕ :=
  if IsSquare n then 1 else 0

/-- For `n = 1`, `isSquareIndicator 1 = 1`. -/
theorem isSquareIndicator_one : isSquareIndicator 1 = 1 := by
  unfold isSquareIndicator
  have h : IsSquare (1 : ℕ) := ⟨1, by norm_num⟩
  simp [h]

end PrimeLab.Analysis
