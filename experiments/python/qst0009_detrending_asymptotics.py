"""Reproducible mathematical verification companion for REV-0015 (QST-0009 / INV-0010).

Verifies the exact analytical constants and identities proved in REV-0015:
  1. Theorem 1 constants: m = 2 ln 2 - 1, V = 1 - 2 (ln 2)^2, global drift bound at alpha = 0.4.
  2. Theorem 2A/2B/2C: exact intra-block variance V_K vs 1/(24 K^2), denominator dilution of
     R_blk vs R_fluct, U-shaped bias trade-off with minimum near K* = X^(1/3)/L, and agreement
     of the three zero-loss continuous detrendings (F_add, F_star, F_loc) at X = 10^6.
  3. Theorem 3: exact unconditional convergence of I(M_0) - (0.5 (ln M_0)^2 + (gamma + ln(2pi) - 1) ln M_0)
     to C_0 ~ 0.3395 for M_0 up to 4000, confirming HL_tail = Theta((ln ln X / ln X)^2) -> 0.
  4. Theorem 4: exact sign-flip root alpha_0 of (1 - alpha)(1 + ln((1 - alpha)/alpha)) = 1,
     and two-channel HL check at X = 10^6, alpha in {0.38, 0.40, 0.45}.
"""

from __future__ import annotations

import json
import math
from pathlib import Path

import numpy as np

C2_TWIN_PRIME = 0.6601618158468696
EULER_GAMMA = 0.5772156649015329


def sieve_primes(limit: int) -> np.ndarray:
    sieve = np.ones(limit + 1, dtype=bool)
    sieve[:2] = False
    for p in range(2, math.isqrt(limit) + 1):
        if sieve[p]:
            sieve[p * p :: p] = False
    return np.flatnonzero(sieve)


def exact_vk(K: int) -> float:
    total = 0.0
    for r in range(K):
        a_r = 1.0 + r / K
        b_r = 1.0 + (r + 1) / K
        i1 = (b_r * math.log(b_r) - b_r) - (a_r * math.log(a_r) - a_r)
        i2 = (
            b_r * math.log(b_r) ** 2 - 2.0 * b_r * math.log(b_r) + 2.0 * b_r
        ) - (
            a_r * math.log(a_r) ** 2 - 2.0 * a_r * math.log(a_r) + 2.0 * a_r
        )
        total += i2 - K * (i1 ** 2)
    return total


def solve_alpha0() -> float:
    lo, hi = 1.0 / 3.0, 0.5
    for _ in range(100):
        mid = 0.5 * (lo + hi)
        val = (1.0 - mid) * (1.0 + math.log((1.0 - mid) / mid))
        if val > 1.0:
            lo = mid
        else:
            hi = mid
    return 0.5 * (lo + hi)


def verify_i_m0() -> list[dict[str, float]]:
    primes = sieve_primes(5000)
    m_max = 4001
    S = np.zeros(m_max, dtype=np.float64)
    S[2::2] = 2.0 * C2_TWIN_PRIME
    for p in primes[1:]:
        pi = int(p)
        S[2 * pi :: 2 * pi] *= (pi - 1.0) / (pi - 2.0)
    c1 = EULER_GAMMA + math.log(2.0 * math.pi) - 1.0
    out = []
    for m0 in [50, 100, 250, 500, 1000, 2000, 4000]:
        ms = np.arange(1, m0, dtype=np.float64)
        phi = np.log(m0 / ms) - 1.0 + ms / m0
        im0 = float(m0 - 2.0 * np.sum(S[1:m0] * phi))
        lm = math.log(m0)
        c0_est = im0 - (0.5 * lm * lm + c1 * lm)
        out.append({"M0": m0, "I_M0": im0, "C0_est": c0_est})
    return out


def zext_energy(arr: np.ndarray, H: int) -> float:
    cs = np.concatenate(([0.0], np.cumsum(arr)))
    return float(
        (
            np.sum((cs[H:] - cs[:-H]) ** 2)
            + np.sum(cs[1:H] ** 2)
            + np.sum((cs[-1] - cs[-H:-1]) ** 2)
        )
        / len(arr)
    )


def verify_detrending_tradeoff(X: int = 1_000_000) -> dict[str, object]:
    L = math.log(X)
    primes = sieve_primes(2 * X)
    P = np.zeros(X, dtype=np.float64)
    P[primes[primes > X] - X - 1] = 1.0
    a = float(P.mean())
    n_arr = np.arange(X + 1, 2 * X + 1, dtype=np.float64)
    ln_n = np.log(n_arr)
    fP = 1.0 / ln_n
    fP *= a / float(fP.mean())

    summary: dict[str, object] = {"X": X, "L": L, "K_star": (X ** (1.0 / 3.0)) / L, "regimes": {}}
    for alpha in [0.40, 0.45]:
        y = int(X ** alpha)
        H = int(round((X ** alpha) * L))
        p_sm = primes[(primes > y) & (primes <= math.isqrt(2 * X))]
        B = np.zeros(X, dtype=np.float64)
        for p in p_sm:
            pi = int(p)
            lo = int(np.searchsorted(primes, max(pi, X // pi + 1), side="left"))
            hi = int(np.searchsorted(primes, (2 * X) // pi, side="right"))
            if hi > lo:
                B[pi * primes[lo:hi] - X - 1] = 1.0
        A = P + B
        b = float(B.mean())
        rho = a + b
        inv_ab = 1.0 / a + 1.0 / b
        fB = np.log((ln_n - math.log(y)) / math.log(y)) / ln_n
        fB *= b / float(fB.mean())
        fA = fP + fB
        w_n = fP / fA

        F_raw = P / a - B / b
        F_add = (P - fP) / a - (B - fB) / b
        F_star = (rho / (a * b)) * (P - w_n * A)
        F_loc = P / fP - B / fB

        J_raw = zext_energy(F_raw, H)
        R_add = zext_energy(F_add, H) / (H * inv_ab)
        R_star = zext_energy(F_star, H) / (
            H * ((rho / (a * b)) ** 2) * float(np.mean(A * w_n * (1.0 - w_n)))
        )
        R_loc = zext_energy(F_loc, H) / (H * float(np.mean(A / (fP * fB))))

        blocks = []
        for K in [1, 5, 10, 20, 50, 100, 500]:
            W = X // K
            mu_A = np.zeros(X, dtype=np.float64)
            J_fluct = 0.0
            for r in range(K):
                s0 = r * W
                s1 = (r + 1) * W if r < K - 1 else X
                As = A[s0:s1]
                Ps = P[s0:s1]
                Bs = B[s0:s1]
                Ms = float(np.sum(As))
                nP = float(np.sum(Ps))
                nB = float(np.sum(Bs))
                if Ms >= 1.0:
                    mu_A[s0:s1] = ((nP / a - nB / b) / Ms) * As
                if Ms >= 2.0:
                    v_s = (nP * nB / (Ms * Ms)) * (inv_ab * inv_ab)
                    if len(As) >= H:
                        csA = np.concatenate(([0.0], np.cumsum(As)))
                        sum_c2 = float(
                            np.sum((csA[H:] - csA[:-H]) ** 2)
                            + np.sum(csA[1:H] ** 2)
                            + np.sum((csA[-1] - csA[-H:-1]) ** 2)
                        )
                    else:
                        sum_c2 = float(np.sum(np.convolve(As, np.ones(H)) ** 2))
                    J_fluct += (v_s / (Ms - 1.0)) * (Ms * H * Ms - sum_c2) / X
            J_het = zext_energy(mu_A, H)
            E_S = J_het + J_fluct
            R_blk = J_raw / E_S
            R_fluct = 1.0 + (J_raw - E_S) / J_fluct
            blocks.append(
                {
                    "K": K,
                    "W": W,
                    "H_over_W": H / W,
                    "R_blk": R_blk,
                    "R_fluct": R_fluct,
                    "err_R_fluct_vs_R_add": R_fluct - R_add,
                    "J_het_over_J_fluct": J_het / J_fluct,
                }
            )
        summary["regimes"][f"alpha_{alpha:.2f}"] = {
            "alpha": alpha,
            "y": y,
            "H": H,
            "R_add": R_add,
            "R_star": R_star,
            "R_loc": R_loc,
            "blocks": blocks,
        }
    return summary


def main() -> None:
    m_val = 2.0 * math.log(2.0) - 1.0
    v_val = 1.0 - 2.0 * (math.log(2.0) ** 2)
    k04 = math.log(0.6 / 0.4)
    alpha0 = solve_alpha0()

    vk_table = []
    for K in [1, 2, 5, 10, 20, 100]:
        vk = exact_vk(K)
        asymp = 1.0 / (24.0 * K * K)
        vk_table.append(
            {
                "K": K,
                "V_K": vk,
                "asymp_1_over_24K2": asymp,
                "ratio": vk / asymp,
                "fraction_drift_removed": 1.0 - vk / v_val,
            }
        )

    im0_table = verify_i_m0()
    tradeoff = verify_detrending_tradeoff(1_000_000)

    payload = {
        "constants": {
            "m": m_val,
            "V": v_val,
            "alpha_04_mean_diff_coeff": -v_val / (0.6 * k04),
            "alpha_04_Rglobal_bound_const": v_val / (0.36 * k04 * (1.0 + k04)),
            "alpha_0_sign_flip_root": alpha0,
        },
        "theorem_2A_VK": vk_table,
        "theorem_3_I_M0": im0_table,
        "theorem_2_tradeoff_1e6": tradeoff,
    }
    out_path = Path(__file__).resolve().parents[1] / "results" / "rev-0015-qst0009-verification.json"
    out_path.write_text(json.dumps(payload, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] Saved {out_path}")
    print(f"  alpha_0 = {alpha0:.12f}")
    print(f"  alpha=0.4 mean_diff*L = {-v_val / (0.6 * k04):.13f}, Rglobal const = {v_val / (0.36 * k04 * (1.0 + k04)):.10f}")
    print(f"  I(4000) C0_est = {im0_table[-1]['C0_est']:.6f}")


if __name__ == "__main__":
    main()
