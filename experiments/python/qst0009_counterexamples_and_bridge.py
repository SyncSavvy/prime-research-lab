"""
QST-0009 / EXP-0012 (EXPLORATORY & COUNTEREXAMPLES):
Tests four sharp hypotheses about the mathematical mechanism behind slow-wave
spectral suppression and its relation to inversao-pares.md:

  CE-1 (Synthetic scrambled primes on U_div): Keeps real S = A_{Q_y} and real
       R_div = A_{Q_y} - A_{Q_z}, but randomly permutes prime labels on U_div.
       Tests whether E_div < E_matched and the Cantelli separation persist
       without any real prime structure inside U_div.
  CE-2 (Scale/band crossover p < 2H vs p > 2H & Parseval conservation):
       Tests whether the suppression of xi_div vanishes when the period cutoff
       2*H_band drops below y (breaking multi-period sieve cancellation) and
       reverses sign (E_div > E_matched) in the high-frequency divisibility band
       around u = H/p in [H/z, H/y].
  CE-3 (Clustered deterministic subset R_cluster subset B): Explicit reversal
       counterexample with identical per-block counts f_s where E_cluster > E_matched.
  CE-4 (Exact shared-factor decomposition of M(U_div) & Model I bridge):
       Measures Model I (inversao-pares.md: R_Z, S_cap, E_resto, KL*E_resto + lam + Delta)
       at X = 10^5, 10^6, 10^7, splits S_cap into p in (y, 2y] vs p > 2y, and
       decomposes M(U_div) into Diagonal + Shared-Factor(K) + Non-Shared/Cross-Sieve(K).
  CE-5 (Tightness of Cantelli Frobenius variance bound): Monte Carlo (200 draws)
       of T(U_rand) at X = 10^6 comparing true Var(T) against var_linear + var_quad_upper.

Strictly labeled EXPLORATORY (separate from preregistered 160M generalization).
"""

from __future__ import annotations

import json
import math
import time
from pathlib import Path
from typing import Dict, List

import numpy as np
from scipy import fft

from qst0009_slow_wave_audit import (
    ModularBluestein,
    block_constants,
    exact_y_floor,
    linear_autocorr,
    run_scale,
    segmented_population,
    segmented_rfft_low,
    small_primes_up_to,
)


def ce1_scrambled_primes_on_Udiv(X: int = 10_000_000, seeds: List[int] = [101, 102, 103, 104, 105]) -> Dict[str, object]:
    """
    CE-1: Keep exact S = A_{Q_y} and exact U_div = A_{Q_z}, replace prime labels
    inside U_div by uniform random permutations per block.
    """
    pop = segmented_population(X, z_mult=2.0, h_mode="y_log_X")
    y, z, H = int(pop["y"]), int(pop["z"]), int(pop["H"])
    pos: np.ndarray = pop["pos"]
    is_prime_real: np.ndarray = pop["is_prime"]
    free_div: np.ndarray = pop["free_div"]

    N = int(fft.next_fast_len(X + H - 1, real=True))
    ell = 64 * H
    b_max = (N - 1) // (2 * H)
    w = 2 * b_max + 1
    M_modes = b_max + 1
    invN = 1.0 / float(N)
    mw = np.full(M_modes, 2.0)
    mw[0] = 1.0

    ids = (pos // ell).astype(np.int64)
    K_blocks = int(ids[-1]) + 1
    m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
    k_cnt = np.bincount(ids, weights=is_prime_real.astype(np.int64), minlength=K_blocks).astype(np.int64)
    b_cnt = m_cnt - k_cnt
    fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
    n_free = m_cnt - fixed_cnt
    p_blk = k_cnt / m_cnt
    q_blk = k_cnt / n_free
    v_blk = q_blk * (1.0 - q_blk) * n_free / (n_free - 1.0)
    lam_blk = q_blk * fixed_cnt / b_cnt
    t_blk = fixed_cnt * (b_cnt - fixed_cnt) / (b_cnt * (b_cnt - 1.0))
    cuts = np.r_[0, 1 + np.flatnonzero(np.diff(ids)), len(ids)]

    # Precompute E_div (independent of which positions inside U_div are prime!)
    j_arr = np.arange(M_modes, dtype=np.int64)
    bluestein_full = ModularBluestein(ell, N, M_modes)
    F_S = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_Udiv = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_adiv = np.empty((K_blocks, M_modes), dtype=np.complex128)

    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        blk_start = s * ell
        blk_len = min(ell, X - blk_start)
        loc = pos[l_idx:r_idx].astype(np.int64) - blk_start
        fr_s = free_div[l_idx:r_idx]
        eng = bluestein_full if blk_len == ell else ModularBluestein(blk_len, N, M_modes)
        ph = np.exp(-2j * np.pi * ((j_arr * blk_start) % N) / N)
        F_S[s] = ph * eng.transform_sparse(loc, np.ones(len(loc), dtype=np.float64))
        F_Udiv[s] = ph * eng.transform_sparse(loc[fr_s], np.ones(int(fr_s.sum()), dtype=np.float64))
        F_adiv[s] = ph * eng.transform_sparse(loc, fr_s.astype(np.float64) * q_blk[s] - p_blk[s])

    def abs2(z_a: np.ndarray) -> np.ndarray:
        return z_a.real * z_a.real + z_a.imag * z_a.imag

    E_div_mean = float(np.dot(mw, invN * abs2(F_adiv.sum(axis=0))))
    E_div_var = float(np.dot(mw, invN * np.sum(v_blk[:, None] * (n_free[:, None] - abs2(F_Udiv) / n_free[:, None]), axis=0)))
    E_div = E_div_mean + E_div_var
    E_base = float(np.dot(mw, invN * np.sum(((k_cnt * b_cnt) / (m_cnt * (m_cnt - 1.0)))[:, None] * (m_cnt[:, None] - abs2(F_S) / m_cnt[:, None]), axis=0)))

    trials = []
    for seed in seeds:
        rng = np.random.default_rng(seed)
        fake_prime = np.zeros(len(pos), dtype=bool)
        for s in range(K_blocks):
            l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
            free_rel = np.flatnonzero(free_div[l_idx:r_idx])
            chosen = rng.choice(free_rel, size=int(k_cnt[s]), replace=False)
            fake_prime[l_idx + chosen] = True

        F_Yfake = np.empty((K_blocks, M_modes), dtype=np.complex128)
        F_Bfake = np.empty((K_blocks, M_modes), dtype=np.complex128)
        for s in range(K_blocks):
            l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
            blk_start = s * ell
            blk_len = min(ell, X - blk_start)
            loc = pos[l_idx:r_idx].astype(np.int64) - blk_start
            pr_s = fake_prime[l_idx:r_idx]
            eng = bluestein_full if blk_len == ell else ModularBluestein(blk_len, N, M_modes)
            ph = np.exp(-2j * np.pi * ((j_arr * blk_start) % N) / N)
            F_Yfake[s] = ph * eng.transform_sparse(loc, pr_s.astype(np.float64) - p_blk[s])
            sel_b = ~pr_s
            F_Bfake[s] = ph * eng.transform_sparse(loc[sel_b], np.ones(int(sel_b.sum()), dtype=np.float64))

        Q_fake = float(np.dot(mw, invN * abs2(F_Yfake.sum(axis=0))))
        F_abar = lam_blk[:, None] * F_Yfake
        F_Ubar = F_S - (fixed_cnt / b_cnt)[:, None] * F_Bfake
        W_B = t_blk[:, None] * (b_cnt[:, None] - abs2(F_Bfake) / b_cnt[:, None])
        E_rand_mean = float(np.dot(mw, invN * abs2(F_abar.sum(axis=0)) + invN * np.sum((q_blk ** 2)[:, None] * W_B, axis=0)))
        E_rand_var = float(np.dot(mw, invN * np.sum(v_blk[:, None] * (n_free[:, None] - (abs2(F_Ubar) + W_B) / n_free[:, None]), axis=0)))
        E_matched_fake = E_rand_mean + E_rand_var
        delta_fake = E_matched_fake - E_div
        F_xidiv = (F_S - F_Udiv) - (fixed_cnt / b_cnt)[:, None] * F_Bfake
        S_qxidiv = (q_blk[:, None] * F_xidiv).sum(axis=0)
        lin_fake = float(np.dot(mw, -2.0 * invN * (F_abar.sum(axis=0).real * S_qxidiv.real + F_abar.sum(axis=0).imag * S_qxidiv.imag)))
        quad_fake = float(np.dot(mw, invN * abs2(S_qxidiv) - invN * np.sum((q_blk ** 2)[:, None] * W_B, axis=0)))
        trials.append(
            {
                "seed": seed,
                "Q_obs_fake": Q_fake,
                "E_div": E_div,
                "E_matched_fake": E_matched_fake,
                "delta_matched_minus_div": delta_fake,
                "gap_div_minus_Q_fake": E_div - Q_fake,
                "lin_M": lin_fake,
                "quad_M": quad_fake,
            }
        )

    return {
        "description": "CE-1: Real S=A_{Q_y} and real U_div=A_{Q_z}, but prime labels randomly scrambled inside U_div.",
        "X": X,
        "E_base": E_base,
        "E_div": E_div,
        "mean_Q_obs_fake": float(np.mean([t["Q_obs_fake"] for t in trials])),
        "mean_E_matched_fake": float(np.mean([t["E_matched_fake"] for t in trials])),
        "mean_delta_matched_minus_div": float(np.mean([t["delta_matched_minus_div"] for t in trials])),
        "mean_lin_M": float(np.mean([t["lin_M"] for t in trials])),
        "mean_quad_M": float(np.mean([t["quad_M"] for t in trials])),
        "trials": trials,
    }


def ce2_band_crossover_and_parseval(X: int = 10_000_000) -> Dict[str, object]:
    """
    CE-2: Measure full spectrum of a_div, xi_div, Y_obs, and white noise on B
    across BOTH slow waves (u < 1/2), transition bands, AND the high-frequency
    divisibility resonance band u in [H/z, H/y] = [0.5*log X, log X], plus
    Parseval total energy check across ALL N modes!
    """
    pop = segmented_population(X, z_mult=2.0, h_mode="y_log_X")
    y, z, H = int(pop["y"]), int(pop["z"]), int(pop["H"])
    pos: np.ndarray = pop["pos"]
    is_prime: np.ndarray = pop["is_prime"]
    free_div: np.ndarray = pop["free_div"]

    N = int(fft.next_fast_len(X + H - 1, real=True))
    ell = 64 * H
    ids = (pos // ell).astype(np.int64)
    K_blocks = int(ids[-1]) + 1
    m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
    k_cnt = np.bincount(ids, weights=is_prime.astype(np.int64), minlength=K_blocks).astype(np.int64)
    b_cnt = m_cnt - k_cnt
    fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
    n_free = m_cnt - fixed_cnt
    p_blk = k_cnt / m_cnt
    q_blk = k_cnt / n_free
    lam_blk = q_blk * fixed_cnt / b_cnt
    t_blk = fixed_cnt * (b_cnt - fixed_cnt) / (b_cnt * (b_cnt - 1.0))

    # Full rfft at X=10M uses only 80 MB! Gives exact spectrum on ALL modes 0..N//2!
    def full_pow(vals: np.ndarray) -> np.ndarray:
        buf = np.zeros(N, dtype=np.float64)
        buf[pos] = vals
        f = fft.rfft(buf, workers=-1)
        return f.real ** 2 + f.imag ** 2

    def full_fft(vals: np.ndarray) -> np.ndarray:
        buf = np.zeros(N, dtype=np.float64)
        buf[pos] = vals
        return fft.rfft(buf, workers=-1)

    y_obs = is_prime.astype(np.float64) - p_blk[ids]
    a_div = free_div.astype(np.float64) * q_blk[ids] - p_blk[ids]
    a_bar = lam_blk[ids] * y_obs
    r_div = (~free_div).astype(np.float64)
    is_B = (~is_prime).astype(np.float64)
    xi_div = r_div - (fixed_cnt / b_cnt)[ids] * is_B
    q_xi_div = q_blk[ids] * xi_div

    f_yobs = full_fft(y_obs)
    f_adiv = full_fft(a_div)
    f_abar = full_fft(a_bar)
    f_qxidiv = full_fft(q_xi_div)

    pow_yobs = f_yobs.real ** 2 + f_yobs.imag ** 2
    pow_adiv = f_adiv.real ** 2 + f_adiv.imag ** 2
    pow_abar = f_abar.real ** 2 + f_abar.imag ** 2
    pow_qxidiv = f_qxidiv.real ** 2 + f_qxidiv.imag ** 2
    cross_lin = -2.0 * (f_abar.real * f_qxidiv.real + f_abar.imag * f_qxidiv.imag)

    # White-noise reference per mode: sum_s q_s^2 t_s b_s / N (exact up to O(1/b_s) block-DC term,
    # and we compute the EXACT diagonal sum_s q_s^2 t_s b_s * (1 - 1/b_s? No, flat part = sum_s q_s^2 t_s b_s / N))
    # Even better: compute exact per-mode |1_{B_s}|^2? Wait: on non-DC bands u >= 0.5, |1_{B_s}|^2/b_s ~ 1 << b_s;
    # let's compute exact flat white-noise benchmark sum_s q_s^2 t_s b_s / N AND also note exact Parseval sum!
    white_flat_density = float(np.sum((q_blk ** 2) * t_blk * b_cnt)) / float(N)
    diag_qxi = float(np.sum(q_xi_div ** 2))  # exact sum over all N modes of pow_qxidiv / N

    n_half = N // 2 + 1
    j_arr = np.arange(n_half, dtype=np.float64)
    mw = np.full(n_half, 2.0, dtype=np.float64)
    mw[0] = 1.0
    if N % 2 == 0:
        mw[-1] = 1.0
    invN = 1.0 / float(N)
    u_arr = H * j_arr / float(N)

    # Frequency bands in u = H*j/N (recall H/z = 10154/1260 = 8.059, H/y = 10154/630 = 16.117)
    u_hz = H / float(z)
    u_hy = H / float(y)
    bands = [
        ("ultra_slow (0, 0.125)", 0.0, 0.125),
        ("slow_core (0.125, 0.5)", 0.125, 0.5),
        ("all_slow [0, 0.5) [standard]", 0.0, 0.5),
        ("mid_1 [0.5, 2.0)", 0.5, 2.0),
        ("mid_2 [2.0, 8.0) [still p < period]", 2.0, 8.0),
        (f"div_fundamental [H/z={u_hz:.2f}, H/y={u_hy:.2f}]", u_hz, u_hy),
        ("high_harmonics [20.0, 100.0)", 20.0, 100.0),
        ("very_high [100.0, Nyquist]", 100.0, float(u_arr[-1]) + 1.0),
    ]

    band_results = []
    for name, u_lo, u_hi in bands:
        sel = (u_arr >= u_lo) & (u_arr < u_hi)
        w_sel = mw[sel]
        n_eff_modes = float(w_sel.sum())
        e_yobs = float(np.dot(w_sel, invN * pow_yobs[sel]))
        e_adiv = float(np.dot(w_sel, invN * pow_adiv[sel]))
        e_abar = float(np.dot(w_sel, invN * pow_abar[sel]))
        e_qxi = float(np.dot(w_sel, invN * pow_qxidiv[sel]))
        e_lin = float(np.dot(w_sel, invN * cross_lin[sel]))
        # Exact white-noise flat density over all N modes:
        # sum_{j=0}^{N-1} (1/N) * sum_s q_s^2 t_s (b_s - |F_{B_s}(j)|^2 / b_s) = sum_s q_s^2 t_s (b_s - 1) = sum_s q_s^2 f_s (b_s - f_s) / b_s
        exact_white_total = float(np.sum((q_blk ** 2) * t_blk * (b_cnt - 1.0)))
        e_white_band = (n_eff_modes / float(N)) * exact_white_total
        # Compare M_div vs M_rand_flat = e_abar + e_white_band
        e_mrand_flat = e_abar + e_white_band
        band_results.append(
            {
                "band": name,
                "u_lo": u_lo,
                "u_hi": u_hi,
                "eff_modes": n_eff_modes,
                "Q_obs": e_yobs,
                "M_div": e_adiv,
                "M_rand_flat": e_mrand_flat,
                "M_rand_minus_M_div": e_mrand_flat - e_adiv,
                "E_qxidiv": e_qxi,
                "E_white_flat": e_white_band,
                "ratio_qxidiv_to_white": e_qxi / e_white_band if e_white_band > 0 else float("nan"),
                "lin_M": e_lin,
                "quad_M_flat": e_qxi - e_white_band,
            }
        )

    # Also cumulative low-pass cutoff sweep H_band = 4H, H, 2y, y, y/2, y/4, y/8
    cutoff_sweep = []
    for label, H_cut in [
        ("4H (40616)", 4 * H),
        ("H (10154, standard)", H),
        ("4y (2520)", 4 * y),
        ("2y (1260)", 2 * y),
        ("y (630, 2H_cut=z)", y),
        ("y/2 (315, 2H_cut=y)", y // 2),
        ("y/4 (157, 2H_cut<y/2)", y // 4),
        ("y/8 (78)", y // 8),
        ("ALL MODES (Parseval)", 0),
    ]:
        if H_cut == 0:
            sel = np.ones(n_half, dtype=bool)
        else:
            b_c = (N - 1) // (2 * H_cut)
            sel = np.arange(n_half) <= b_c
        w_sel = mw[sel]
        n_eff = float(w_sel.sum())
        e_qxi = float(np.dot(w_sel, invN * pow_qxidiv[sel]))
        exact_white_total = float(np.sum((q_blk ** 2) * t_blk * (b_cnt - 1.0)))
        e_white = (n_eff / float(N)) * exact_white_total
        e_adiv = float(np.dot(w_sel, invN * pow_adiv[sel]))
        e_abar = float(np.dot(w_sel, invN * pow_abar[sel]))
        e_lin = float(np.dot(w_sel, invN * cross_lin[sel]))
        cutoff_sweep.append(
            {
                "label": label,
                "H_cut": H_cut,
                "two_H_over_z": (2.0 * H_cut / z) if H_cut > 0 else 0.0,
                "eff_modes": n_eff,
                "E_qxidiv": e_qxi,
                "E_white_flat": e_white,
                "ratio_qxidiv_to_white": e_qxi / e_white,
                "M_rand_minus_M_div_flat": (e_abar + e_white) - e_adiv,
                "lin_M": e_lin,
            }
        )

    # Check exact Parseval identity across all N modes
    parseval_qxidiv = float(np.dot(mw, invN * pow_qxidiv))
    return {
        "description": "CE-2: Frequency band and cutoff crossover test (p < 2H vs p > 2H) + Parseval conservation at X=10M.",
        "X": X,
        "y": y,
        "z": z,
        "H": H,
        "u_H_over_z": u_hz,
        "u_H_over_y": u_hy,
        "parseval_diag_qxidiv": diag_qxi,
        "parseval_fft_qxidiv": parseval_qxidiv,
        "parseval_abs_err": abs(diag_qxi - parseval_qxidiv),
        "bands": band_results,
        "cutoff_sweep": cutoff_sweep,
    }


def ce3_clustered_reversal(X: int = 10_000_000) -> Dict[str, object]:
    """
    CE-3: Explicit reversal counterexample. Choose deterministic subset R_cluster subset B
    with IDENTICAL per-block counts f_s, taking the first f_s semiprimes in each block.
    Shows E_cluster >> E_matched (completely reversing E_div < E_matched).
    """
    pop = segmented_population(X, z_mult=2.0, h_mode="y_log_X")
    H = int(pop["H"])
    pos: np.ndarray = pop["pos"]
    is_prime: np.ndarray = pop["is_prime"]
    free_div: np.ndarray = pop["free_div"]

    N = int(fft.next_fast_len(X + H - 1, real=True))
    ell = 64 * H
    b_max = (N - 1) // (2 * H)
    w = 2 * b_max + 1
    M_modes = b_max + 1
    invN = 1.0 / float(N)
    mw = np.full(M_modes, 2.0)
    mw[0] = 1.0

    ids = (pos // ell).astype(np.int64)
    K_blocks = int(ids[-1]) + 1
    m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
    k_cnt = np.bincount(ids, weights=is_prime.astype(np.int64), minlength=K_blocks).astype(np.int64)
    b_cnt = m_cnt - k_cnt
    fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
    n_free = m_cnt - fixed_cnt
    p_blk = k_cnt / m_cnt
    q_blk = k_cnt / n_free
    v_blk = q_blk * (1.0 - q_blk) * n_free / (n_free - 1.0)
    cuts = np.r_[0, 1 + np.flatnonzero(np.diff(ids)), len(ids)]

    # Build clustered free mask: fix the FIRST f_s semiprimes in each block
    free_cluster = np.ones(len(pos), dtype=bool)
    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        b_rel = np.flatnonzero(~is_prime[l_idx:r_idx])
        free_cluster[l_idx + b_rel[: int(fixed_cnt[s])]] = False

    a_cl = free_cluster.astype(np.float64) * q_blk[ids] - p_blk[ids]
    f_acl = segmented_rfft_low(pos, a_cl, N, M_modes)
    M_cluster = float(np.dot(mw, invN * (f_acl.real ** 2 + f_acl.imag ** 2)))

    # Variance part V(U_cluster) via spatial autocorr
    d_arr = np.arange(1, min(X, ell))
    K_d = np.sin(np.pi * w * d_arr / N) / (N * np.sin(np.pi * d_arr / N))
    V_cluster = 0.0
    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        loc_s = pos[l_idx:r_idx].astype(np.int64) - int(pos[l_idx])
        fr_s = free_cluster[l_idx:r_idx]
        loc_f = loc_s[fr_s] - loc_s[fr_s][0]
        mk = np.zeros(int(loc_f[-1]) + 1, dtype=np.float64)
        mk[loc_f] = 1.0
        ac = np.rint(linear_autocorr(mk))
        norm = n_free[s] * (w / N) + 2.0 * np.sum(ac[1:] * K_d[: len(ac) - 1])
        V_cluster += v_blk[s] * (n_free[s] * (w / N) - norm / n_free[s])

    return {
        "description": "CE-3: Deterministic spatially clustered subset R_cluster subset B with exact same per-block counts f_s.",
        "X": X,
        "M_cluster": M_cluster,
        "V_cluster": float(V_cluster),
        "E_cluster": M_cluster + float(V_cluster),
        "reference_E_matched_10M": 17.21959194945383,
        "reference_E_div_10M": 15.44049759152347,
        "reference_Q_obs_10M": 11.791668046303096,
    }


def ce4_model1_bridge_and_shared_factors(scales: List[int] = [100_000, 1_000_000, 10_000_000]) -> Dict[str, object]:
    """
    CE-4: Direct numerical audit of inversao-pares.md (Model I) AND the exact
    decomposition of M(U_div) (Model II) into Diagonal + Shared-Factor(K) + Rest(K).
    """
    rows = []
    for X in scales:
        pop = segmented_population(X, z_mult=2.0, h_mode="y_log_X")
        y, z, H = int(pop["y"]), int(pop["z"]), int(pop["H"])
        pos: np.ndarray = pop["pos"]
        is_prime: np.ndarray = pop["is_prime"]
        free_div: np.ndarray = pop["free_div"]

        alpha = 0.4
        beta = 1.0 - alpha
        L = math.log(X)
        k_asym = math.log(beta / alpha)
        K_const = alpha * beta * k_asym * (1.0 + k_asym)
        lam_asym = 1.0 / beta  # c = 1

        n_P = int(is_prime.sum())
        n_B = int(len(pos) - n_P)
        a = n_P / float(X)
        b = n_B / float(X)
        D = 1.0 / a + 1.0 / b

        # --- Model I: continuous smooth-profile detrended field Z = (P-p0)/a - (B-by)/b ---
        n_vals = np.arange(X + 1, 2 * X + 1, dtype=np.float64)
        log_n = np.log(n_vals)
        log_y = math.log(y)
        p0 = 1.0 / log_n
        by = np.log((log_n - log_y) / log_y) / log_n
        Z = -p0 / a + by / b
        Z[pos[is_prime]] += 1.0 / a
        Z[pos[~is_prime]] -= 1.0 / b
        # Sliding window sum of length H over all windows intersecting (X, 2X]
        cs = np.empty(X + 1, dtype=np.float64)
        cs[0] = 0.0
        np.cumsum(Z, out=cs[1:])
        # All windows [x+1, x+H] for x = -H+1 .. X-1
        lo = np.maximum(0, np.arange(1 - H, X))
        hi = np.minimum(X, np.arange(1, X + H))
        win_sums = cs[hi] - cs[lo]
        J_Z = float(np.dot(win_sums, win_sums)) / float(X)
        R_Z = J_Z / (H * D)

        # Exact shared-factor sum S_cap in Model I (Fejer kernel w(d/H)) AND split into p in (y, 2y] vs p > 2y
        # AND exact shared-factor sum in Model II (Dirichlet kernel K(d)) for p in (y, 2y]!
        N = int(fft.next_fast_len(X + H - 1, real=True))
        ell = 64 * H
        b_max = (N - 1) // (2 * H)
        w_dir = 2 * b_max + 1

        # Need primes up to 2X/y to enumerate pq in (X, 2X] with y < p <= 2X/y
        # Wait: every shared prime p must satisfy p * 2 < H (since distinct odd primes q,r have |q-r|>=2)
        # for Fejer w((pq-pr)/H) > 0! For Dirichlet K, p in (y, 2y] has q in (X/p, 2X/p].
        max_q_needed = (2 * X) // y + 1
        all_p = small_primes_up_to(max_q_needed)
        primes_gt_y = all_p[all_p > y]

        # 1. Exact Model I S_cap (Fejer kernel): sum_{y < p < H/2} sum_{q != r in (X/p, 2X/p]} (1 - p|q-r|/H)_+
        S_cap_raw_total = 0.0
        S_cap_raw_y_2y = 0.0
        S_cap_raw_2y_4y = 0.0
        S_cap_raw_gt_4y = 0.0

        # 2. Exact Model II shared-factor sum for R_div (p in (y, 2y]) under Dirichlet kernel K(d)!
        # Note: in M(U_div) = ||a_div||_K^2 where a_div = -q_s (R_div - (f_s/m_s) S),
        # weight of each pair (u, v) in R_div x R_div is q_{s(u)} * q_{s(v)} * K(u - v).
        ids = (pos // ell).astype(np.int64)
        K_blocks = int(ids[-1]) + 1
        m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
        k_cnt = np.bincount(ids, weights=is_prime.astype(np.int64), minlength=K_blocks).astype(np.int64)
        fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
        n_free = m_cnt - fixed_cnt
        q_blk = k_cnt / n_free
        p_blk = k_cnt / m_cnt

        a_div_vec = free_div.astype(np.float64) * q_blk[ids] - p_blk[ids]
        M_div_diag = float((w_dir / float(N)) * np.sum(a_div_vec ** 2))
        f_adiv = segmented_rfft_low(pos, a_div_vec, N, b_max + 1)
        mw = np.full(b_max + 1, 2.0); mw[0] = 1.0
        M_div_total = float(np.dot(mw, (f_adiv.real ** 2 + f_adiv.imag ** 2) / float(N)))

        # Also isolate ||q * R_div||_K^2 to split R_div x R_div into shared-p vs distinct-p vs cross-with-S!
        qR_vec = (~free_div).astype(np.float64) * q_blk[ids]
        f_qR = segmented_rfft_low(pos, qR_vec, N, b_max + 1)
        qR_total_K = float(np.dot(mw, (f_qR.real ** 2 + f_qR.imag ** 2) / float(N)))
        qR_diag_K = float((w_dir / float(N)) * np.sum(qR_vec ** 2))

        M_div_shared_K = 0.0

        # Compute Model I shared-factor sums for all p in (y, H/2]
        p_candidates = primes_gt_y[primes_gt_y <= max(z, H // 2)]
        for p in p_candidates:
            p_int = int(p)
            q_lo = max(y, X // p_int)
            q_hi = (2 * X) // p_int
            # Slice primes in (q_lo, q_hi]
            i0 = int(np.searchsorted(primes_gt_y, q_lo, side="right"))
            i1 = int(np.searchsorted(primes_gt_y, q_hi, side="right"))
            qs = primes_gt_y[i0:i1]
            if len(qs) < 2:
                continue
            # Fejer sum for pairs with p*(r-q) < H
            if p_int < H // 2:
                max_dq = (H - 1) // p_int
                s_p = 0.0
                # Two-pointer since max_dq <= H/y ~ 16 is tiny!
                nq = len(qs)
                for idx_i in range(nq):
                    qi = int(qs[idx_i])
                    j = idx_i + 1
                    while j < nq:
                        dq = int(qs[j]) - qi
                        if dq > max_dq:
                            break
                        s_p += 2.0 * (1.0 - (p_int * dq) / float(H))
                        j += 1
                S_cap_raw_total += s_p
                if p_int <= z:
                    S_cap_raw_y_2y += s_p
                elif p_int <= 2 * z:
                    S_cap_raw_2y_4y += s_p
                else:
                    S_cap_raw_gt_4y += s_p

            # Model II exact Dirichlet K sum for p in (y, 2y] via exact Fourier norm ||q * R_p||_K^2 - diag!
            if p_int <= z:
                n_rp = p_int * qs - (X + 1)
                blk_rp = n_rp // ell
                q_rp = q_blk[blk_rp]
                # Direct low-mode DFT of R_p weighted by q_blk (only ~150-3000 points per prime p!)
                # Wait: even faster via per-mode or segmented_rfft? len(qs) at X=10M is ~700-1400,
                # and b_max = 496: outer product is 1400 x 497 = 7e5 ops (~1 ms per prime p, 90 primes = 0.1s)!
                j_vec = np.arange(b_max + 1, dtype=np.int64)
                # Chunk over qs if needed
                angles = -2.0 * math.pi * ((np.outer(n_rp.astype(np.int64), j_vec) % N) / float(N))
                # Sum q_rp * exp(i * angles)
                re_sum = q_rp @ np.cos(angles)
                im_sum = q_rp @ np.sin(angles)
                e_rp_K = float(np.dot(mw, (re_sum ** 2 + im_sum ** 2) / float(N)))
                diag_rp_K = float((w_dir / float(N)) * np.sum(q_rp ** 2))
                M_div_shared_K += (e_rp_K - diag_rp_K)

        S_cap = S_cap_raw_total / (float(X) * b * b * D)
        S_cap_y2y = S_cap_raw_y_2y / (float(X) * b * b * D)
        S_cap_2y4y = S_cap_raw_2y_4y / (float(X) * b * b * D)
        S_cap_gt4y = S_cap_raw_gt_4y / (float(X) * b * b * D)

        # Model I: 1 - R_Z = -S_cap - E_resto + (1 - ||Z||^2/D)
        Z_diag_err = 1.0 - float(np.dot(Z, Z)) / (float(X) * D)
        E_resto = -(1.0 - R_Z) - S_cap + Z_diag_err
        KL_S_cap = K_const * L * S_cap
        KL_E_resto = K_const * L * E_resto
        second_order_ref = (math.log(L) ** 2) / (2.0 * beta * L)
        Delta_M_lam_approx = KL_S_cap - lam_asym + second_order_ref
        target_combo = KL_E_resto + lam_asym + Delta_M_lam_approx

        # Model II: exact 4-way split of M_div_total
        # M_div_total = M_div_diag + shared_p(R_div x R_div) + distinct_p(R_div x R_div) + offdiag_cross_with_S
        M_div_distinct_p_K = (qR_total_K - qR_diag_K) - M_div_shared_K
        M_div_cross_S_offdiag_K = (M_div_total - M_div_diag) - (qR_total_K - qR_diag_K)
        M_div_nonshared_cross_K = M_div_total - M_div_diag - M_div_shared_K

        rows.append(
            {
                "X": X,
                "y": y,
                "z": z,
                "H": H,
                "L": L,
                "model1_inversao_pares": {
                    "R_Z": R_Z,
                    "1_minus_R_Z": 1.0 - R_Z,
                    "Z_diag_err": Z_diag_err,
                    "S_cap": S_cap,
                    "S_cap_share_y_2y_pct": 100.0 * S_cap_y2y / S_cap if S_cap > 0 else 0.0,
                    "S_cap_share_2y_4y_pct": 100.0 * S_cap_2y4y / S_cap if S_cap > 0 else 0.0,
                    "S_cap_share_gt_4y_pct": 100.0 * S_cap_gt4y / S_cap if S_cap > 0 else 0.0,
                    "E_resto": E_resto,
                    "E_resto_over_S_cap": E_resto / S_cap if S_cap > 0 else float("nan"),
                    "K_const": K_const,
                    "lambda": lam_asym,
                    "KL_S_cap": KL_S_cap,
                    "KL_E_resto": KL_E_resto,
                    "KL_S_cap_plus_E_resto": KL_S_cap + KL_E_resto,
                    "second_order_ref": second_order_ref,
                    "Delta_inferred_from_eq5": Delta_M_lam_approx,
                    "combo_KL_Eresto_plus_lam_plus_Delta": target_combo,
                },
                "model2_M_div_anatomy": {
                    "M_div_total": M_div_total,
                    "M_div_diag": M_div_diag,
                    "qR_diag_K": qR_diag_K,
                    "M_div_shared_factor_K": M_div_shared_K,
                    "M_div_distinct_p_Rdiv_K": M_div_distinct_p_K,
                    "M_div_cross_S_offdiag_K": M_div_cross_S_offdiag_K,
                    "M_div_nonshared_and_cross_K": M_div_nonshared_cross_K,
                    "ratio_total_over_diag": M_div_total / M_div_diag,
                    "shared_over_diag": M_div_shared_K / M_div_diag,
                    "distinct_p_over_diag": M_div_distinct_p_K / M_div_diag,
                    "cross_S_offdiag_over_diag": M_div_cross_S_offdiag_K / M_div_diag,
                    "nonshared_cross_over_diag": M_div_nonshared_cross_K / M_div_diag,
                },
            }
        )

    return {
        "description": "CE-4: Direct audit of inversao-pares.md (Model I) and shared-factor vs non-shared/cross-sieve anatomy of M(U_div) (Model II).",
        "scales": rows,
    }


def ce5_cantelli_tightness_mc(X: int = 1_000_000, n_mc: int = 200, seed: int = 20261219) -> Dict[str, object]:
    """
    CE-5: Compare exact Cantelli Frobenius upper bound V against empirical Monte Carlo
    variance of T(U_rand) over n_mc draws at X = 1_000_000.
    """
    base = run_scale(X, z_mult=2.0, ell_mult=64, h_mode="y_log_X", do_spatial_crosscheck=False)
    pop = segmented_population(X, z_mult=2.0, h_mode="y_log_X")
    H = int(pop["H"])
    pos: np.ndarray = pop["pos"]
    is_prime: np.ndarray = pop["is_prime"]
    free_div: np.ndarray = pop["free_div"]

    N = int(fft.next_fast_len(X + H - 1, real=True))
    ell = 64 * H
    b_max = (N - 1) // (2 * H)
    w = 2 * b_max + 1
    M_modes = b_max + 1
    invN = 1.0 / float(N)
    mw = np.full(M_modes, 2.0); mw[0] = 1.0

    ids = (pos // ell).astype(np.int64)
    K_blocks = int(ids[-1]) + 1
    m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
    k_cnt = np.bincount(ids, weights=is_prime.astype(np.int64), minlength=K_blocks).astype(np.int64)
    b_cnt = m_cnt - k_cnt
    fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
    n_free = m_cnt - fixed_cnt
    p_blk = k_cnt / m_cnt
    q_blk = k_cnt / n_free
    v_blk = q_blk * (1.0 - q_blk) * n_free / (n_free - 1.0)
    cuts = np.r_[0, 1 + np.flatnonzero(np.diff(ids)), len(ids)]

    # Precompute block indices of semiprimes & exact V_free constant part (recall V_free varies < 1e-4!)
    b_indices = [l_idx + np.flatnonzero(~is_prime[l_idx:r_idx]) for l_idx, r_idx in zip(cuts[:-1], cuts[1:])]
    rng = np.random.default_rng(seed)

    # Full rfft at X=1M takes ~15 ms! So 200 draws take ~4 seconds!
    # Also compute exact V_free per draw via per-block rfft? Even simpler:
    # V_free(U) = sum_s v_s (n_s w/N - (1/n_s) * sum_{|j|<=b} |F_{U_s}(j)|^2 / N),
    # and for X=1M we already know M(U) varies by ~0.1 while V(U) varies by < 1e-5; still compute FULL T(U)!
    # Use full rfft for M(U), and compute V_free variation via exact spatial autocorr only on 10 draws to confirm < 1e-5,
    # or compute M(U) + V_free(U) on all 200 draws using fast small-block Bluestein (K_blocks=5 at X=1M!).
    j_arr = np.arange(M_modes, dtype=np.int64)
    bluestein_full = ModularBluestein(ell, N, M_modes)
    engines = []
    phases = []
    locs = []
    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        blk_start = s * ell
        blk_len = min(ell, X - blk_start)
        locs.append(pos[l_idx:r_idx].astype(np.int64) - blk_start)
        engines.append(bluestein_full if blk_len == ell else ModularBluestein(blk_len, N, M_modes))
        phases.append(np.exp(-2j * np.pi * ((j_arr * blk_start) % N) / N))

    def abs2(z_a: np.ndarray) -> np.ndarray:
        return z_a.real * z_a.real + z_a.imag * z_a.imag

    # Precompute F_S for each block
    F_S = [phases[s] * engines[s].transform_sparse(locs[s], np.ones(len(locs[s]))) for s in range(K_blocks)]

    T_draws = np.empty(n_mc, dtype=np.float64)
    M_draws = np.empty(n_mc, dtype=np.float64)
    V_draws = np.empty(n_mc, dtype=np.float64)
    for t_idx in range(n_mc):
        S_a = np.zeros(M_modes, dtype=np.complex128)
        V_tot = 0.0
        for s in range(K_blocks):
            l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
            chosen_abs = rng.choice(b_indices[s], size=int(fixed_cnt[s]), replace=False)
            chosen_loc = pos[chosen_abs].astype(np.int64) - s * ell
            F_R = phases[s] * engines[s].transform_sparse(chosen_loc, np.ones(len(chosen_loc)))
            F_U = F_S[s] - F_R
            F_a = q_blk[s] * F_U - p_blk[s] * F_S[s]
            S_a += F_a
            V_tot += float(np.dot(mw, invN * v_blk[s] * (n_free[s] - abs2(F_U) / n_free[s])))
        M_tot = float(np.dot(mw, invN * abs2(S_a)))
        M_draws[t_idx] = M_tot
        V_draws[t_idx] = V_tot
        T_draws[t_idx] = M_tot + V_tot

    ca = base["cantelli_audit"]
    en = base["energies"]
    emp_var_T = float(np.var(T_draws, ddof=1))
    emp_var_V = float(np.var(V_draws, ddof=1))
    emp_mean_T = float(np.mean(T_draws))
    return {
        "description": "CE-5: Monte Carlo tightness check of Cantelli Frobenius variance bound at X=1M (200 draws).",
        "X": X,
        "n_mc": n_mc,
        "seed": seed,
        "E_matched_exact": en["E_matched"],
        "MC_mean_T": emp_mean_T,
        "E_div": en["E_div"],
        "delta": en["delta_matched_minus_div"],
        "MC_min_T": float(T_draws.min()),
        "MC_max_T": float(T_draws.max()),
        "MC_var_T": emp_var_T,
        "MC_var_V_free_only": emp_var_V,
        "analytic_var_linear": ca["var_linear"],
        "analytic_var_quad_upper": ca["var_quad_upper"],
        "analytic_cov_lin_quad": ca["cov_lin_quad"],
        "analytic_V_upper": ca["var_upper_V"],
        "ratio_V_upper_to_MC_var_T": ca["var_upper_V"] / emp_var_T,
        "implied_true_z_score": -en["delta_matched_minus_div"] / math.sqrt(emp_var_T),
        "upper_bound_z_score": ca["z_score_total_vs_V_upper"],
    }


def main() -> None:
    t0 = time.perf_counter()
    print("=== Running CE-1: Scrambled primes inside U_div (X=10M) ===", flush=True)
    r_ce1 = ce1_scrambled_primes_on_Udiv(10_000_000)
    print(f"  Real E_div={r_ce1['E_div']:.5f} | Fake mean Q_obs={r_ce1['mean_Q_obs_fake']:.5f} | Fake mean E_matched={r_ce1['mean_E_matched_fake']:.5f} | Fake Delta={r_ce1['mean_delta_matched_minus_div']:.5f}", flush=True)

    print("=== Running CE-2: Frequency band crossover & Parseval conservation (X=10M) ===", flush=True)
    r_ce2 = ce2_band_crossover_and_parseval(10_000_000)
    for b in r_ce2["bands"]:
        print(f"  {b['band']:38s}: ratio_qxi/white={b['ratio_qxidiv_to_white']:.4f}, M_rand-M_div={b['M_rand_minus_M_div']:+.4f}", flush=True)
    for c in r_ce2["cutoff_sweep"]:
        print(f"  cutoff {c['label']:24s} (2H/z={c['two_H_over_z']:6.2f}): ratio={c['ratio_qxidiv_to_white']:.4f}, M_rand-M_div={c['M_rand_minus_M_div_flat']:+.4f}", flush=True)

    print("=== Running CE-3: Clustered deterministic reversal (X=10M) ===", flush=True)
    r_ce3 = ce3_clustered_reversal(10_000_000)
    print(f"  E_cluster={r_ce3['E_cluster']:.5f} vs E_matched={r_ce3['reference_E_matched_10M']:.5f} vs E_div={r_ce3['reference_E_div_10M']:.5f}", flush=True)

    print("=== Running CE-4: Model I (inversao-pares.md) & Model II shared-factor anatomy (10^5, 10^6, 10^7) ===", flush=True)
    r_ce4 = ce4_model1_bridge_and_shared_factors([100_000, 1_000_000, 10_000_000])
    for row in r_ce4["scales"]:
        m1 = row["model1_inversao_pares"]
        m2 = row["model2_M_div_anatomy"]
        print(
            f"  X={row['X']:>10d}: R_Z={m1['R_Z']:.5f} | S_cap={m1['S_cap']:.5f} (y..2y={m1['S_cap_share_y_2y_pct']:.1f}%) "
            f"| E_resto/S_cap={m1['E_resto_over_S_cap']:.4f} | KL*(S_cap+E_resto)={m1['KL_S_cap_plus_E_resto']:+.4f} "
            f"| M_div/diag={m2['ratio_total_over_diag']:.4f} (shared={m2['shared_over_diag']:+.4f}, rest={m2['nonshared_cross_over_diag']:+.4f})",
            flush=True,
        )

    print("=== Running CE-5: Cantelli Frobenius tightness MC (X=1M, 200 draws) ===", flush=True)
    r_ce5 = ce5_cantelli_tightness_mc(1_000_000, n_mc=200)
    print(
        f"  MC var(T)={r_ce5['MC_var_T']:.6f} vs V_upper={r_ce5['analytic_V_upper']:.6f} "
        f"(ratio={r_ce5['ratio_V_upper_to_MC_var_T']:.2f}x, true z={r_ce5['implied_true_z_score']:.2f})",
        flush=True,
    )

    out = {
        "status": "EXPLORATORY_AND_COUNTEREXAMPLES",
        "elapsed_sec": time.perf_counter() - t0,
        "CE1_scrambled_primes": r_ce1,
        "CE2_band_crossover_parseval": r_ce2,
        "CE3_clustered_reversal": r_ce3,
        "CE4_model1_bridge_and_shared_factors": r_ce4,
        "CE5_cantelli_tightness_mc": r_ce5,
    }
    out_path = Path("experiments/results/exp-0012-counterexamples-and-bridge.json")
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(out, indent=2), encoding="utf-8")
    print(f"Saved exploratory & counterexample suite to {out_path} in {out['elapsed_sec']:.1f}s", flush=True)


if __name__ == "__main__":
    main()
