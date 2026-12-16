"""
Issue #42 / INV-0010 / EXP-0009:
Exact sieve energy propagation, CRT prime-axis correlations, global-local transfer
up to X = 10^8, and spectral interference vs random / parity / mod-30 controls.

Reproducible CLI:
  python experiments/python/sieve_energy.py [--h 30] [--max-prime 17] [--skip-1e8]

Outputs:
  experiments/results/exp-0009-sieve-energy-correlations.json
"""

from __future__ import annotations

import argparse
import json
import math
import time
from fractions import Fraction
from pathlib import Path
import numpy as np

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / "experiments" / "results" / "exp-0009-sieve-energy-correlations.json"

EULER_GAMMA = 0.5772156649015328606065120900824
EXP_GAMMA = math.exp(EULER_GAMMA)
# Twin prime constant C_2 = prod_{p>2} (1 - 1/(p-1)^2)
C2_TWIN = 0.6601618158468695739278121100145557784326


def primes_up_to(limit: int) -> list[int]:
    if limit < 2:
        return []
    sieve = np.ones(limit + 1, dtype=bool)
    sieve[:2] = False
    for i in range(2, int(math.isqrt(limit)) + 1):
        if sieve[i]:
            sieve[i * i::i] = False
    return [int(p) for p in np.nonzero(sieve)[0]]


def buchstab_omega(u: float) -> float:
    """
    Accurate numerical evaluation of Buchstab's function omega(u) on u >= 1:
      omega(u) = 1/u                           for 1 <= u <= 2
      omega(u) = (1 + ln(u - 1)) / u           for 2 <= u <= 3
      d/du (u * omega(u)) = omega(u - 1)       for u > 2 (solved on fine grid for u > 3).
    """
    if u <= 1.0:
        return 1.0
    if u <= 2.0:
        return 1.0 / u
    if u <= 3.0:
        return (1.0 + math.log(u - 1.0)) / u
    # Fine RK2 / trapezoidal integration of (u*omega(u))' = omega(u - 1) from u = 2 to target
    step = 0.001
    n_steps = int(math.ceil((u - 1.0) / step))
    grid = np.linspace(1.0, u, n_steps + 1)
    h = grid[1] - grid[0]
    w = np.zeros_like(grid)
    for idx, x in enumerate(grid):
        if x <= 2.0:
            w[idx] = 1.0 / x
        elif x <= 3.0:
            w[idx] = (1.0 + math.log(x - 1.0)) / x
        else:
            # Interpolate omega(x - 1) from already-computed grid
            prev_x = x - 1.0
            prev_w = float(np.interp(prev_x, grid[:idx], w[:idx]))
            prev_x0 = grid[idx - 1] - 1.0
            prev_w0 = float(np.interp(prev_x0, grid[:idx], w[:idx]))
            u_omega_prev = grid[idx - 1] * w[idx - 1]
            u_omega_cur = u_omega_prev + 0.5 * h * (prev_w0 + prev_w)
            w[idx] = u_omega_cur / x
    return float(w[-1])


# ---------------------------------------------------------------------------
# EXP-A: Exact rational reproduction for H = 30 (3 independent methods!)
# ---------------------------------------------------------------------------

def exact_K_Q(primes_Q: list[int], d: int) -> Fraction:
    """Exact CRT periodic 2-point correlation K_Q(d) = mean_{n mod Q} A_Q(n) A_Q(n+d)."""
    res = Fraction(1, 1)
    for q in primes_Q:
        if d % q == 0:
            res *= Fraction(q - 1, q)
        else:
            res *= Fraction(q - 2, q)
    return res


def exact_G_Q(primes_Q: list[int], d: int) -> Fraction:
    """Exact normalized correlation G_Q(d) = K_Q(d) / rho_Q^2."""
    res = Fraction(1, 1)
    for q in primes_Q:
        if d % q == 0:
            res *= Fraction(q, q - 1)
        else:
            res *= Fraction(q * (q - 2), (q - 1) * (q - 1))
    return res


def exact_E_Q_from_correlations(primes_Q: list[int], H: int) -> Fraction:
    """Method 2: Exact E_Q(H) via CRT correlations without enumerating Q residues."""
    rho = Fraction(1, 1)
    for q in primes_Q:
        rho *= Fraction(q - 1, q)
    if H == 1:
        return Fraction(1, 1) / rho - 1
    acc = Fraction(0, 1)
    for d in range(1, H):
        acc += (H - d) * (exact_G_Q(primes_Q, d) - 1)
    return Fraction(H, 1) / rho - H + 2 * acc


def run_exp_a(H: int = 30, max_prime: int = 17) -> dict:
    """
    Reproduce Issue #42 exact values for H=30, p <= 17 via 3 independent methods:
      (1) Periodic enumeration (Fraction);
      (2) Exact CRT correlation formula (Fraction);
      (3) Finite Fourier Parseval increment sum (float64 cross-check).
    Also checks exact p >= H recurrence (Fraction) for H=1, 5, 10, 30 and G_Q(d) -> S(d).
    """
    ps = primes_up_to(max_prime)
    expected_h30 = {
        2: Fraction(0, 1),
        3: Fraction(0, 1),
        5: Fraction(0, 1),
        7: Fraction(215, 32),
        11: Fraction(9277, 640),
        13: Fraction(2041901, 92160),
        17: Fraction(45519037, 1572864),
    }

    Q_prev = 1
    rho_prev = Fraction(1, 1)
    E_prev_exact = Fraction(0, 1)
    primes_so_far: list[int] = []
    rows = []

    for p in ps:
        # Compute Fourier Parseval increment Delta_p from Q_prev before updating Q
        # A_{Q_prev}(n) on n = 0..Q_prev+H-1
        if Q_prev == 1:
            a_prev = np.ones(1, dtype=np.int64)
        else:
            a_prev = (np.gcd(np.arange(Q_prev, dtype=np.int64), Q_prev) == 1).astype(np.int64)
        # For each x mod Q_prev, compute B_r(x) = sum_{1<=j<=H, j=r mod p} A_{Q_prev}(x+j)
        # and Fourier sum sum_{k=1}^{p-1} |sum_{r=0}^{p-1} B_r(x) exp(2*pi*i*k*r/p)|^2
        # Vectorized over all x in 0..Q_prev-1!
        B = np.zeros((Q_prev, p), dtype=np.float64)
        xs = np.arange(Q_prev, dtype=np.int64)
        for j in range(1, H + 1):
            B[:, j % p] += a_prev[(xs + j) % Q_prev]
        # DFT along axis=1 (length p):
        fft_B = np.fft.fft(B, axis=1)
        # Sum |fft_B[:, k]|^2 for k = 1..p-1, averaged over x mod Q_prev
        power_nonzero = float(np.mean(np.sum(np.abs(fft_B[:, 1:]) ** 2, axis=1)))
        rho_cur = rho_prev * Fraction(p - 1, p)
        delta_p_fourier = power_nonzero / ((p * float(rho_cur)) ** 2)

        # Method 1: Periodic enumeration over Q = Q_prev * p
        Q_cur = Q_prev * p
        primes_so_far.append(p)
        a_cur = (np.gcd(np.arange(Q_cur, dtype=np.int64), Q_cur) == 1).astype(np.int64)
        b_cur = np.concatenate([a_cur, np.resize(a_cur, H)])
        cs = np.concatenate([[0], b_cur.cumsum()])
        c_win = cs[H:H + Q_cur] - cs[:Q_cur]
        mean_c = Fraction(int(c_win.sum()), Q_cur)
        assert mean_c == H * rho_cur, f"Mean conservation failed at p={p}"
        E_enum = Fraction(int((c_win * c_win).sum()), Q_cur) / (rho_cur ** 2) - H * H

        # Method 2: Exact CRT correlation formula
        E_corr = exact_E_Q_from_correlations(primes_so_far, H)
        assert E_enum == E_corr, f"Enum != Corr at p={p}: {E_enum} vs {E_corr}"
        if H == 30 and p in expected_h30:
            assert E_enum == expected_h30[p], f"Mismatch with Issue #42 at p={p}: {E_enum} != {expected_h30[p]}"

        # Method 3 check: E_prev + delta_p_fourier == E_enum
        E_fourier = float(E_prev_exact) + delta_p_fourier
        fourier_err = abs(E_fourier - float(E_enum))
        assert fourier_err < 1e-10, f"Fourier mismatch at p={p}: err={fourier_err}"

        rows.append({
            "p": p,
            "Q": Q_cur,
            "rho_Q": f"{rho_cur.numerator}/{rho_cur.denominator}",
            "E_Q_exact": f"{E_enum.numerator}/{E_enum.denominator}",
            "E_Q_float": float(E_enum),
            "Delta_p_exact": f"{(E_enum - E_prev_exact).numerator}/{(E_enum - E_prev_exact).denominator}",
            "Delta_p_fourier": delta_p_fourier,
            "abs_err_fourier_vs_exact": fourier_err,
            "exact_match_enum_eq_corr": True,
        })
        Q_prev = Q_cur
        rho_prev = rho_cur
        E_prev_exact = E_enum

    # Verify exact p >= H recurrence (Fraction equality!) across H = 1, 5, 10, 30
    recurrence_checks = []
    for H_test, p_base_max, p_steps in [
        (1, 1, [2, 3, 5, 7, 11, 13]),
        (5, 3, [5, 7, 11, 13]),
        (10, 7, [11, 13, 17]),
        (30, 29, [31, 37, 41]),
    ]:
        p_list = primes_up_to(p_base_max)
        rho_r = Fraction(1, 1)
        for q in p_list:
            rho_r *= Fraction(q - 1, q)
        E_r = exact_E_Q_from_correlations(p_list, H_test)
        for p_new in p_steps:
            assert p_new >= H_test
            E_rec = E_r + (Fraction(p_new * H_test, 1) / rho_r - H_test * H_test - E_r) / ((p_new - 1) ** 2)
            p_list.append(p_new)
            E_corr_new = exact_E_Q_from_correlations(p_list, H_test)
            assert E_rec == E_corr_new, f"p>=H recurrence failed at H={H_test}, p={p_new}"
            rho_r *= Fraction(p_new - 1, p_new)
            E_r = E_rec
        recurrence_checks.append({
            "H": H_test,
            "tested_primes_ge_H": p_steps,
            "final_E_float": float(E_r),
            "exact_fraction_match": True,
        })

    # Verify convergence G_{Q_y}(d) -> Hardy-Littlewood singular series S(d)
    hl_rows = []
    for d in [1, 2, 3, 4, 6, 10, 12, 30]:
        if d % 2 == 1:
            S_d = 0.0
        else:
            S_d = 2.0 * C2_TWIN
            tmp = d
            for p in primes_up_to(d):
                if p > 2 and tmp % p == 0:
                    S_d *= (p - 1.0) / (p - 2.0)
        vals_y = {}
        for y in [17, 100, 1000, 10000]:
            py = primes_up_to(y)
            g_val = 1.0
            for q in py:
                if d % q == 0:
                    g_val *= q / (q - 1.0)
                else:
                    g_val *= (q * (q - 2.0)) / ((q - 1.0) ** 2)
            vals_y[f"y={y}"] = g_val
        hl_rows.append({
            "d": d,
            "singular_series_S_d": S_d,
            "G_Qy_values": vals_y,
            "rel_err_at_y10000": (abs(vals_y["y=10000"] - S_d) / S_d) if S_d > 0 else abs(vals_y["y=10000"]),
        })

    return {
        "H": H,
        "max_prime": max_prime,
        "all_issue42_exact_fractions_verified": True,
        "propagation_table": rows,
        "p_ge_H_recurrence_exact_checks": recurrence_checks,
        "correlation_G_Q_to_Hardy_Littlewood": hl_rows,
    }


# ---------------------------------------------------------------------------
# EXP-B: Global-Local Transfer via Fast Segmented Sieve up to X = 10^8
# ---------------------------------------------------------------------------

def segmented_rough_indicator(X: int, y: int, primes_y: list[int]) -> np.ndarray:
    """
    Returns uint8 array A of length X where A[i] = 1 iff gcd(X + 1 + i, Q_y) = 1
    for i = 0..X-1 (representing the exact interval (X, 2X]).
    """
    arr = np.ones(X, dtype=np.uint8)
    lo = X + 1
    for p in primes_y:
        rem = lo % p
        start = 0 if rem == 0 else (p - rem)
        arr[start::p] = 0
    return arr


def global_energy_and_correlations_float(primes_y: list[int], H_list: list[int], d_list: list[int]) -> tuple[float, dict[int, float], dict[int, float]]:
    """
    Fast, exact-formula float64 evaluation of rho_Q, E_Q(H), and G_Q(d) for large y
    without materializing the primorial Q_y.
    """
    rho = 1.0
    for q in primes_y:
        rho *= (q - 1.0) / q

    # Precompute base G_Q(2) = 2 * prod_{2 < q <= y} q(q-2)/(q-1)^2
    has_2 = (len(primes_y) > 0 and primes_y[0] == 2)
    if has_2:
        g_even_base = 2.0
        odd_primes = primes_y[1:]
        for q in odd_primes:
            g_even_base *= (q * (q - 2.0)) / ((q - 1.0) ** 2)
    else:
        g_even_base = 1.0
        odd_primes = primes_y

    # For any even d, G_Q(d) = g_even_base * prod_{q | d, 2 < q <= y} (q-1)/(q-2)
    max_H = max(max(H_list), max(d_list) + 1)
    # Build G_vals[d] for d = 1..max_H-1 in O(max_H log log max_H) using sieve!
    G_vals = np.zeros(max_H, dtype=np.float64)
    if has_2:
        G_vals[2::2] = g_even_base
        for q in odd_primes:
            if q >= max_H:
                break
            G_vals[2 * q::2 * q] *= (q - 1.0) / (q - 2.0)
    else:
        G_vals[1:] = g_even_base
        for q in odd_primes:
            if q >= max_H:
                break
            G_vals[q::q] *= (q - 1.0) / (q - 2.0)

    E_map: dict[int, float] = {}
    for H in H_list:
        if H == 1:
            E_map[1] = 1.0 / rho - 1.0
        else:
            ds = np.arange(1, H, dtype=np.float64)
            acc = float(np.dot(H - ds, G_vals[1:H] - 1.0))
            E_map[H] = H / rho - H + 2.0 * acc

    G_map = {d: float(G_vals[d]) for d in d_list}
    return rho, E_map, G_map


def run_exp_b(include_1e8: bool = True) -> dict:
    """
    Global-local transfer on (X, 2X] for X = 10^4, 10^5, 10^6, 10^7 (and 10^8).
    Includes mandatory H = 1 control, Buchstab density ratio comparison,
    exact bias-variance decomposition check, and normalized 2-point correlations.
    """
    H_list = [1, 10, 30, 100, 1000]
    d_list = [1, 2, 4, 6, 10, 12, 30]
    configs: list[tuple[int, str, int]] = []

    for X in [10**4, 10**5, 10**6, 10**7]:
        for alpha in [0.1, 0.2, 0.3, 0.4]:
            y = max(2, int(round(X ** alpha)))
            configs.append((X, f"alpha={alpha}", y))
        y_sqrt = int(math.isqrt(2 * X))
        configs.append((X, "sqrt(2X)_primes", y_sqrt))

    if include_1e8:
        X = 10**8
        for alpha in [0.2, 0.4]:
            y = max(2, int(round(X ** alpha)))
            configs.append((X, f"alpha={alpha}", y))
        configs.append((X, "sqrt(2X)_primes", int(math.isqrt(2 * X))))

    max_y = max(c[2] for c in configs)
    all_primes = primes_up_to(max_y)
    all_primes_arr = np.array(all_primes, dtype=np.int64)

    records = []
    max_decomp_err = 0.0

    for X, regime, y in configs:
        t0 = time.time()
        idx_hi = int(np.searchsorted(all_primes_arr, y, side="right"))
        py = all_primes[:idx_hi]
        arr = segmented_rough_indicator(X, y, py)

        rho_glob, E_glob_map, G_glob_map = global_energy_and_correlations_float(py, H_list, d_list)
        rho_loc = float(np.mean(arr))
        u_val = math.log(X) / math.log(max(y, 2))
        buchstab_pred = EXP_GAMMA * buchstab_omega(u_val)

        # Prefix sum (int64) for exact sliding-window sums over ALL X - H + 1 windows in (X, 2X]
        cs = np.empty(X + 1, dtype=np.int64)
        cs[0] = 0
        np.cumsum(arr, out=cs[1:])

        h_stats = {}
        for H in H_list:
            if H > X:
                continue
            c_win = (cs[H:] - cs[:-H]).astype(np.float64)
            F = c_win / rho_glob
            mean_F = float(np.mean(F))
            E_loc_uncentered = float(np.mean((F - H) ** 2))
            Var_loc_F = float(np.var(F))
            Bias_sq = (mean_F - H) ** 2
            decomp_err = abs(E_loc_uncentered - (Var_loc_F + Bias_sq))
            max_decomp_err = max(max_decomp_err, decomp_err)

            Var_self = float(np.var(c_win / rho_loc)) if rho_loc > 0 else 0.0
            E_g = E_glob_map[H]
            h_stats[str(H)] = {
                "E_global": E_g,
                "E_local_uncentered": E_loc_uncentered,
                "Var_local_F_centered": Var_loc_F,
                "Bias_sq": Bias_sq,
                "Var_self_normalized": Var_self,
                "ratio_VarF_over_Eglob": Var_loc_F / E_g if E_g > 0 else None,
                "ratio_VarSelf_over_Eglob": Var_self / E_g if E_g > 0 else None,
                "bias_fraction_of_E_local": Bias_sq / E_loc_uncentered if E_loc_uncentered > 0 else 0.0,
            }

        # Local normalized 2-point correlations G_loc(d) = K_loc(d) / rho_loc^2
        corr_cmp = {}
        for d in d_list:
            k_loc = float(np.mean(arr[:-d] & arr[d:]))
            g_loc = k_loc / (rho_loc * rho_loc) if rho_loc > 0 else 0.0
            g_glob = G_glob_map[d]
            corr_cmp[str(d)] = {
                "G_global": g_glob,
                "G_local": g_loc,
                "ratio_Gloc_over_Gglob": (g_loc / g_glob) if g_glob > 0 else None,
            }

        records.append({
            "X": X,
            "regime": regime,
            "y": y,
            "num_primes_le_y": len(py),
            "u_logX_over_logy": round(u_val, 4),
            "rho_global": rho_glob,
            "rho_local": rho_loc,
            "ratio_rho_loc_over_glob": rho_loc / rho_glob,
            "buchstab_e_gamma_omega_u": buchstab_pred,
            "H_stats": h_stats,
            "correlations_G": corr_cmp,
            "seconds": round(time.time() - t0, 3),
        })

    return {
        "max_bias_variance_decomposition_err": max_decomp_err,
        "asymptotic_e_gamma_over_2": EXP_GAMMA / 2.0,
        "records": records,
    }


# ---------------------------------------------------------------------------
# EXP-C: Spectral Interference, Frequencies, Phases & Random/Parity/Mod-30 Controls
# ---------------------------------------------------------------------------

def run_exp_c() -> dict:
    """
    Spectral analysis on N = 2^17 = 131072 window (10^6, 10^6 + 2^17] comparing:
      (1) Real primes (y = sqrt(2 * 10^6) = 1414);
      (2) Purely periodic small-prime sieve (y = 17, Q = 510510);
      (3) Control 1: i.i.d. Bernoulli(rho_loc);
      (4) Control 2: Parity-preserving random (0 on even, Bernoulli(2*rho_loc) on odd);
      (5) Control 3: Mod-30 wheel random (0 on gcd(n,30)>1, Bernoulli(30/8 * rho_loc) on coprime).
    """
    X = 10**6
    N = 1 << 17  # 131072
    y_primes = int(math.isqrt(2 * (X + N)))
    py_full = primes_up_to(y_primes)
    py_17 = primes_up_to(17)

    # Indicator arrays on (X, X + N]
    def seg_len(X0: int, L: int, ps: list[int]) -> np.ndarray:
        a = np.ones(L, dtype=np.uint8)
        lo = X0 + 1
        for p in ps:
            rem = lo % p
            start = 0 if rem == 0 else (p - rem)
            a[start::p] = 0
        return a

    a_primes = seg_len(X, N, py_full).astype(np.float64)
    a_periodic17 = seg_len(X, N, py_17).astype(np.float64)
    rho_p = float(np.mean(a_primes))

    rng1 = np.random.default_rng(42)
    a_iid = (rng1.random(N) < rho_p).astype(np.float64)

    rng2 = np.random.default_rng(43)
    ns = np.arange(X + 1, X + N + 1, dtype=np.int64)
    odd_mask = (ns % 2 == 1)
    a_parity = np.zeros(N, dtype=np.float64)
    a_parity[odd_mask] = (rng2.random(int(odd_mask.sum())) < min(1.0, 2.0 * rho_p)).astype(np.float64)

    rng3 = np.random.default_rng(44)
    w30_mask = (np.gcd(ns, 30) == 1)
    a_wheel30 = np.zeros(N, dtype=np.float64)
    a_wheel30[w30_mask] = (rng3.random(int(w30_mask.sum())) < min(1.0, (30.0 / 8.0) * rho_p)).astype(np.float64)

    models = [
        ("real_primes", a_primes),
        ("periodic_Q17", a_periodic17),
        ("control_iid_bernoulli", a_iid),
        ("control_parity_random", a_parity),
        ("control_wheel30_random", a_wheel30),
    ]

    H_list = [1, 10, 30, 100, 1000]
    # Rational frequencies 1/p for p = 2, 3, 5, 7, 11, 13 (nearest FFT bin m = round(N / p))
    prime_freqs = [2, 3, 5, 7, 11, 13]

    results = {}
    for name, arr in models:
        rho = float(np.mean(arr))
        centered = (arr - rho) / rho
        fft_c = np.fft.rfft(centered)
        power = (np.abs(fft_c) ** 2) / N  # normalized so mean(power) ~ Var(centered) = (1-rho)/rho
        noise_floor = float(np.median(power[1:]))

        # Measure spectral power at prime frequencies k/p (take max within +/- 2 bins of round(N/p))
        freq_peaks = {}
        for p in prime_freqs:
            m0 = int(round(N / p))
            lo_b = max(1, m0 - 2)
            hi_b = min(len(power) - 1, m0 + 2)
            peak_val = float(np.max(power[lo_b:hi_b + 1]))
            freq_peaks[f"1/{p}"] = {
                "peak_power": peak_val,
                "signal_to_median_ratio": peak_val / max(noise_floor, 1e-12),
            }

        # Low-frequency power fraction (theta in (0, 1/1000]) — governs large-H variance suppression!
        low_cut = max(2, N // 1000)
        low_freq_mean_power = float(np.mean(power[1:low_cut]))
        high_freq_mean_power = float(np.mean(power[low_cut:]))

        # Phase coherence across harmonics k/30 (k = 1..14)
        bins_30 = [int(round(k * N / 30)) for k in range(1, 15)]
        phases_30 = np.angle(fft_c[bins_30])
        phase_resultant = float(np.abs(np.mean(np.exp(1j * phases_30))))

        # Variance of normalized counts C/rho for H = 1, 10, 30, 100, 1000
        cs = np.concatenate([[0.0], np.cumsum(arr)])
        var_by_H = {}
        for H in H_list:
            c_win = cs[H:] - cs[:-H]
            v = float(np.var(c_win / rho))
            var_by_H[str(H)] = {
                "Var_self_norm": v,
                "Var_over_H": v / H,
            }

        results[name] = {
            "rho": rho,
            "median_spectral_floor": noise_floor,
            "low_freq_mean_power_lt_1e-3": low_freq_mean_power,
            "high_freq_mean_power": high_freq_mean_power,
            "low_to_high_suppression_ratio": low_freq_mean_power / max(high_freq_mean_power, 1e-12),
            "phase_coherence_mod30_harmonics": phase_resultant,
            "prime_frequency_peaks": freq_peaks,
            "variance_by_H": var_by_H,
        }

    return {
        "window_X": X,
        "window_length_N": N,
        "seeds": {"iid": 42, "parity": 43, "wheel30": 44},
        "models": results,
    }


def main() -> None:
    parser = argparse.ArgumentParser(description="Issue #42 / EXP-0009 sieve energy and correlations")
    parser.add_argument("--h", type=int, default=30, help="Window length H for EXP-A (default: 30)")
    parser.add_argument("--max-prime", type=int, default=17, help="Max prime for EXP-A enumeration (default: 17)")
    parser.add_argument("--skip-1e8", action="store_true", help="Skip X = 10^8 in EXP-B")
    args = parser.parse_args()

    t0 = time.time()
    exp_a = run_exp_a(H=args.h, max_prime=args.max_prime)
    exp_b = run_exp_b(include_1e8=not args.skip_1e8)
    exp_c = run_exp_c()

    out = {
        "meta": {
            "script": "experiments/python/sieve_energy.py",
            "numpy_version": np.__version__,
            "total_seconds": round(time.time() - t0, 2),
        },
        "exp_a_exact_global_energy": exp_a,
        "exp_b_global_local_transfer": exp_b,
        "exp_c_spectral_interference": exp_c,
    }
    OUT.parent.mkdir(parents=True, exist_ok=True)
    OUT.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"DONE in {out['meta']['total_seconds']}s -> {OUT}")


if __name__ == "__main__":
    main()
