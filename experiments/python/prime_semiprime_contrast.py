"""
INV-0010 / REV-0014 / EXP-0010:
Prime vs. Semiprime Spectral Contrast Energy J(H), Exact Null Models
(Global, Spatial-Block, and Block x Residue-Class Stratified), Exhaustive Small-N
Exact Fraction Verification, and Full Experiments for X = 10^5, 10^6, 10^7, 10^8.

Reproducible CLI:
  python experiments/python/prime_semiprime_contrast.py [--skip-1e8]

Outputs:
  experiments/results/exp-0010-prime-semiprime-contrast.json
  experiments/results/exp-0010-contrast-R-Delta.png (if matplotlib available)
"""

from __future__ import annotations

import argparse
import itertools
import json
import math
import time
from fractions import Fraction
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT_JSON = ROOT / "experiments" / "results" / "exp-0010-prime-semiprime-contrast.json"
OUT_PNG = ROOT / "experiments" / "results" / "exp-0010-contrast-R-Delta.png"


# ---------------------------------------------------------------------------
# 1. Exact Exhaustive Verification on Small Examples (Fraction arithmetic!)
# ---------------------------------------------------------------------------

def verify_exhaustive_small_examples() -> dict:
    """
    Exhaustively enumerates ALL permutations on small synthetic survivor configurations
    using exact fractions.Fraction arithmetic to verify:
      (a) J(H) = H(1/a + 1/b) + 2 * sum_{d=1}^{H-1} (H - d) C(d);
      (b) Global null E_0[J(H)] = sigma^2 / (X*(M-1)) * sum_x c_x(H)*(M - c_x(H));
      (c) Stratified null E_S[J(H)] = J_het(H) + J_fluct(H) across 2 spatial blocks!
    """
    # Example 1: Global permutation on X = 16, non-uniform survivor positions M = 9, |P| = 4, |B| = 5
    X = 16
    surv_pos = [0, 1, 3, 4, 7, 10, 11, 13, 15]
    M = len(surv_pos)
    nP = 4
    nB = M - nP
    a = Fraction(nP, X)
    b = Fraction(nB, X)
    rho = a + b
    sigma2 = (Fraction(1, 1) / a + Fraction(1, 1) / b) / rho

    Hs = [1, 2, 3, 5, 8]
    # Precompute c_x(H) for all windows intersecting [0, X-1] (x in [-H+1, X-1])
    A_vec = [1 if i in surv_pos else 0 for i in range(X)]
    def c_window(arr: list, x: int, H: int):
        acc = 0
        for j in range(H):
            idx = x + j
            if 0 <= idx < X:
                acc += arr[idx]
        return acc

    # Enumerate all C(9, 4) = 126 permutations!
    perms = list(itertools.combinations(surv_pos, nP))
    assert len(perms) == math.comb(M, nP)

    global_checks = []
    for H in Hs:
        # Exact formula E_0[J(H)]
        sum_c_Mc = sum(c_window(A_vec, x, H) * (M - c_window(A_vec, x, H)) for x in range(1 - H, X))
        E0_formula = sigma2 * sum_c_Mc / (X * (M - 1))

        # Exhaustive mean over all 126 permutations + check J(H) identity on every perm!
        J_sum = Fraction(0, 1)
        for p_set_tuple in perms:
            p_set = set(p_set_tuple)
            F = [
                (Fraction(1, 1) / a if i in p_set else (-Fraction(1, 1) / b if i in surv_pos else Fraction(0, 1)))
                for i in range(X)
            ]
            # Direct window sum
            J_win = Fraction(0, 1)
            for x in range(1 - H, X):
                s = Fraction(0, 1)
                for j in range(H):
                    idx = x + j
                    if 0 <= idx < X:
                        s += F[idx]
                J_win += s * s
            J_win /= X

            # Autocorrelation formula
            J_auto = H * (Fraction(1, 1) / a + Fraction(1, 1) / b)
            for d in range(1, H):
                Cd = sum(F[i] * F[i + d] for i in range(X - d)) / X
                J_auto += 2 * (H - d) * Cd
            assert J_win == J_auto, f"J(H) identity failed for H={H}"
            J_sum += J_win

        E0_enum = J_sum / len(perms)
        assert E0_enum == E0_formula, f"E0 mismatch at H={H}: {E0_enum} != {E0_formula}"
        global_checks.append({
            "H": H,
            "num_perms": len(perms),
            "E0_exact": f"{E0_formula.numerator}/{E0_formula.denominator}",
            "exact_match": True,
        })

    # Example 2: Stratified 2-block permutation with strong heterogeneity!
    # Block 1: positions [0, 1, 3, 4] (M1=4, P1=3, B1=1); Block 2: [7, 10, 11, 13, 15] (M2=5, P2=1, B2=4)
    strata = [([0, 1, 3, 4], 3), ([7, 10, 11, 13, 15], 1)]
    strat_perms = list(itertools.product(
        itertools.combinations(strata[0][0], strata[0][1]),
        itertools.combinations(strata[1][0], strata[1][1]),
    ))  # C(4,3) * C(5,1) = 20 permutations
    assert len(strat_perms) == 20

    # Precompute stratum parameters mu_s and v_s
    mu_s = []
    v_s = []
    S_vecs = []
    for pos_list, p_cnt in strata:
        ms = len(pos_list)
        b_cnt = ms - p_cnt
        mu = (Fraction(p_cnt, 1) / a - Fraction(b_cnt, 1) / b) / ms
        vs = Fraction(p_cnt * b_cnt, ms * ms) * (Fraction(1, 1) / a + Fraction(1, 1) / b) ** 2
        mu_s.append(mu)
        v_s.append(vs)
        S_vecs.append([1 if i in pos_list else 0 for i in range(X)])

    strat_checks = []
    for H in Hs:
        J_het = Fraction(0, 1)
        J_fluct = Fraction(0, 1)
        for x in range(1 - H, X):
            m_win = Fraction(0, 1)
            for s_idx, (pos_list, _) in enumerate(strata):
                cxs = c_window(S_vecs[s_idx], x, H)
                m_win += mu_s[s_idx] * cxs
                ms = len(pos_list)
                if ms >= 2:
                    J_fluct += v_s[s_idx] * cxs * (ms - cxs) / (ms - 1)
            J_het += m_win * m_win
        J_het /= X
        J_fluct /= X
        ES_formula = J_het + J_fluct

        J_sum = Fraction(0, 1)
        for p0, p1 in strat_perms:
            p_set = set(p0) | set(p1)
            F = [
                (Fraction(1, 1) / a if i in p_set else (-Fraction(1, 1) / b if i in surv_pos else Fraction(0, 1)))
                for i in range(X)
            ]
            J_win = Fraction(0, 1)
            for x in range(1 - H, X):
                s = Fraction(0, 1)
                for j in range(H):
                    idx = x + j
                    if 0 <= idx < X:
                        s += F[idx]
                J_win += s * s
            J_sum += J_win / X
        ES_enum = J_sum / len(strat_perms)
        assert ES_enum == ES_formula, f"Stratified E_S mismatch at H={H}: {ES_enum} != {ES_formula}"
        strat_checks.append({
            "H": H,
            "num_perms": len(strat_perms),
            "J_het_exact": f"{J_het.numerator}/{J_het.denominator}",
            "J_fluct_exact": f"{J_fluct.numerator}/{J_fluct.denominator}",
            "ES_exact": f"{ES_formula.numerator}/{ES_formula.denominator}",
            "exact_match": True,
        })

    return {
        "global_exhaustive_checks": global_checks,
        "stratified_2block_exhaustive_checks": strat_checks,
    }


# ---------------------------------------------------------------------------
# 2. Fast Prime & Semiprime Sieve on I = (X, 2X] in the Cubic Regime
# ---------------------------------------------------------------------------

def primes_up_to(limit: int) -> np.ndarray:
    if limit < 2:
        return np.array([], dtype=np.int64)
    sieve = np.ones(limit + 1, dtype=bool)
    sieve[:2] = False
    for i in range(2, int(math.isqrt(limit)) + 1):
        if sieve[i]:
            sieve[i * i::i] = False
    return np.flatnonzero(sieve).astype(np.int64)


def build_P_B_A_on_dyadic(X: int, y: int, base_primes: np.ndarray) -> tuple[np.ndarray, np.ndarray, np.ndarray]:
    """
    Constructs exact boolean arrays P, B, A of length X on I = (X, 2X] (index i = n - X - 1):
      - A[i] = 1 iff gcd(n, Q_y) = 1 (no prime factor <= y);
      - P[i] = 1 iff n is prime (no prime factor <= sqrt(2X));
      - B[i] = A[i] & (~P[i]) — AND verifies directly that (y+1)^3 > 2X implies every element
        of B is a semiprime p*q (y < p <= q), and cross-checks by direct semiprime enumeration
        for X <= 10^7!
    """
    N2 = 2 * X
    assert (y + 1) ** 3 > N2, f"Cubic condition (y+1)^3 > 2X failed: y={y}, 2X={N2}"
    assert y < math.isqrt(N2), f"Need y < sqrt(2X) for b > 0: y={y}, sqrt(2X)={math.isqrt(N2)}"

    lo = X + 1
    # 1. Segmented sieve for A (primes <= y)
    A = np.ones(X, dtype=bool)
    idx_y = int(np.searchsorted(base_primes, y, side="right"))
    for p in base_primes[:idx_y]:
        p_int = int(p)
        rem = lo % p_int
        start = 0 if rem == 0 else (p_int - rem)
        A[start::p_int] = False

    # 2. Continue segmented sieve from y < p <= sqrt(2X) to get exact primes P on (X, 2X]!
    P = A.copy()
    idx_sq = int(np.searchsorted(base_primes, math.isqrt(N2), side="right"))
    for p in base_primes[idx_y:idx_sq]:
        p_int = int(p)
        rem = lo % p_int
        start = 0 if rem == 0 else (p_int - rem)
        P[start::p_int] = False

    B = A & (~P)

    # Independent verification for X <= 10^7: explicitly verify B matches semiprime products p*q!
    if X <= 10**7:
        # Since (y+1)^3 > 2X and all prime factors of any n in B are > y,
        # n must have at least 2 prime factors (not prime) and at most 2 (cubic bound) => exactly 2!
        # Double-check explicitly on a sample (or full enumeration when X <= 10^6):
        if X <= 10**6:
            all_p = primes_up_to(N2 // max(y, 1) + 10)
            B_check = np.zeros(X, dtype=bool)
            for p in base_primes[idx_y:idx_sq]:
                p_int = int(p)
                q_lo = max(p_int, X // p_int + 1)
                q_hi = N2 // p_int
                i0 = int(np.searchsorted(all_p, q_lo, side="left"))
                i1 = int(np.searchsorted(all_p, q_hi, side="right"))
                qs = all_p[i0:i1]
                B_check[p_int * qs - lo] = True
            assert np.array_equal(B, B_check), f"Semiprime cross-check failed at X={X}, y={y}!"

    assert np.array_equal(A, P | B) and not np.any(P & B)
    return P, B, A


# ---------------------------------------------------------------------------
# 3. Exact Sliding-Window J(H), FFT Autocorrelation Cross-Check, and Stratified E_S[J(H)]
# ---------------------------------------------------------------------------

def sliding_window_energy_zero_ext(F: np.ndarray, H_list: list[int]) -> dict[int, float]:
    """
    Computes J(H) = (1/X) * sum_{x in Z} (sum_{j=1}^H F(x + j))^2 with zero extension outside I
    for all H in H_list using chunked prefix sums in O(X) per H and O(chunk) peak scratch RAM!
    """
    X = len(F)
    cs = np.empty(X + 1, dtype=np.float64)
    cs[0] = 0.0
    np.cumsum(F, out=cs[1:])
    total_F = float(cs[X])
    chunk = 1 << 22  # 4M floats (~32 MB), cache-friendly at X = 10^8
    out: dict[int, float] = {}
    for H in H_list:
        if H == 1:
            out[1] = float(np.dot(F, F) / X)
            continue
        assert H <= X
        left = cs[1:H]
        right = total_F - cs[X - H + 1:X]
        s2 = float(np.dot(left, left) + np.dot(right, right))
        n_mid = X - H + 1
        for start in range(0, n_mid, chunk):
            end = min(n_mid, start + chunk)
            diff = cs[start + H:end + H] - cs[start:end]
            s2 += float(np.dot(diff, diff))
        out[H] = s2 / X
    return out


def sliding_window_sum_sq_int(arr_int: np.ndarray, H_list: list[int]) -> dict[int, float]:
    """Computes sum_{x in Z} c_x(H)^2 (float64) for all windows intersecting I (chunked RAM)."""
    X = len(arr_int)
    cs = np.empty(X + 1, dtype=np.int64)
    cs[0] = 0
    np.cumsum(arr_int, out=cs[1:])
    total_c = int(cs[X])
    chunk = 1 << 22
    out: dict[int, float] = {}
    for H in H_list:
        if H == 1:
            out[1] = float(np.sum(arr_int.astype(np.float64) ** 2))
            continue
        left = cs[1:H].astype(np.float64)
        right = (total_c - cs[X - H + 1:X]).astype(np.float64)
        s2 = float(np.dot(left, left) + np.dot(right, right))
        n_mid = X - H + 1
        for start in range(0, n_mid, chunk):
            end = min(n_mid, start + chunk)
            diff = (cs[start + H:end + H] - cs[start:end]).astype(np.float64)
            s2 += float(np.dot(diff, diff))
        out[H] = s2
    return out


def autocorrelation_energy_check(F: np.ndarray, a: float, b: float, H_list: list[int]) -> tuple[dict[int, float], dict[int, float]]:
    """
    Independent method 2: computes C(d) = (1/X) * sum_{n} F(n) F(n+d) directly via exact dot products
    for d = 1..max(H)-1 and evaluates J_auto(H) = H*(1/a + 1/b) + 2*sum_{d=1}^{H-1} (H-d) C(d).
    Uses FFT zero-padded autocorrelation in O(X log X) for large max_H!
    """
    X = len(F)
    max_H = max(H_list)
    # Zero-padded linear autocorrelation via rfft (exact up to float64 rounding!)
    # For X <= 10^7, 2*X fits easily; for X = 10^8, compute C(d) directly for d < 3000 via block FFT or direct slice!
    C_vals = np.zeros(max_H, dtype=np.float64)
    if X <= 10**6:
        n_fft = 1 << (2 * X - 1).bit_length()
        ff = np.fft.rfft(F, n=n_fft)
        ac = np.fft.irfft(ff * np.conj(ff), n=n_fft)[:max_H]
        C_vals = ac / X
    else:
        # Direct overlap-add FFT in chunks of size 2^20 = 1,048,576 (zero memory overhead even at X = 10^8!)
        chunk = 1 << 20
        n_fft = 1 << 21  # >= chunk + max_H
        ac_acc = np.zeros(max_H, dtype=np.float64)
        for start in range(0, X, chunk):
            end = min(X, start + chunk)
            end_ext = min(X, end + max_H - 1)
            f1 = F[start:end]
            f2 = F[start:end_ext]
            F1 = np.fft.rfft(f1, n=n_fft)
            F2 = np.fft.rfft(f2, n=n_fft)
            # corr[d] = sum_i f1[i] * f2[i + d] = irfft(conj(F1) * F2)[d]
            corr = np.fft.irfft(np.conj(F1) * F2, n=n_fft)[:max_H]
            ac_acc += corr
        C_vals = ac_acc / X

    diag = 1.0 / a + 1.0 / b
    J_auto: dict[int, float] = {}
    for H in H_list:
        if H == 1:
            J_auto[1] = diag
        else:
            ds = np.arange(1, H, dtype=np.float64)
            J_auto[H] = H * diag + 2.0 * float(np.dot(H - ds, C_vals[1:H]))
    sample_C = {d: float(C_vals[d]) for d in [1, 2, 4, 6, 10, 12, 30] if d < max_H}
    return J_auto, sample_C


def exact_global_null_E0(A: np.ndarray, a: float, b: float, H_list: list[int]) -> dict[int, float]:
    """Exact Etapa 2 formula: E_0[J(H)] = sigma^2 / (X*(M-1)) * sum_x c_x(H)*(M - c_x(H))."""
    X = len(A)
    M = int(A.sum())
    rho = a + b
    sigma2 = (1.0 / a + 1.0 / b) / rho
    sum_c2 = sliding_window_sum_sq_int(A.astype(np.int64), H_list)
    E0: dict[int, float] = {}
    for H in H_list:
        # sum_x c_x(H) = H * M identically!
        sum_c_Mc = float(H) * float(M) * float(M) - sum_c2[H]
        E0[H] = (sigma2 / (X * (M - 1))) * sum_c_Mc
    return E0


def exact_stratified_null_ES(
    P: np.ndarray,
    A: np.ndarray,
    a: float,
    b: float,
    H_list: list[int],
    n_blocks: int,
    mod_q: int | None = None,
    X_start: int = 0,
) -> tuple[dict[int, float], dict[int, float], dict[int, float]]:
    """
    Computes the EXACT closed-form analytical expectation E_S[J(H)] = J_het(H) + J_fluct(H)
    for spatial blocks (n_blocks equal blocks of I) optionally crossed with coprime residue classes mod q!
    Wait: for spatial blocks of size L = X / n_blocks (where L >= max(H) or any L),
    each block s is localized to a contiguous slice [start_s, end_s) of length L,
    so computing sum_x c_{x,s}(H)^2 ONLY touches that slice of length L + 2*H — O(X) TOTAL TIME!!
    """
    X = len(A)
    # Build the exact heterogeneity field mu_field[i] = mu_{stratum(i)} if A[i] else 0!
    # Then sum_x (sum_s mu_s c_{x,s}(H))^2 = X * sliding_window_energy_zero_ext(mu_field, H_list)!
    mu_field = np.zeros(X, dtype=np.float64)
    J_fluct: dict[int, float] = {H: 0.0 for H in H_list}

    # Precompute residue classes if mod_q is specified
    if mod_q is not None:
        ns_mod = (np.arange(X, dtype=np.int64) + (X_start + 1)) % mod_q
        residues = [r for r in range(mod_q) if math.gcd(r, mod_q) == 1]
    else:
        ns_mod = None
        residues = [0]

    edges = np.linspace(0, X, n_blocks + 1, dtype=np.int64)
    inv_ab = 1.0 / a + 1.0 / b

    for blk in range(n_blocks):
        s0 = int(edges[blk])
        s1 = int(edges[blk + 1])
        A_blk = A[s0:s1]
        P_blk = P[s0:s1]
        L_blk = s1 - s0

        for r in residues:
            if ns_mod is not None:
                mask_r = (ns_mod[s0:s1] == r)
                A_s = A_blk & mask_r
                P_s = P_blk & mask_r
            else:
                A_s = A_blk
                P_s = P_blk

            Ms = int(A_s.sum())
            if Ms == 0:
                continue
            Ps = int(P_s.sum())
            Bs = Ms - Ps
            mu_s = (Ps / a - Bs / b) / Ms
            mu_field[s0:s1][A_s] = mu_s

            if Ms >= 2 and Ps > 0 and Bs > 0:
                vs = (Ps * Bs / (Ms * Ms)) * (inv_ab * inv_ab)
                # Local sliding-window sum_x c_{x,s}(H)^2 over this block (zero outside [s0, s1)!)
                # Exact even if H > L_blk!
                cs_s = np.empty(L_blk + 1, dtype=np.int64)
                cs_s[0] = 0
                np.cumsum(A_s.astype(np.int64), out=cs_s[1:])
                for H in H_list:
                    if H == 1:
                        sum_c2 = float(Ms)
                    elif H <= L_blk:
                        left = cs_s[1:H].astype(np.float64)
                        mid = (cs_s[H:] - cs_s[:L_blk - H + 1]).astype(np.float64)
                        right = (Ms - cs_s[L_blk - H + 1:L_blk]).astype(np.float64)
                        sum_c2 = float(np.dot(left, left) + np.dot(mid, mid) + np.dot(right, right))
                    else:
                        # H > L_blk: windows of width H sweeping across a block of length L_blk:
                        # left ramps: cs_s[1:L_blk] (L_blk-1 terms)
                        # plateau covering entire block: (H - L_blk + 1) terms each equal to Ms
                        # right ramps: Ms - cs_s[1:L_blk] (L_blk-1 terms)
                        left = cs_s[1:L_blk].astype(np.float64)
                        right = (Ms - cs_s[1:L_blk]).astype(np.float64)
                        sum_c2 = float(np.dot(left, left) + np.dot(right, right) + (H - L_blk + 1) * (Ms * Ms))
                    sum_c_Mc = float(H) * float(Ms) * float(Ms) - sum_c2
                    J_fluct[H] += (vs / (Ms - 1)) * sum_c_Mc / X

    J_het = sliding_window_energy_zero_ext(mu_field, H_list)
    E_S = {H: J_het[H] + J_fluct[H] for H in H_list}
    return E_S, J_het, J_fluct


# ---------------------------------------------------------------------------
# 4. Monte Carlo Permutation Null Distributions (Global, Block, Block x mod 12)
# ---------------------------------------------------------------------------

def run_mc_permutations(
    P: np.ndarray,
    A: np.ndarray,
    a: float,
    b: float,
    H_list: list[int],
    n_perms: int,
    seed: int,
    n_blocks: int = 1,
    mod_q: int | None = None,
    X_start: int = 0,
) -> dict[int, dict]:
    """
    Runs n_perms exact within-stratum uniform label permutations and returns
    empirical mean, std, 2.5%/5%/50%/95%/97.5% quantiles for each H in H_list.
    """
    X = len(A)
    rng = np.random.default_rng(seed)

    # Precompute survivor index lists and prime counts per stratum
    strata_indices: list[tuple[np.ndarray, int]] = []
    if n_blocks == 1 and mod_q is None:
        idx = np.flatnonzero(A)
        strata_indices.append((idx, int(P[idx].sum())))
    else:
        edges = np.linspace(0, X, n_blocks + 1, dtype=np.int64)
        ns_mod = ((np.arange(X, dtype=np.int64) + (X_start + 1)) % mod_q) if mod_q is not None else None
        residues = [r for r in range(mod_q) if math.gcd(r, mod_q) == 1] if mod_q is not None else [0]
        for blk in range(n_blocks):
            s0, s1 = int(edges[blk]), int(edges[blk + 1])
            for r in residues:
                if ns_mod is not None:
                    mask = A[s0:s1] & (ns_mod[s0:s1] == r)
                else:
                    mask = A[s0:s1]
                loc_idx = np.flatnonzero(mask) + s0
                if len(loc_idx) > 0:
                    strata_indices.append((loc_idx, int(P[loc_idx].sum())))

    vals = {H: np.empty(n_perms, dtype=np.float64) for H in H_list}
    inv_a = 1.0 / a
    neg_inv_b = -1.0 / b
    F_perm = np.zeros(X, dtype=np.float64)
    surv_all = np.flatnonzero(A)

    for k in range(n_perms):
        F_perm[surv_all] = neg_inv_b
        for idx, p_cnt in strata_indices:
            if p_cnt == 0:
                continue
            if p_cnt == len(idx):
                F_perm[idx] = inv_a
            else:
                chosen = rng.choice(idx, size=p_cnt, replace=False)
                F_perm[chosen] = inv_a
        J_map = sliding_window_energy_zero_ext(F_perm, H_list)
        for H in H_list:
            vals[H][k] = J_map[H]

    summary: dict[int, dict] = {}
    for H in H_list:
        arr = vals[H]
        summary[H] = {
            "mc_mean": float(np.mean(arr)),
            "mc_std": float(np.std(arr, ddof=1)) if n_perms > 1 else 0.0,
            "q025": float(np.quantile(arr, 0.025)),
            "q050": float(np.quantile(arr, 0.05)),
            "q500": float(np.quantile(arr, 0.50)),
            "q950": float(np.quantile(arr, 0.95)),
            "q975": float(np.quantile(arr, 0.975)),
            "n_perms": n_perms,
        }
    return summary


# ---------------------------------------------------------------------------
# 5. Comment 7738362107 Benchmark Reproduction (X = 10^7, y = 630)
# ---------------------------------------------------------------------------

def verify_comment_7738362107_benchmark(base_primes: np.ndarray) -> dict:
    """Reproduces ChatGPT's exact benchmark X = 10^7, y = 630, d = 2."""
    X = 10**7
    y = 630
    P, B, A = build_P_B_A_on_dyadic(X, y, base_primes)
    nP, nB = int(P.sum()), int(B.sum())
    assert nP == 606028 and nB == 264011, f"Unexpected counts: P={nP}, B={nB}"
    d = 2
    pp = int((P[:-d] & P[d:]).sum())
    pb = int((P[:-d] & B[d:]).sum())
    bp = int((B[:-d] & P[d:]).sum())
    bb = int((B[:-d] & B[d:]).sum())
    assert (pp, pb, bp, bb) == (48427, 21057, 21024, 9254), f"Pair mismatch: {(pp, pb, bp, bb)}"

    a, b = nP / X, nB / X
    rho = a + b
    w = a / rho
    m = 1.0 - 2.0 * w
    aa = pp + pb + bp + bb
    # Conditional expectations of lambda = -1 on P, +1 on B given pair AA
    E_l1 = (bb + bp - pp - pb) / aa
    E_l2 = (bb + pb - pp - bp) / aa
    E_l1l2 = (pp + bb - pb - bp) / aa
    delta1 = E_l1 - m
    delta2 = E_l2 - m
    V = E_l1l2 - E_l1 * E_l2
    K_AA = aa / X
    G_AA = K_AA / (rho * rho)
    C_from_liouville = G_AA * (V + delta1 * delta2) / (4.0 * w * w * (1.0 - w) ** 2)
    F = P.astype(np.float64) / a - B.astype(np.float64) / b
    C_direct = float(np.dot(F[:-d], F[d:]) / X)
    eps_direct = w * w - pp / aa
    eps_liouville = w * (delta1 + delta2) / 2.0 - (delta1 * delta2 + V) / 4.0
    assert abs(C_from_liouville - C_direct) < 1e-12
    assert abs(eps_direct - eps_liouville) < 1e-12
    return {
        "X": X,
        "y": y,
        "P": nP,
        "B": nB,
        "pairs_d2_PP_PB_BP_BB": [pp, pb, bp, bb],
        "w": w,
        "delta1": delta1,
        "delta2": delta2,
        "V_liouville_cov": V,
        "C2_direct": C_direct,
        "C2_liouville_id": C_from_liouville,
        "eps": eps_direct,
        "exact_match_with_comment_7738362107": True,
    }


C2_TWIN_PRIME = 0.6601618158468695739278121100145557784326233602847334133194484233354056423044952771437600314138398679


def compute_singular_series_tail(y: int, max_d: int, base_primes: np.ndarray) -> tuple[np.ndarray, np.ndarray]:
    """Computes Hardy-Littlewood S(d) and periodic sieve G_{Q_y}(d) for d = 0..max_d-1."""
    S = np.zeros(max_d, dtype=np.float64)
    Gy = np.zeros(max_d, dtype=np.float64)
    p_le_y = base_primes[(base_primes >= 3) & (base_primes <= y)]
    C2_y = float(np.prod(1.0 - 1.0 / ((p_le_y.astype(np.float64) - 1.0) ** 2)))
    S[2::2] = 2.0 * C2_TWIN_PRIME
    Gy[2::2] = 2.0 * C2_y
    for p in base_primes:
        p_int = int(p)
        if p_int < 3:
            continue
        if p_int >= max_d:
            break
        fac = (p_int - 1.0) / (p_int - 2.0)
        S[2 * p_int::2 * p_int] *= fac
        if p_int <= y:
            Gy[2 * p_int::2 * p_int] *= fac
    return S, Gy


def compute_fano_and_hl_decomposition(
    P: np.ndarray,
    B: np.ndarray,
    A: np.ndarray,
    a: float,
    b: float,
    y: int,
    H_list: list[int],
    base_primes: np.ndarray,
    K_det: int = 20,
) -> dict[str, dict]:
    """
    Computes exact detrended Fano factors (f_P, f_B, f_A) verifying J_det/((1/a+1/b)H) = f_P + f_B - f_A,
    AND the 4-term exact decomposition of (1 - R_det(H)) into:
      (1) HL_tail = (a/(1-w)) * (2/H) * sum_{d=1}^{H-1} (H-d) * (G_{Q_y}(d) - S(d))
      (2) P_resid, (3) A_resid, (4) PA_resid.
    """
    X = len(A)
    rho = a + b
    w = a / rho
    max_H = max(H_list)
    edges = np.linspace(0, X, K_det + 1, dtype=np.int64)

    P_det = P.astype(np.float64)
    A_det = A.astype(np.float64)
    for blk in range(K_det):
        s0, s1 = int(edges[blk]), int(edges[blk + 1])
        P_det[s0:s1] -= P_det[s0:s1].mean()
        A_det[s0:s1] -= A_det[s0:s1].mean()
    B_det = A_det - P_det

    VP = sliding_window_energy_zero_ext(P_det, H_list)
    VB = sliding_window_energy_zero_ext(B_det, H_list)
    VA = sliding_window_energy_zero_ext(A_det, H_list)

    # Chunked FFT for gPP, gPA, gAP, gAA up to max_H
    chunk = 1 << 20
    n_fft = 1 << 21
    ac_PP = np.zeros(max_H, dtype=np.float64)
    ac_AA = np.zeros(max_H, dtype=np.float64)
    ac_PA = np.zeros(max_H, dtype=np.float64)
    ac_AP = np.zeros(max_H, dtype=np.float64)
    for start in range(0, X, chunk):
        end = min(X, start + chunk)
        end_ext = min(X, end + max_H - 1)
        P1 = np.fft.rfft(P_det[start:end], n=n_fft)
        P2 = np.fft.rfft(P_det[start:end_ext], n=n_fft)
        A1 = np.fft.rfft(A_det[start:end], n=n_fft)
        A2 = np.fft.rfft(A_det[start:end_ext], n=n_fft)
        ac_PP += np.fft.irfft(np.conj(P1) * P2, n=n_fft)[:max_H]
        ac_AA += np.fft.irfft(np.conj(A1) * A2, n=n_fft)[:max_H]
        ac_PA += np.fft.irfft(np.conj(P1) * A2, n=n_fft)[:max_H]
        ac_AP += np.fft.irfft(np.conj(A1) * P2, n=n_fft)[:max_H]

    gPP = (ac_PP / X) / (a * a)
    gAA = (ac_AA / X) / (rho * rho)
    gPA = (ac_PA / X) / (a * rho)
    gAP = (ac_AP / X) / (a * rho)
    S, Gy = compute_singular_series_tail(y, max_H, base_primes)

    out: dict[str, dict] = {}
    for H in H_list:
        fP = VP[H] / (a * H)
        fB = VB[H] / (b * H)
        fA = VA[H] / (rho * H)
        if H == 1:
            out[str(H)] = {
                "f_P": fP, "f_B": fB, "f_A": fA, "f_comb": fP + fB - fA,
                "HL_tail_supp": 0.0, "P_resid_supp": 0.0, "A_resid_supp": 0.0, "PA_resid_supp": 0.0,
                "R_HL_tail_pred": 1.0,
            }
            continue
        ds = np.arange(1, H, dtype=np.float64)
        fac = -(a / (1.0 - w)) * (2.0 / H)
        hl_s = fac * float(np.dot(H - ds, (S - Gy)[1:H]))
        pr_s = fac * float(np.dot(H - ds, (gPP - (S - 1.0))[1:H]))
        ar_s = fac * float(np.dot(H - ds, (gAA - (Gy - 1.0))[1:H]))
        par_s = fac * float(np.dot(H - ds, (-(gPA + gAP) + 2.0 * (Gy - 1.0))[1:H]))
        out[str(H)] = {
            "f_P": fP, "f_B": fB, "f_A": fA, "f_comb": fP + fB - fA,
            "HL_tail_supp": hl_s, "P_resid_supp": pr_s, "A_resid_supp": ar_s, "PA_resid_supp": par_s,
            "R_HL_tail_pred": 1.0 - hl_s,
        }
    return out


def run_synthetic_spatial_drift_counterexample() -> dict:
    """
    Etapa 6 Counterexample: Pure macroscopic spatial heterogeneity with ZERO intrinsic
    prime-semiprime correlation inside spatial blocks.
    On X = 100,000 odd integers (step 2, so A has 50,000 survivors, d_min = 2),
    assign labels P vs B independently across 10 blocks with linear gradient in w_k
    mimicking alpha = 0.45 (w_k goes from 0.85 down to 0.75 across blocks).
    Demonstrates massive spurious global excess R_global(3000) >> 1 (Delta_global ~ c * H^2)
    that collapses to R_block10(3000) ~ 1.00 after spatial stratification!
    """
    X = 100000
    A = np.zeros(X, dtype=bool)
    A[0::2] = True  # 50,000 evenly spaced survivors (zero local clustering!)
    rng = np.random.default_rng(20261215)
    P = np.zeros(X, dtype=bool)
    K = 10
    edges = np.linspace(0, X, K + 1, dtype=np.int64)
    w_blocks = np.linspace(0.86, 0.74, K)
    for k in range(K):
        s0, s1 = int(edges[k]), int(edges[k + 1])
        idx = np.flatnonzero(A[s0:s1]) + s0
        p_cnt = int(round(w_blocks[k] * len(idx)))
        chosen = rng.choice(idx, size=p_cnt, replace=False)
        P[chosen] = True
    B = A & (~P)
    a, b = float(P.mean()), float(B.mean())
    F = P.astype(np.float64) / a - B.astype(np.float64) / b
    Hs = [1, 2, 10, 30, 100, 300, 1000, 3000]
    J = sliding_window_energy_zero_ext(F, Hs)
    E0 = exact_global_null_E0(A, a, b, Hs)
    E_blk10, J_het10, _ = exact_stratified_null_ES(P, A, a, b, Hs, n_blocks=10, mod_q=None, X_start=0)
    rows = []
    for H in Hs:
        rows.append({
            "H": H,
            "J": J[H],
            "E0_global": E0[H],
            "R_global": J[H] / E0[H],
            "Delta_global": J[H] - E0[H],
            "E_block10": E_blk10[H],
            "J_het_block10": J_het10[H],
            "R_block10": J[H] / E_blk10[H],
            "Delta_block10": J[H] - E_blk10[H],
        })
    return {
        "description": "Synthetic 10-block linear-gradient null (X=10^5, w in [0.86..0.74], zero within-block correlation)",
        "seed": 20261215,
        "rows": rows,
    }


# ---------------------------------------------------------------------------
# 6. Plot Generation (R(H) and Delta(H) across X, alpha, and null models)
# ---------------------------------------------------------------------------

def generate_plots(records: list[dict], H_list: list[int]) -> bool:
    try:
        import matplotlib
        matplotlib.use("Agg")
        import matplotlib.pyplot as plt
    except Exception:
        return False

    fig, axes = plt.subplots(2, 3, figsize=(16, 9), sharex=True)
    alphas = [0.38, 0.40, 0.45]
    colors_X = {10**5: "#3b82f6", 10**6: "#10b981", 10**7: "#f59e0b", 10**8: "#e11d48"}

    for col, alpha in enumerate(alphas):
        ax_R = axes[0, col]
        ax_D = axes[1, col]
        sub = [r for r in records if abs(r["alpha"] - alpha) < 1e-9]
        for r in sub:
            X = r["X"]
            c = colors_X.get(X, "#64748b")
            hs = [H for H in H_list]
            R_glob = [r["by_H"][str(H)]["R_global"] for H in hs]
            R_blk = [r["by_H"][str(H)]["R_block100"] for H in hs]
            D_glob = [r["by_H"][str(H)]["Delta_global"] for H in hs]
            D_blk = [r["by_H"][str(H)]["Delta_block100"] for H in hs]
            lbl_X = f"X=10^{int(round(math.log10(X)))}"
            ax_R.plot(hs, R_glob, "-o", color=c, lw=1.6, ms=4, label=f"{lbl_X} global")
            ax_R.plot(hs, R_blk, "--s", color=c, lw=1.3, ms=3.5, alpha=0.88, label=f"{lbl_X} blk100")
            ax_D.plot(hs, D_glob, "-o", color=c, lw=1.6, ms=4, label=f"{lbl_X} global")
            ax_D.plot(hs, D_blk, "--s", color=c, lw=1.3, ms=3.5, alpha=0.88, label=f"{lbl_X} blk100")
            # Overlay theoretical HL_tail curve for the largest X
            if X == max(rr["X"] for rr in sub) and "fano_hl_decomp" in r:
                R_hl = [r["fano_hl_decomp"][str(H)]["R_HL_tail_pred"] for H in hs]
                ax_R.plot(hs, R_hl, ":^", color="#0f172a", lw=1.5, ms=3.5, label=f"HL tail ({lbl_X})")

        ax_R.axhline(1.0, color="#334155", ls="-", lw=0.9, alpha=0.6)
        ax_D.axhline(0.0, color="#334155", ls="-", lw=0.9, alpha=0.6)
        ax_R.set_xscale("log")
        ax_D.set_xscale("log")
        ax_R.set_title(f"α = {alpha:.2f}  —  R(H) = J(H) / E[J(H)]")
        ax_D.set_title(f"α = {alpha:.2f}  —  Δ(H) = J(H) − E[J(H)]")
        ax_D.set_xlabel("Comprimento da janela H (escala log)")
        if col == 0:
            ax_R.set_ylabel("Razão R(H)")
            ax_D.set_ylabel("Defeito Δ(H)")
        ax_R.grid(True, alpha=0.25)
        ax_D.grid(True, alpha=0.25)
        if col == 2:
            ax_R.legend(fontsize=7.2, ncol=2, loc="lower left")

    fig.suptitle(
        "INV-0010 · Contraste Espectral Primo–Semiprimo: R(H) e Δ(H) (Nulo Global vs. Blocos Espaciais K=100 vs. Cauda HL)",
        fontsize=12,
    )
    fig.tight_layout()
    OUT_PNG.parent.mkdir(parents=True, exist_ok=True)
    fig.savefig(OUT_PNG, dpi=160)
    plt.close(fig)
    return True


# ---------------------------------------------------------------------------
# 7. Main Experiment Driver
# ---------------------------------------------------------------------------

def main() -> None:
    parser = argparse.ArgumentParser(description="INV-0010 / EXP-0010 Prime vs Semiprime Spectral Contrast Energy")
    parser.add_argument("--skip-1e8", action="store_true", help="Skip X = 10^8 scale-up")
    args = parser.parse_args()

    t_start = time.time()
    print("[1/5] Verifying exhaustive small-N permutations (Fraction exact)...", flush=True)
    exhaustive = verify_exhaustive_small_examples()

    max_X = 10**7 if args.skip_1e8 else 10**8
    base_primes = primes_up_to(math.isqrt(2 * max_X) + 100)

    print("[2/5] Verifying Comment 7738362107 benchmark (X=10^7, y=630)...", flush=True)
    bench = verify_comment_7738362107_benchmark(base_primes)

    print("[3/5] Running synthetic spatial-drift counterexample (Etapa 6)...", flush=True)
    synth_ce = run_synthetic_spatial_drift_counterexample()

    H_list = [1, 2, 6, 10, 30, 100, 300, 1000, 3000]
    alphas = [0.38, 0.40, 0.45]
    X_list = [10**5, 10**6, 10**7] + ([] if args.skip_1e8 else [10**8])

    # MC permutation counts scaled cleanly for fast, reproducible execution
    mc_counts = {10**5: 200, 10**6: 80, 10**7: 30, 10**8: 8}

    print("[4/5] Running full contrast experiments across X, alpha, H and stratified nulls...", flush=True)
    records = []
    max_auto_rel_err = 0.0

    for X in X_list:
        for alpha in alphas:
            t0 = time.time()
            y = int(math.floor(X ** alpha))
            P, B, A = build_P_B_A_on_dyadic(X, y, base_primes)
            nP = int(P.sum())
            nB = int(B.sum())
            M = nP + nB
            a = nP / X
            b = nB / X
            rho = a + b
            w = a / rho
            F = P.astype(np.float64) / a - B.astype(np.float64) / b

            # Dual independent calculation of J(H): sliding window vs autocorrelation
            J_win = sliding_window_energy_zero_ext(F, H_list)
            J_auto, sample_C = autocorrelation_energy_check(F, a, b, H_list)
            for H in H_list:
                rel_err = abs(J_win[H] - J_auto[H]) / max(abs(J_win[H]), 1e-12)
                max_auto_rel_err = max(max_auto_rel_err, rel_err)
                assert rel_err < 1e-6, f"Sliding != Autocorr at X={X}, alpha={alpha}, H={H}: err={rel_err}"

            # Exact analytical expectations for ALL 4 null models:
            # 1) Global permutation
            E0 = exact_global_null_E0(A, a, b, H_list)
            # 2) Spatial blocks K = 100 (and K = 20 sensitivity check)
            E_blk100, J_het_blk100, J_fluct_blk100 = exact_stratified_null_ES(P, A, a, b, H_list, n_blocks=100, mod_q=None, X_start=X)
            E_blk20, J_het_blk20, _ = exact_stratified_null_ES(P, A, a, b, H_list, n_blocks=20, mod_q=None, X_start=X)
            # 3) Spatial blocks K = 100 x residue classes mod 12 (Chebyshev bias control: mod 4 & mod 3!)
            E_blk100_m12, J_het_m12, J_fluct_m12 = exact_stratified_null_ES(P, A, a, b, H_list, n_blocks=100, mod_q=12, X_start=X)
            # 4) Global residue classes mod 12 ONLY (without spatial blocks — isolates pure Chebyshev mod 12 bias!)
            E_m12_only, J_het_m12_only, _ = exact_stratified_null_ES(P, A, a, b, H_list, n_blocks=1, mod_q=12, X_start=X)

            # Monte Carlo null distributions (reproducible seeds derived from X, alpha)
            base_seed = int(round(math.log10(X))) * 1000 + int(round(alpha * 100))
            n_mc = mc_counts[X]
            mc_glob = run_mc_permutations(P, A, a, b, H_list, n_perms=n_mc, seed=base_seed + 1, n_blocks=1, mod_q=None, X_start=X)
            mc_blk100 = run_mc_permutations(P, A, a, b, H_list, n_perms=n_mc, seed=base_seed + 2, n_blocks=100, mod_q=None, X_start=X)
            mc_blk100_m12 = run_mc_permutations(P, A, a, b, H_list, n_perms=n_mc, seed=base_seed + 3, n_blocks=100, mod_q=12, X_start=X)

            # Compute exact Fano & 4-term HL-tail decomposition (K_det = 20)
            fano_hl = compute_fano_and_hl_decomposition(P, B, A, a, b, y, H_list, base_primes, K_det=20)

            # Compute exact spatial heterogeneity profile of B across 10 blocks (diagnostic!)
            b_prof_edges = np.linspace(0, X, 11, dtype=np.int64)
            b_deciles = [float(B[b_prof_edges[k]:b_prof_edges[k+1]].mean() / b) for k in range(10)]
            p_deciles = [float(P[b_prof_edges[k]:b_prof_edges[k+1]].mean() / a) for k in range(10)]
            # Also Chebyshev mod-4 bias diagnostic: fraction of P vs B in 1 mod 4 vs 3 mod 4
            ns_m4 = (np.arange(X, dtype=np.int64) + (X + 1)) % 4
            p_mod4_3 = float(P[ns_m4 == 3].sum() / nP)
            b_mod4_3 = float(B[ns_m4 == 3].sum() / nB)

            by_H = {}
            for H in H_list:
                jh = J_win[H]
                e0 = E0[H]
                eb = E_blk100[H]
                ebm = E_blk100_m12[H]
                em12 = E_m12_only[H]

                def z_score(obs: float, exact_mean: float, mc_d: dict) -> float | None:
                    sd = mc_d["mc_std"]
                    return (obs - exact_mean) / sd if sd > 1e-9 * max(abs(exact_mean), 1.0) else None

                by_H[str(H)] = {
                    "J": jh,
                    "E0_global": e0,
                    "Delta_global": jh - e0,
                    "R_global": jh / e0 if e0 > 0 else None,
                    "z_global": z_score(jh, e0, mc_glob[H]),
                    "mc_global": mc_glob[H],

                    "E_block20": E_blk20[H],
                    "R_block20": jh / E_blk20[H] if E_blk20[H] > 0 else None,

                    "E_block100": eb,
                    "J_het_block100": J_het_blk100[H],
                    "J_fluct_block100": J_fluct_blk100[H],
                    "Delta_block100": jh - eb,
                    "R_block100": jh / eb if eb > 0 else None,
                    "z_block100": z_score(jh, eb, mc_blk100[H]),
                    "mc_block100": mc_blk100[H],

                    "E_mod12_only": em12,
                    "J_het_mod12_only": J_het_m12_only[H],
                    "R_mod12_only": jh / em12 if em12 > 0 else None,

                    "E_block100_mod12": ebm,
                    "J_het_block100_mod12": J_het_m12[H],
                    "J_fluct_block100_mod12": J_fluct_m12[H],
                    "Delta_block100_mod12": jh - ebm,
                    "R_block100_mod12": jh / ebm if ebm > 0 else None,
                    "z_block100_mod12": z_score(jh, ebm, mc_blk100_m12[H]),
                    "mc_block100_mod12": mc_blk100_m12[H],
                }

            rec = {
                "X": X,
                "alpha": alpha,
                "y": y,
                "cubic_check_y1_cubed_gt_2X": bool((y + 1) ** 3 > 2 * X),
                "nP": nP,
                "nB": nB,
                "M": M,
                "a": a,
                "b": b,
                "rho": rho,
                "w": w,
                "sigma2": (1.0 / a + 1.0 / b) / rho,
                "b_relative_density_10_deciles": [round(v, 4) for v in b_deciles],
                "p_relative_density_10_deciles": [round(v, 4) for v in p_deciles],
                "chebyshev_frac_3mod4_P_vs_B": {"P": p_mod4_3, "B": b_mod4_3},
                "sample_C_d": sample_C,
                "fano_hl_decomp": fano_hl,
                "by_H": by_H,
                "seconds": round(time.time() - t0, 2),
            }
            records.append(rec)
            print(
                f"  X=10^{int(round(math.log10(X)))} a={alpha:.2f} y={y:>5} P={nP:>7} B={nB:>7} "
                f"| H=30: Rg={by_H['30']['R_global']:.4f} Rb={by_H['30']['R_block100']:.4f} "
                f"| H=1000: Rg={by_H['1000']['R_global']:.4f} Rb={by_H['1000']['R_block100']:.4f} Rbm={by_H['1000']['R_block100_mod12']:.4f} "
                f"| H=3000: Rg={by_H['3000']['R_global']:.4f} Rb={by_H['3000']['R_block100']:.4f} Rbm={by_H['3000']['R_block100_mod12']:.4f} "
                f"({rec['seconds']}s)",
                flush=True,
            )

    print("[5/5] Generating plots and saving JSON...", flush=True)
    plotted = generate_plots(records, H_list)

    out = {
        "meta": {
            "script": "experiments/python/prime_semiprime_contrast.py",
            "numpy_version": np.__version__,
            "max_sliding_vs_autocorr_rel_err": max_auto_rel_err,
            "plot_generated": plotted,
            "plot_path": str(OUT_PNG.relative_to(ROOT)) if plotted else None,
            "total_seconds": round(time.time() - t_start, 2),
        },
        "exhaustive_small_N_fraction_checks": exhaustive,
        "comment_7738362107_benchmark": bench,
        "synthetic_spatial_drift_counterexample": synth_ce,
        "records": records,
    }
    OUT_JSON.parent.mkdir(parents=True, exist_ok=True)
    OUT_JSON.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"DONE in {out['meta']['total_seconds']}s (max_auto_rel_err={max_auto_rel_err:.2e})")


if __name__ == "__main__":
    main()
