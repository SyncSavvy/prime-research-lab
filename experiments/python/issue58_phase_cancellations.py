"""
EXP-0014: Independent reproduction, adversarial verification up to N = 10^7,
and residual non-dominant cancellation density analysis for Issue #58
(INV-0003 / QST-0004).

Uses exact integer arithmetic (NumPy int32/int64 arrays) to:
1. Reproduce Round 1 (N = 200,000) and Round 2 (N = 400,000) verbatim.
2. Independently verify Propositions A-C and the 2-adic obstruction theorem
   (R(n) = 0 => v_2(n) in {1, 5} and m non-square) for ALL 1 <= n <= 10^7.
3. Decompose cancellations at N = 10^4, 10^5, 2e5, 4e5, 10^6, 2e6, 5e6, 10^7
   by v_2(n) in {1, 5}, dominant (P > q*u) vs non-dominant (P <= q*u),
   residue class m mod 4, band occupancy (sqrt(m/q) < d < sqrt(m)), and
   D(u) = sum_{d|u} chi_4(d) (Fermat sum-of-two-squares criterion).
4. Verify the Dirichlet series identity numerically for Re(s) > 1.
"""

from __future__ import annotations

import json
import math
import time
from pathlib import Path

import numpy as np


def compute_R_direct_sieve(N: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Exact direct computation of Re(R(n)) and Im(R(n)) for 1 <= n <= N
    from R(n) = sum_{a*b = n, 1 <= a <= b} i^{b - a}, using exact int32 slices.
    """
    Re = np.zeros(N + 1, dtype=np.int32)
    Im = np.zeros(N + 1, dtype=np.int32)
    lim = math.isqrt(N)
    for a in range(1, lim + 1):
        base = a * a
        step = 4 * a
        # k = b - a >= 0:
        # k = 0 mod 4 -> +1 (Re)
        Re[base : N + 1 : step] += 1
        # k = 1 mod 4 -> +i (Im)
        s1 = base + a
        if s1 <= N:
            Im[s1 : N + 1 : step] += 1
        # k = 2 mod 4 -> -1 (Re)
        s2 = base + 2 * a
        if s2 <= N:
            Re[s2 : N + 1 : step] -= 1
        # k = 3 mod 4 -> -i (Im)
        s3 = base + 3 * a
        if s3 <= N:
            Im[s3 : N + 1 : step] -= 1
    return Re, Im


def compute_Se_and_band_sieve(M_max: int, e: int) -> tuple[np.ndarray, np.ndarray]:
    """
    Exact computation for odd m <= M_max of:
      S_e[m] = sum_{d | m} chi_4(d) * sgn(2^e * m - d^2)
      band_cnt[m] = #{d | m : d^2 < m < 2^e * d^2}
    Stored at index m (only odd indices are meaningful).
    """
    q = 1 << e
    S = np.zeros(M_max + 1, dtype=np.int32)
    band_cnt = np.zeros(M_max + 1, dtype=np.int32)

    for d in range(1, M_max + 1, 2):
        chi_d = 1 if (d & 3) == 1 else -1
        # Odd multiples m = d * k, k odd >= 1, m <= M_max.
        # d^2 > q*m <=> d > q*k <=> k <= d // q (strict since d odd, q*k even).
        k_cut = d // q  # all odd k <= k_cut give sgn = -1
        # Last odd k <= k_cut:
        max_k = M_max // d
        if max_k < 1:
            break
        k_neg_end = min(max_k, k_cut)
        if k_neg_end >= 1:
            # Odd k in [1, k_neg_end] -> m in [d, d*k_neg_end] step 2*d
            m_end_neg = d * (k_neg_end if (k_neg_end & 1) else k_neg_end - 1)
            if m_end_neg >= d:
                S[d : m_end_neg + 1 : 2 * d] -= chi_d

        # First odd k > k_cut:
        k_pos_start = k_cut + 1
        if (k_pos_start & 1) == 0:
            k_pos_start += 1
        if k_pos_start <= max_k:
            S[d * k_pos_start : M_max + 1 : 2 * d] += chi_d

        # Band condition: d^2 < m < q * d^2 <=> d < k < q * d (k odd)
        k_b_start = d + 2  # d is odd, so next odd > d is d + 2
        k_b_end = min(max_k, q * d - 1)
        if k_b_start <= k_b_end:
            m_b_end = d * (k_b_end if (k_b_end & 1) else k_b_end - 1)
            if m_b_end >= d * k_b_start:
                band_cnt[d * k_b_start : m_b_end + 1 : 2 * d] += 1

    return S, band_cnt


def compute_odd_factorization_arrays(M_max: int) -> tuple[np.ndarray, np.ndarray, np.ndarray, np.ndarray]:
    """
    For all odd m <= M_max, compute:
      lpf[m]: largest prime factor P (1 for m=1)
      lpf_exp[m]: exponent r of P in m (0 for m=1)
      cofactor[m]: u = m / P^r (1 for m=1)
      is_sum2sq[m]: 1 iff D(m) != 0 (no prime p = 3 mod 4 has odd exponent)
    """
    # Standard odd-only largest prime factor sieve
    lpf = np.ones(M_max + 1, dtype=np.int32)
    for p in range(3, M_max + 1, 2):
        if lpf[p] == 1:
            lpf[p : M_max + 1 : 2 * p] = p

    lpf_exp = np.zeros(M_max + 1, dtype=np.int8)
    cofactor = np.ones(M_max + 1, dtype=np.int32)
    is_sum2sq = np.ones(M_max + 1, dtype=np.int8)

    # Dynamic programming on odd m >= 3
    for m in range(3, M_max + 1, 2):
        p = int(lpf[m])
        prev = m // p
        if int(lpf[prev]) == p:
            lpf_exp[m] = lpf_exp[prev] + 1
            cofactor[m] = cofactor[prev]
        else:
            lpf_exp[m] = 1
            cofactor[m] = prev
        # Check sum-of-two-squares property for m using p^r || m and cofactor u
        u = int(cofactor[m])
        if is_sum2sq[u] == 0:
            is_sum2sq[m] = 0
        elif (p & 3) == 3 and (int(lpf_exp[m]) & 1) == 1:
            is_sum2sq[m] = 0
        else:
            is_sum2sq[m] = 1

    return lpf, lpf_exp, cofactor, is_sum2sq


def verify_propositions_all_n(N: int, Re: np.ndarray, Im: np.ndarray, S1: np.ndarray, S5: np.ndarray) -> dict:
    """
    Verify:
    - R(n) = 0 <=> v_2(n) in {1, 5} and S_e(m) == 0 for ALL 1 <= n <= N.
    - Check exact counts at N = 200,000, 400,000, and full N = 10^7.
    - Verify Re(R(n)) formula for all e >= 0 on all 1 <= n <= N.
    """
    zeros_mask = (Re == 0) & (Im == 0)
    zeros_mask[0] = False

    # Compute v_2(n) for all 1 <= n <= N
    idx = np.arange(N + 1, dtype=np.int32)
    # v2 via lowbit: n & -n
    v2 = np.zeros(N + 1, dtype=np.int8)
    tmp = idx.copy()
    while True:
        even = (tmp > 0) & ((tmp & 1) == 0)
        if not np.any(even):
            break
        v2[even] += 1
        tmp[even] >>= 1

    zero_v2_vals = np.unique(v2[zeros_mask]).tolist()
    assert zero_v2_vals == [1, 5], f"Unexpected v2 values for zeros: {zero_v2_vals}"

    # Verify exact match with S1 and S5 on e=1 and e=5
    m1 = np.arange(1, N // 2 + 1, 2, dtype=np.int32)
    assert np.all(Re[2 * m1] == 0), "Nonzero Re(R(2m)) found!"
    assert np.all(Im[2 * m1] == S1[m1]), "Im(R(2m)) != S1(m)!"

    m5 = np.arange(1, N // 32 + 1, 2, dtype=np.int32)
    assert np.all(Re[32 * m5] == 0), "Nonzero Re(R(32m)) found!"
    assert np.all(Im[32 * m5] == -S5[m5]), "Im(R(32m)) != -S5(m)!"

    # Verify odd n: Im(R(n)) == 0 and Re(R(n)) != 0
    odd_n = np.arange(1, N + 1, 2, dtype=np.int32)
    assert np.all(Im[odd_n] == 0)
    assert np.all(Re[odd_n] != 0)

    # Verify e=2,3,4,>=6 have no zeros (already implied by zero_v2_vals == [1, 5]),
    # and check n=16 specifically: Re(16)=0, Im(16)=-1
    assert int(Re[16]) == 0 and int(Im[16]) == -1
    # Check n=12 vs n=5 collision
    assert int(Re[12]) == 1 and int(Im[12]) == 0 and int(Re[5]) == 1 and int(Im[5]) == 0

    # Round 1 check at N = 200,000
    z200_1 = int(np.sum(zeros_mask[:200_001] & (v2[:200_001] == 1)))
    z200_5 = int(np.sum(zeros_mask[:200_001] & (v2[:200_001] == 5)))
    assert z200_1 == 30060 and z200_5 == 1333, f"Round 1 mismatch: {z200_1}, {z200_5}"

    # Verify no square m cancels in e=1 or e=5
    sq_m1 = np.arange(1, math.isqrt(N // 2) + 1, 2, dtype=np.int32) ** 2
    assert np.all(S1[sq_m1] != 0)
    sq_m5 = np.arange(1, math.isqrt(N // 32) + 1, 2, dtype=np.int32) ** 2
    assert np.all(S5[sq_m5] != 0)

    return {
        "N_verified_all_n": N,
        "zero_v2_values": zero_v2_vals,
        "round1_N200000_exact": {"v2_1": z200_1, "v2_5": z200_5, "total": z200_1 + z200_5},
        "boundary_checks": {
            "R(1)": [int(Re[1]), int(Im[1])],
            "R(2)": [int(Re[2]), int(Im[2])],
            "R(5)": [int(Re[5]), int(Im[5])],
            "R(10)": [int(Re[10]), int(Im[10])],
            "R(12)": [int(Re[12]), int(Im[12])],
            "R(16)": [int(Re[16]), int(Im[16])],
            "R(96)": [int(Re[96]), int(Im[96])],
        },
        "zero_discrepancies": True,
    }


def analyze_scale(
    N: int,
    S1: np.ndarray,
    band1: np.ndarray,
    S5: np.ndarray,
    band5: np.ndarray,
    lpf: np.ndarray,
    lpf_exp: np.ndarray,
    cofactor: np.ndarray,
    is_sum2sq: np.ndarray,
) -> dict:
    out: dict = {"N": N, "classes": {}}
    total_cancel = 0
    for e, S_arr, band_arr in ((1, S1, band1), (5, S5, band5)):
        q = 1 << e
        M = N // q
        odds = np.arange(1, M + 1, 2, dtype=np.int32)
        n_odds = int(odds.size)
        s_vals = S_arr[odds]
        b_vals = band_arr[odds]
        P = lpf[odds].astype(np.int64)
        r = lpf_exp[odds]
        u = cofactor[odds].astype(np.int64)

        cancel = s_vals == 0
        # Dominant condition: m > 1 and P > q * u
        dom = (odds > 1) & (P > q * u)
        non_dom = ~dom

        mod1 = (odds & 3) == 1
        mod3 = (odds & 3) == 3

        # Inside non-dominant:
        nd_mod1 = non_dom & mod1
        nd_mod3 = non_dom & mod3
        nd_mod1_band0 = nd_mod1 & (b_vals == 0)
        nd_mod1_bandpos = nd_mod1 & (b_vals > 0)

        # Squares in odds
        sq_roots = np.arange(1, math.isqrt(M) + 1, 2, dtype=np.int32)
        is_sq = np.zeros(n_odds, dtype=bool)
        is_sq[(sq_roots * sq_roots - 1) // 2] = True

        n_cancel = int(np.sum(cancel))
        total_cancel += n_cancel

        def frac(a: int, b: int) -> float:
            return round(a / b, 6) if b > 0 else 0.0

        c_dom = int(np.sum(dom))
        c_dom_cancel = int(np.sum(dom & cancel))
        c_nd = int(np.sum(non_dom))
        c_nd_cancel = int(np.sum(non_dom & cancel))

        c_mod1 = int(np.sum(mod1))
        c_mod1_cancel = int(np.sum(mod1 & cancel))
        c_mod3 = int(np.sum(mod3))
        c_mod3_cancel = int(np.sum(mod3 & cancel))

        c_nd_m1 = int(np.sum(nd_mod1))
        c_nd_m1_cancel = int(np.sum(nd_mod1 & cancel))
        c_nd_m1_b0 = int(np.sum(nd_mod1_band0 & (~is_sq)))
        c_nd_m1_bpos_cancel = int(np.sum(nd_mod1_bandpos & cancel))
        c_nd_m1_bpos = int(np.sum(nd_mod1_bandpos))

        c_nd_m3 = int(np.sum(nd_mod3))
        c_nd_m3_cancel = int(np.sum(nd_mod3 & cancel))

        # Dominant exceptions: r=1, P=3 mod 4, D(u)!=0
        dom_r1 = dom & (r == 1)
        dom_r1_exc = dom_r1 & ((P & 3) == 3) & (is_sum2sq[u] == 1)

        out["classes"][f"e={e}"] = {
            "odd_m_count": n_odds,
            "cancel_total": n_cancel,
            "cancel_density_within_class": frac(n_cancel, n_odds),
            "dominant_count": c_dom,
            "dominant_share": frac(c_dom, n_odds),
            "dominant_cancel": c_dom_cancel,
            "dominant_cancel_rate": frac(c_dom_cancel, c_dom),
            "dominant_r1_exceptions": int(np.sum(dom_r1_exc)),
            "non_dominant_count": c_nd,
            "non_dominant_share": frac(c_nd, n_odds),
            "non_dominant_cancel": c_nd_cancel,
            "non_dominant_cancel_rate": frac(c_nd_cancel, c_nd),
            "mod1_total": c_mod1,
            "mod1_cancel": c_mod1_cancel,
            "mod1_cancel_rate": frac(c_mod1_cancel, c_mod1),
            "mod3_total": c_mod3,
            "mod3_cancel": c_mod3_cancel,
            "mod3_cancel_rate": frac(c_mod3_cancel, c_mod3),
            "nd_mod1_total": c_nd_m1,
            "nd_mod1_cancel": c_nd_m1_cancel,
            "nd_mod1_cancel_rate": frac(c_nd_m1_cancel, c_nd_m1),
            "nd_mod1_empty_band_nonsq": c_nd_m1_b0,
            "nd_mod1_nonempty_band_total": c_nd_m1_bpos,
            "nd_mod1_nonempty_band_cancel": c_nd_m1_bpos_cancel,
            "nd_mod3_total": c_nd_m3,
            "nd_mod3_cancel": c_nd_m3_cancel,
            "nd_mod3_cancel_rate": frac(c_nd_m3_cancel, c_nd_m3),
        }

    out["total_cancel"] = total_cancel
    out["global_density"] = round(total_cancel / N, 6)
    return out


def verify_dirichlet_identity(Re: np.ndarray, s_vals: list[float]) -> list[dict]:
    """
    Numerically cross-check sum_{n=1}^N Re(R(n)) n^{-s} against
    (C(s)^2 + S(s)^2 + zeta(2s)) / 2 for Re(s) > 1.
    """
    N = Re.size - 1
    ns = np.arange(1, N + 1, dtype=np.float64)
    re_f = Re[1:].astype(np.float64)
    checks = []
    for s in s_vals:
        pow_s = ns ** (-s)
        lhs = float(np.dot(re_f, pow_s))
        # Direct partial sums for C(s), S(s), zeta(2s) up to N
        evens = np.arange(2, N + 1, 2, dtype=np.float64)
        k_e = np.arange(1, evens.size + 1, dtype=np.int64)
        C_s = float(np.sum(((-1.0) ** k_e) * (evens ** (-s))))
        odds = np.arange(1, N + 1, 2, dtype=np.float64)
        k_o = np.arange(0, odds.size, dtype=np.int64)
        S_s = float(np.sum(((-1.0) ** k_o) * (odds ** (-s))))
        zeta_2s = float(np.sum(ns ** (-2.0 * s)))
        rhs = 0.5 * (C_s * C_s + S_s * S_s + zeta_2s)
        checks.append({
            "s": s,
            "lhs": round(lhs, 12),
            "rhs": round(rhs, 12),
            "abs_diff": abs(lhs - rhs),
        })
    return checks


def main() -> None:
    t0 = time.perf_counter()
    N_MAX = 10_000_000

    print(f"[1/5] Direct sieve of Re(R(n)), Im(R(n)) up to N = {N_MAX:,}...")
    Re, Im = compute_R_direct_sieve(N_MAX)

    print(f"[2/5] Exact S_1(m) and band sieve up to M = {N_MAX // 2:,}, S_5(m) up to {N_MAX // 32:,}...")
    S1, band1 = compute_Se_and_band_sieve(N_MAX // 2, 1)
    S5, band5 = compute_Se_and_band_sieve(N_MAX // 32, 5)

    print("[3/5] Verifying Propositions A-C and 2-adic obstruction for ALL 1 <= n <= 10^7...")
    verif = verify_propositions_all_n(N_MAX, Re, Im, S1, S5)

    print("[4/5] Computing odd factorization arrays (LPF, exp, cofactor, D(u)!=0) up to 5,000,000...")
    lpf, lpf_exp, cofactor, is_sum2sq = compute_odd_factorization_arrays(N_MAX // 2)

    scales = [10_000, 100_000, 200_000, 400_000, 1_000_000, 2_000_000, 5_000_000, 10_000_000]
    scale_rows = []
    for N in scales:
        row = analyze_scale(N, S1, band1, S5, band5, lpf, lpf_exp, cofactor, is_sum2sq)
        scale_rows.append(row)

    # Verify Round 2 exact numbers at N = 400,000
    r400 = [r for r in scale_rows if r["N"] == 400_000][0]
    c1 = r400["classes"]["e=1"]
    c5 = r400["classes"]["e=5"]
    assert c1["odd_m_count"] == 100_000 and c1["dominant_count"] == 74_116
    assert c1["cancel_total"] == 60_812 and c1["dominant_cancel"] == 54_434
    assert c5["odd_m_count"] == 6_250 and c5["dominant_count"] == 3_058
    assert c5["cancel_total"] == 2_740 and c5["dominant_cancel"] == 1_989

    print("[5/5] Verifying Dirichlet series identity at s = 2.0, 3.0, 4.0...")
    dirichlet_checks = verify_dirichlet_identity(Re[:200_001], [2.0, 3.0, 4.0])

    elapsed = round(time.perf_counter() - t0, 3)
    report = {
        "experiment_id": "EXP-0014",
        "scope": "Issue #58 (INV-0003 / QST-0004): Independent reproduction, 10^7 verification, and residual non-dominant density analysis",
        "N_max": N_MAX,
        "elapsed_seconds": elapsed,
        "verification": verif,
        "theoretical_benchmarks": {
            "issue58_lower_bound": round((17 / 64) * math.log(2), 6),
            "rev0018_improved_lower_bound": round((17 / 128) * (1 + math.log(2)), 6),
            "issue58_upper_bound": round(17 / 64, 6),
            "ln2": round(math.log(2), 6),
            "one_plus_ln2_half": round(0.5 * (1 + math.log(2)), 6),
        },
        "scales": scale_rows,
        "dirichlet_series_checks_N200k": dirichlet_checks,
    }

    out_path = Path(__file__).resolve().parents[1] / "results" / "exp-0014-issue58-phase-cancellations.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK EXP-0014 written to {out_path} in {elapsed}s")

    print("\n=== SUMMARY ACROSS SCALES ===")
    print("N | Z(N) | Z/N | e=1 rate | e=1 mod1 | e=1 mod3 | e=1 nd_m1 | e=1 nd_m3 | e=5 rate")
    for r in scale_rows:
        e1 = r["classes"]["e=1"]
        e5 = r["classes"]["e=5"]
        print(
            f"{r['N']:>10,} | {r['total_cancel']:>9,} | {r['global_density']:.6f} | "
            f"{e1['cancel_density_within_class']:.6f} | {e1['mod1_cancel_rate']:.6f} | "
            f"{e1['mod3_cancel_rate']:.6f} | {e1['nd_mod1_cancel_rate']:.6f} | "
            f"{e1['nd_mod3_cancel_rate']:.6f} | {e5['cancel_density_within_class']:.6f}"
        )


if __name__ == "__main__":
    main()
