"""
QST-0009 / EXP-0012: Independent reproduction, exact per-frequency spectral
decomposition, Cantelli/4th-moment audit, and preregistered out-of-sample
generalization on (160M, 320M] for slow-wave prime-semiprime contrast.

Memory-safe segmented implementation (peak RAM < 300 MB even at X = 160_000_000):
  - Segmented sieve of Eratosthenes on (X, 2X] storing only survivors S.
  - Exact Cooley-Tukey segmented rfft / irfft (N = P * Q, P <= 64) for low modes.
  - Exact modular-phase Bluestein DFT per block for all slow-wave modes 0..b.
  - Independent spatial autocorrelation cross-check for E_div and E_matched.

Usage:
  python experiments/python/qst0009_slow_wave_audit.py --scales 10M 20M 40M 80M --out experiments/results/exp-0012-reproduction-10M-80M.json
  python experiments/python/qst0009_slow_wave_audit.py --scales 160M --out experiments/results/exp-0012-preregistered-160M.json
"""

from __future__ import annotations

import argparse
import gc
import json
import math
import platform
import time
import tracemalloc
from pathlib import Path
from typing import Dict, List, Tuple

import numpy as np
from scipy import fft, signal


def exact_y_floor(X: int) -> int:
    """Exact integer floor(X^(2/5)) with integer verification."""
    y = int(round(X ** 0.4))
    while (y + 1) ** 5 <= X * X:
        y += 1
    while y ** 5 > X * X:
        y -= 1
    if not (2 <= y < X and (y + 1) ** 3 > 2 * X):
        raise ValueError(f"Cubic condition failed for X={X}, y={y}")
    return y


def small_primes_up_to(limit: int) -> np.ndarray:
    """Sieve of Eratosthenes up to limit."""
    sieve = np.ones(limit + 1, dtype=bool)
    sieve[:2] = False
    for p in range(2, math.isqrt(limit) + 1):
        if sieve[p]:
            sieve[p * p :: p] = False
    return np.flatnonzero(sieve).astype(np.int64)


def segmented_population(
    X: int, z_mult: float = 2.0, seg_size: int = 2_000_000, h_mode: str = "y_log_X"
) -> Dict[str, object]:
    """
    Segmented sieve on I = (X, 2X] returning survivors S = P union B:
      - pos: uint32 offsets i = n - (X + 1) in [0, X)
      - is_prime: bool array on S
      - free_div: bool array on S (True iff no prime factor in (y, z])
    Peak RAM stays below ~100 MB even at X = 160_000_000.
    """
    y = exact_y_floor(X)
    z = int(math.floor(z_mult * y))
    if h_mode == "y_log_X":
        H = math.floor(y * math.log(X))
    elif h_mode == "Xalpha_log_X":
        H = math.floor((X ** 0.4) * math.log(X))
    else:
        raise ValueError(f"Unknown h_mode: {h_mode}")

    max_p = math.isqrt(2 * X)
    primes = small_primes_up_to(max_p)
    p_le_y = primes[primes <= y]
    p_yz = primes[(primes > y) & (primes <= z)]
    p_gt_z = primes[primes > z]

    pos_chunks: List[np.ndarray] = []
    prime_chunks: List[np.ndarray] = []
    free_chunks: List[np.ndarray] = []

    for seg_start in range(0, X, seg_size):
        seg_end = min(seg_start + seg_size, X)
        seg_len = seg_end - seg_start
        low_val = X + 1 + seg_start

        # live: survives sieve by primes <= y
        live = np.ones(seg_len, dtype=bool)
        for p in p_le_y:
            rem = (-low_val) % int(p)
            live[rem::int(p)] = False

        # free_seg: additionally avoids primes in (y, z]
        free_seg = live.copy()
        for p in p_yz:
            rem = (-low_val) % int(p)
            free_seg[rem::int(p)] = False

        # is_prime_seg: additionally avoids primes > z up to sqrt(2X)
        is_prime_seg = free_seg.copy()
        for p in p_gt_z:
            p_int = int(p)
            start_off = (-low_val) % p_int
            # Since low_val = X+1 > sqrt(2X) >= p for all X >= 4, first multiple >= 2p
            if low_val + start_off == p_int:
                start_off += p_int
            is_prime_seg[start_off::p_int] = False

        idx_live = np.flatnonzero(live)
        pos_chunks.append((idx_live + seg_start).astype(np.uint32))
        prime_chunks.append(is_prime_seg[idx_live])
        free_chunks.append(free_seg[idx_live])

    pos = np.concatenate(pos_chunks)
    is_prime = np.concatenate(prime_chunks)
    free_div = np.concatenate(free_chunks)

    # Sanity checks matching #7860948303
    assert np.all(~is_prime[~free_div]), "No prime can be marked fixed by divisibility!"
    n_primes = int(is_prime.sum())
    assert 0 < n_primes < len(pos)

    return {
        "X": X,
        "y": y,
        "z": z,
        "H": H,
        "pos": pos,
        "is_prime": is_prime,
        "free_div": free_div,
    }


def choose_ct_factor(N: int, max_P: int = 64) -> int:
    """Choose largest smooth factor P <= max_P dividing N."""
    P = 1
    tmp = N
    for f in (2, 3, 5, 7):
        while tmp % f == 0 and P * f <= max_P:
            P *= f
            tmp //= f
    return P


def segmented_rfft_low(pos: np.ndarray, val: np.ndarray, N: int, M: int) -> np.ndarray:
    """
    Exact low-frequency DFT sum_{k} val[k] * exp(-2*pi*i*j*pos[k]/N) for j=0..M-1
    using Cooley-Tukey factorization N = P * Q (peak RAM O(Q)).
    """
    P = choose_ct_factor(N, max_P=64)
    Q = N // P
    assert M <= Q // 2 + 1, f"M={M} exceeds Q//2+1={Q // 2 + 1}"
    j_arr = np.arange(M, dtype=np.int64)
    out = np.zeros(M, dtype=np.complex128)
    buf = np.zeros(Q, dtype=np.float64)
    pos64 = pos.astype(np.int64, copy=False)
    for p_rem in range(P):
        mask = (pos64 % P) == p_rem
        if not np.any(mask):
            continue
        buf.fill(0.0)
        buf[pos64[mask] // P] = val[mask]
        sub_f = fft.rfft(buf, n=Q, workers=-1)[:M]
        phase = np.exp(-2j * np.pi * ((j_arr * p_rem) % N) / N)
        out += sub_f * phase
    return out


def segmented_irfft_at_pos(freq_low: np.ndarray, pos: np.ndarray, N: int) -> np.ndarray:
    """
    Exact evaluation at indices `pos` of irfft(freq_low_padded_to_N, n=N),
    where freq_low contains modes 0..b (with b <= Q//2).
    """
    P = choose_ct_factor(N, max_P=64)
    Q = N // P
    M = len(freq_low)
    assert M <= Q // 2 + 1
    j_arr = np.arange(M, dtype=np.int64)
    out = np.empty(len(pos), dtype=np.float64)
    pos64 = pos.astype(np.int64, copy=False)
    f_buf = np.zeros(Q // 2 + 1, dtype=np.complex128)
    for p_rem in range(P):
        mask = (pos64 % P) == p_rem
        if not np.any(mask):
            continue
        f_buf.fill(0.0)
        f_buf[:M] = freq_low * np.exp(2j * np.pi * ((j_arr * p_rem) % N) / N)
        rec = fft.irfft(f_buf, n=Q, workers=-1) / P
        out[mask] = rec[pos64[mask] // P]
    return out


class ModularBluestein:
    """
    Exact Bluestein chirp-Z transform for modes j = 0..M-1 on length-L block
    with grid N, using exact int64 modular phase reduction mod 2N to achieve ~1e-13 accuracy.
    """

    def __init__(self, L: int, N: int, M: int):
        self.L = L
        self.N = N
        self.M = M
        twoN = 2 * N
        r = np.arange(L, dtype=np.int64)
        self.a_phase = np.exp(-1j * np.pi * ((r * r) % twoN) / N)
        j = np.arange(M, dtype=np.int64)
        self.c_phase = np.exp(-1j * np.pi * ((j * j) % twoN) / N)
        self.nfft = fft.next_fast_len(L + M - 1)
        h = np.zeros(self.nfft, dtype=np.complex128)
        k_pos = np.arange(M, dtype=np.int64)
        h[:M] = np.exp(1j * np.pi * ((k_pos * k_pos) % twoN) / N)
        k_neg = np.arange(1, L, dtype=np.int64)
        h[self.nfft - k_neg] = np.exp(1j * np.pi * ((k_neg * k_neg) % twoN) / N)
        self.H_fft = fft.fft(h, workers=-1)
        self.buf = np.zeros(self.nfft, dtype=np.complex128)

    def transform_sparse(self, loc: np.ndarray, val: np.ndarray) -> np.ndarray:
        """Transform a vector supported on indices `loc` (in 0..L-1) with values `val`."""
        self.buf.fill(0.0)
        self.buf[loc] = val * self.a_phase[loc]
        conv = fft.ifft(fft.fft(self.buf, workers=-1) * self.H_fft, workers=-1)
        return self.c_phase * conv[: self.M]


def linear_autocorr(x: np.ndarray) -> np.ndarray:
    """Linear autocorrelation for d >= 0 (matching #7860948303)."""
    n = len(x)
    if n < 200:
        return np.correlate(x, x, "full")[n - 1 :]
    size = fft.next_fast_len(2 * n - 1, real=True)
    z = fft.rfft(x, n=size, workers=-1)
    return fft.irfft(z.real ** 2 + z.imag ** 2, n=size, workers=-1)[:n]


def block_constants(m: int, k: int) -> Tuple[float, float, float]:
    """Variance t in 1^perp, 4th-order coefficient a4, and block bound 2*a4 + max(0, t-6*a4)."""
    if m < 4:
        raise ValueError(f"4th-order test requires m >= 4, got m={m}")
    t = k * (m - k) / (m * (m - 1))
    a4 = k * (k - 1) * (m - k) * (m - k - 1) / (m * (m - 1) * (m - 2) * (m - 3))
    return t, a4, 2.0 * a4 + max(0.0, t - 6.0 * a4)


def run_scale(
    X: int,
    z_mult: float = 2.0,
    ell_mult: int = 64,
    h_mode: str = "y_log_X",
    save_spectra_path: Path | None = None,
    do_spatial_crosscheck: bool = True,
) -> Dict[str, object]:
    """Run full audit + exact per-frequency spectral decomposition + Cantelli bound for (X, 2X]."""
    t0 = time.perf_counter()
    tracemalloc.start()

    pop = segmented_population(X, z_mult=z_mult, h_mode=h_mode)
    y = int(pop["y"])
    z = int(pop["z"])
    H = int(pop["H"])
    pos: np.ndarray = pop["pos"]
    is_prime: np.ndarray = pop["is_prime"]
    free_div: np.ndarray = pop["free_div"]

    N = int(fft.next_fast_len(X + H - 1, real=True))
    ell = ell_mult * H
    b_max = (N - 1) // (2 * H)
    w = 2 * b_max + 1
    M_modes = b_max + 1

    t_sieve = time.perf_counter() - t0

    # Block structure
    ids = (pos // ell).astype(np.int64)
    K_blocks = int(ids[-1]) + 1
    m_cnt = np.bincount(ids, minlength=K_blocks).astype(np.int64)
    k_cnt = np.bincount(ids, weights=is_prime.astype(np.int64), minlength=K_blocks).astype(np.int64)
    b_cnt = m_cnt - k_cnt
    fixed_cnt = np.bincount(ids[~free_div], minlength=K_blocks).astype(np.int64)
    n_free = m_cnt - fixed_cnt

    assert np.all(k_cnt >= 2) and np.all(b_cnt >= 4) and np.all(fixed_cnt <= b_cnt)
    assert np.all(n_free >= k_cnt)

    p_blk = k_cnt / m_cnt
    q_blk = k_cnt / n_free
    v_blk = q_blk * (1.0 - q_blk) * n_free / (n_free - 1.0)
    lam_blk = q_blk * fixed_cnt / b_cnt
    t_blk = fixed_cnt * (b_cnt - fixed_cnt) / (b_cnt * (b_cnt - 1.0))

    # Build cuts for blocks
    cuts = np.r_[0, 1 + np.flatnonzero(np.diff(ids)), len(ids)]
    assert len(cuts) - 1 == K_blocks

    # Compute exact per-block slow-wave DFTs via modular Bluestein
    t1 = time.perf_counter()
    F_Yobs = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_adiv = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_Udiv = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_S = np.empty((K_blocks, M_modes), dtype=np.complex128)
    F_B = np.empty((K_blocks, M_modes), dtype=np.complex128)

    j_arr = np.arange(M_modes, dtype=np.int64)
    bluestein_full = ModularBluestein(ell, N, M_modes)

    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        blk_start = s * ell
        blk_len = min(ell, X - blk_start)
        loc = (pos[l_idx:r_idx].astype(np.int64) - blk_start)
        pr_s = is_prime[l_idx:r_idx]
        fr_s = free_div[l_idx:r_idx]

        engine = bluestein_full if blk_len == ell else ModularBluestein(blk_len, N, M_modes)
        phase = np.exp(-2j * np.pi * ((j_arr * blk_start) % N) / N)

        y_val = pr_s.astype(np.float64) - p_blk[s]
        a_val = fr_s.astype(np.float64) * q_blk[s] - p_blk[s]
        ones_s = np.ones(len(loc), dtype=np.float64)

        F_Yobs[s] = phase * engine.transform_sparse(loc, y_val)
        F_adiv[s] = phase * engine.transform_sparse(loc, a_val)
        F_Udiv[s] = phase * engine.transform_sparse(loc[fr_s], np.ones(int(fr_s.sum()), dtype=np.float64))
        F_S[s] = phase * engine.transform_sparse(loc, ones_s)
        sel_b = ~pr_s
        F_B[s] = phase * engine.transform_sparse(loc[sel_b], np.ones(int(sel_b.sum()), dtype=np.float64))

    del bluestein_full
    t_dft = time.perf_counter() - t1

    # Derived exact per-block DFTs (algebraic identities)
    frac_fb = (fixed_cnt / b_cnt)[:, None]
    F_Rdiv = F_S - F_Udiv
    F_Ubar = F_S - frac_fb * F_B
    F_abar = lam_blk[:, None] * F_Yobs
    F_xidiv = F_Rdiv - frac_fb * F_B

    # Algebraic identity cross-check: F_adiv == F_abar - q_blk * F_xidiv
    adiv_ident_err = float(np.max(np.abs(F_adiv - (F_abar - q_blk[:, None] * F_xidiv))))
    assert adiv_ident_err < 1e-8, f"a_div identity error too large: {adiv_ident_err}"

    # Independent Cooley-Tukey global DFT cross-check
    Y_obs_vec = is_prime.astype(np.float64) - p_blk[ids]
    a_div_vec = free_div.astype(np.float64) * q_blk[ids] - p_blk[ids]
    ct_Yobs = segmented_rfft_low(pos, Y_obs_vec, N, M_modes)
    ct_adiv = segmented_rfft_low(pos, a_div_vec, N, M_modes)
    ct_yobs_err = float(np.max(np.abs(F_Yobs.sum(axis=0) - ct_Yobs)))
    ct_adiv_err = float(np.max(np.abs(F_adiv.sum(axis=0) - ct_adiv)))
    assert ct_yobs_err < 1e-6 and ct_adiv_err < 1e-6, (ct_yobs_err, ct_adiv_err)

    # Mode weights: 1 for j=0, 2 for j=1..b_max (since conjugate pairs j and N-j)
    mw = np.full(M_modes, 2.0, dtype=np.float64)
    mw[0] = 1.0
    invN = 1.0 / float(N)

    def abs2(z_arr: np.ndarray) -> np.ndarray:
        return z_arr.real * z_arr.real + z_arr.imag * z_arr.imag

    # 1. Observed spectrum (intra + inter)
    S_Yobs = F_Yobs.sum(axis=0)
    spec_obs_total = invN * abs2(S_Yobs)
    spec_obs_intra = invN * abs2(F_Yobs).sum(axis=0)
    spec_obs_inter = spec_obs_total - spec_obs_intra

    # 2. Baseline within-block permutation (no fixed semiprimes)
    base_coef = (k_cnt * b_cnt) / (m_cnt * (m_cnt - 1.0))
    spec_base_var = invN * np.sum(
        base_coef[:, None] * (m_cnt[:, None] - abs2(F_S) / m_cnt[:, None]), axis=0
    )

    # 3. Divisibility-fixed model: E[|Z_j|^2 | U_div] = |E[Z_j | U_div]|^2 + Var(Z_j | U_div)
    S_adiv = F_adiv.sum(axis=0)
    spec_div_mean_total = invN * abs2(S_adiv)
    spec_div_mean_intra = invN * abs2(F_adiv).sum(axis=0)
    spec_div_mean_inter = spec_div_mean_total - spec_div_mean_intra
    spec_div_var_free = invN * np.sum(
        v_blk[:, None] * (n_free[:, None] - abs2(F_Udiv) / n_free[:, None]), axis=0
    )
    spec_div_total = spec_div_mean_total + spec_div_var_free

    # 4. Matched random control: E[T_j(U_rand)] = E[|E[Z_j | U_rand]|^2] + E[Var(Z_j | U_rand)]
    S_abar = F_abar.sum(axis=0)
    spec_rand_abar_total = invN * abs2(S_abar)
    spec_rand_abar_intra = invN * abs2(F_abar).sum(axis=0)
    spec_rand_abar_inter = spec_rand_abar_total - spec_rand_abar_intra

    # White-noise fluctuation term W_s(j) = t_s * (b_s - |F_B[s,j]|^2 / b_s)
    W_B = t_blk[:, None] * (b_cnt[:, None] - abs2(F_B) / b_cnt[:, None])
    spec_rand_mean_noise = invN * np.sum((q_blk ** 2)[:, None] * W_B, axis=0)
    spec_rand_mean_total = spec_rand_abar_total + spec_rand_mean_noise
    spec_rand_mean_intra = spec_rand_abar_intra + spec_rand_mean_noise
    spec_rand_mean_inter = spec_rand_abar_inter

    spec_rand_var_free = invN * np.sum(
        v_blk[:, None] * (n_free[:, None] - (abs2(F_Ubar) + W_B) / n_free[:, None]), axis=0
    )
    spec_rand_total = spec_rand_mean_total + spec_rand_var_free

    # 5. Exact Linear + Quadratic decomposition of T_j(U_div) - E[T_j(U_rand)]
    F_qxidiv = q_blk[:, None] * F_xidiv
    S_qxidiv = F_qxidiv.sum(axis=0)

    spec_lin_M_total = -2.0 * invN * (S_abar.real * S_qxidiv.real + S_abar.imag * S_qxidiv.imag)
    spec_lin_M_intra = -2.0 * invN * np.sum(
        F_abar.real * F_qxidiv.real + F_abar.imag * F_qxidiv.imag, axis=0
    )
    spec_lin_M_inter = spec_lin_M_total - spec_lin_M_intra
    spec_lin_V = 2.0 * invN * np.sum(
        (v_blk / n_free)[:, None] * (F_Ubar.real * F_xidiv.real + F_Ubar.imag * F_xidiv.imag),
        axis=0,
    )
    spec_lin_total = spec_lin_M_total + spec_lin_V

    spec_quad_M_total = invN * abs2(S_qxidiv) - spec_rand_mean_noise
    spec_quad_M_intra = invN * abs2(F_qxidiv).sum(axis=0) - spec_rand_mean_noise
    spec_quad_M_inter = spec_quad_M_total - spec_quad_M_intra
    spec_quad_V = -invN * np.sum(
        (v_blk / n_free)[:, None] * (abs2(F_xidiv) - W_B), axis=0
    )
    spec_quad_total = spec_quad_M_total + spec_quad_V

    # Check exact identity per frequency
    decomp_max_err = float(
        np.max(np.abs((spec_lin_total + spec_quad_total) - (spec_div_total - spec_rand_total)))
    )
    assert decomp_max_err < 1e-10, f"Decomposition identity error: {decomp_max_err}"

    # 6. Also isolate the slow-wave energy of R_div itself vs S (the sieve A_{Q_z} vs A_{Q_y})
    spec_Rdiv_centered_total = invN * abs2(F_Rdiv.sum(axis=0) - ((fixed_cnt / m_cnt)[:, None] * F_S).sum(axis=0))
    spec_xidiv_total = invN * abs2(F_xidiv.sum(axis=0))
    spec_xidiv_intra = invN * abs2(F_xidiv).sum(axis=0)
    spec_xidiv_inter = spec_xidiv_total - spec_xidiv_intra
    spec_xirand_white = invN * W_B.sum(axis=0)

    def wsum(arr: np.ndarray) -> float:
        return float(np.dot(mw, arr))

    # Scalar totals over the slow-wave band
    Q_obs = wsum(spec_obs_total)
    Q_obs_intra = wsum(spec_obs_intra)
    Q_obs_inter = wsum(spec_obs_inter)

    E_base = wsum(spec_base_var)

    E_div_mean_total = wsum(spec_div_mean_total)
    E_div_mean_intra = wsum(spec_div_mean_intra)
    E_div_mean_inter = wsum(spec_div_mean_inter)
    E_div_var_free = wsum(spec_div_var_free)
    E_div = wsum(spec_div_total)

    E_rand_abar_total = wsum(spec_rand_abar_total)
    E_rand_abar_intra = wsum(spec_rand_abar_intra)
    E_rand_abar_inter = wsum(spec_rand_abar_inter)
    E_rand_mean_noise = wsum(spec_rand_mean_noise)
    E_rand_mean_total = wsum(spec_rand_mean_total)
    E_rand_mean_intra = wsum(spec_rand_mean_intra)
    E_rand_mean_inter = wsum(spec_rand_mean_inter)
    E_rand_var_free = wsum(spec_rand_var_free)
    E_matched = wsum(spec_rand_total)

    # Linear & quadratic totals for T(U_div) - E[T(U_rand)] (negative means div < matched!)
    lin_M_total = wsum(spec_lin_M_total)
    lin_M_intra = wsum(spec_lin_M_intra)
    lin_M_inter = wsum(spec_lin_M_inter)
    lin_V = wsum(spec_lin_V)
    lin_total = wsum(spec_lin_total)

    quad_M_total = wsum(spec_quad_M_total)
    quad_M_intra = wsum(spec_quad_M_intra)
    quad_M_inter = wsum(spec_quad_M_inter)
    quad_V = wsum(spec_quad_V)
    quad_total = wsum(spec_quad_total)

    # Sub-band breakdown of Delta = E_matched - E_div across u = H*j/N in [0, 0.5)
    u_arr = H * j_arr / float(N)
    subband_edges = [(0.0, 0.05), (0.05, 0.125), (0.125, 0.25), (0.25, 0.5)]
    subbands = []
    for u_lo, u_hi in subband_edges:
        sel = (u_arr >= u_lo) & (u_arr < u_hi)
        w_sel = mw[sel]
        subbands.append(
            {
                "u_range": [u_lo, u_hi],
                "modes": int(sel.sum()),
                "Q_obs": float(np.dot(w_sel, spec_obs_total[sel])),
                "E_base": float(np.dot(w_sel, spec_base_var[sel])),
                "E_div": float(np.dot(w_sel, spec_div_total[sel])),
                "E_matched": float(np.dot(w_sel, spec_rand_total[sel])),
                "delta_matched_minus_div": float(
                    np.dot(w_sel, (spec_rand_total - spec_div_total)[sel])
                ),
                "delta_mean_intra": float(
                    np.dot(w_sel, (spec_rand_mean_intra - spec_div_mean_intra)[sel])
                ),
                "delta_mean_inter": float(
                    np.dot(w_sel, (spec_rand_mean_inter - spec_div_mean_inter)[sel])
                ),
                "delta_var_free": float(
                    np.dot(w_sel, (spec_rand_var_free - spec_div_var_free)[sel])
                ),
                "neg_lin_total": float(-np.dot(w_sel, spec_lin_total[sel])),
                "neg_quad_total": float(-np.dot(w_sel, spec_quad_total[sel])),
            }
        )

    # 7. Independent spatial autocorrelation cross-check for E_div and E_matched (if enabled)
    spatial_check = {}
    if do_spatial_crosscheck:
        t2 = time.perf_counter()
        d_arr = np.arange(1, min(X, ell))
        K_d = np.sin(np.pi * w * d_arr / N) / (N * np.sin(np.pi * d_arr / N))
        # E_div variance part via spatial autocorr
        noise_spatial = 0.0
        pp_sum = np.empty(K_blocks, dtype=np.float64)
        bb_sum = np.empty(K_blocks, dtype=np.float64)
        pb_sum = np.empty(K_blocks, dtype=np.float64)
        for s in range(K_blocks):
            l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
            loc_s = pos[l_idx:r_idx].astype(np.int64) - int(pos[l_idx])
            span = int(loc_s[-1]) + 1
            fr_s = free_div[l_idx:r_idx]
            pr_s = is_prime[l_idx:r_idx]
            # Free mask autocorr for E_div
            if n_free[s] >= 2 and k_cnt[s] > 0 and k_cnt[s] < n_free[s]:
                loc_f = loc_s[fr_s] - loc_s[fr_s][0]
                mk = np.zeros(int(loc_f[-1]) + 1, dtype=np.float64)
                mk[loc_f] = 1.0
                ac = np.rint(linear_autocorr(mk))
                norm = n_free[s] * (w / N) + 2.0 * np.sum(ac[1:] * K_d[: len(ac) - 1])
                noise_spatial += v_blk[s] * (n_free[s] * (w / N) - norm / n_free[s])
            # PP, BB, SS autocorr for matched()
            parts = []
            for tag in (1, 0, None):
                mk = np.zeros(span, dtype=np.float64)
                if tag is None:
                    mk[loc_s] = 1.0
                elif tag == 1:
                    mk[loc_s[pr_s]] = 1.0
                else:
                    mk[loc_s[~pr_s]] = 1.0
                ac = np.rint(linear_autocorr(mk))
                parts.append(2.0 * float(np.sum(ac[1:] * K_d[: len(ac) - 1])))
            pp_sum[s], bb_sum[s], ss_s = parts
            pb_sum[s] = ss_s - pp_sum[s] - bb_sum[s]

        qP = k_cnt / n_free
        qB = qP * (b_cnt - fixed_cnt) / b_cnt
        m2 = k_cnt * (k_cnt - 1.0) / (n_free * (n_free - 1.0))
        covPP = m2 - qP * qP
        covPB = m2 * (b_cnt - fixed_cnt) / b_cnt - qP * qB
        covBB = m2 * (b_cnt - fixed_cnt) * (b_cnt - fixed_cnt - 1.0) / (b_cnt * (b_cnt - 1.0)) - qB * qB
        var_spatial_matched = float(
            np.sum(
                (w / N) * (k_cnt * qP * (1.0 - qP) + b_cnt * qB * (1.0 - qB))
                + pp_sum * covPP
                + pb_sum * covPB
                + bb_sum * covBB
            )
        )
        E_div_spatial = E_div_mean_total + noise_spatial
        E_matched_spatial = E_rand_abar_total + var_spatial_matched
        spatial_check = {
            "E_div_spatial": E_div_spatial,
            "E_div_spectral_vs_spatial_abs_diff": abs(E_div - E_div_spatial),
            "E_matched_spatial": E_matched_spatial,
            "E_matched_spectral_vs_spatial_abs_diff": abs(E_matched - E_matched_spatial),
            "elapsed_sec": time.perf_counter() - t2,
        }
        assert spatial_check["E_div_spectral_vs_spatial_abs_diff"] < 1e-8
        assert spatial_check["E_matched_spectral_vs_spatial_abs_diff"] < 1e-8

    # 8. Exact Variance, Covariance, Frobenius norm, and Cantelli bound (segmented, memory-safe)
    t3 = time.perf_counter()
    pos_B = pos[~is_prime]
    f_B_w = segmented_rfft_low(pos_B, np.ones(len(pos_B), dtype=np.float64), N, w)
    pow_B_w = f_B_w.real ** 2 + f_B_w.imag ** 2
    h_idx = np.arange(1, w, dtype=np.float64)
    M_B = float(len(pos_B))
    norm2_B = float((float(w) * M_B * M_B + 2.0 * np.sum((w - h_idx) * pow_B_w[1:])) / (float(N) ** 2))
    del f_B_w, pow_B_w, pos_B

    # K * a_bar evaluated at all pos via segmented irfft
    kh_pos = segmented_irfft_at_pos(S_abar, pos, N)

    d_arr = np.arange(1, min(ell, X))
    kd = np.sin(np.pi * w * d_arr / N) / (N * np.sin(np.pi * d_arr / N))
    kn = np.r_[kd[::-1], w / N, kd]

    var_lin = 0.0
    cov_lin_quad = 0.0
    ell_dot_xidiv_spatial = 0.0
    pars = []
    for s in range(K_blocks):
        l_idx, r_idx = int(cuts[s]), int(cuts[s + 1])
        loc_s = pos[l_idx:r_idx].astype(np.int64) - int(pos[l_idx])
        sel_b = ~is_prime[l_idx:r_idx]
        span = int(loc_s[-1]) + 1
        s_mask = np.zeros(span, dtype=np.float64)
        s_mask[loc_s] = 1.0
        b_mask = np.zeros(span, dtype=np.float64)
        b_mask[loc_s[sel_b]] = 1.0
        kb = signal.fftconvolve(b_mask, kn, mode="same")[loc_s[sel_b]]
        ks = signal.fftconvolve(s_mask, kn, mode="same")[loc_s[sel_b]]
        ku = ks - (fixed_cnt[s] / b_cnt[s]) * kb
        el = -2.0 * q_blk[s] * kh_pos[l_idx:r_idx][sel_b] + (2.0 * v_blk[s] / n_free[s]) * ku
        el -= el.mean()

        bb_s = int(b_cnt[s])
        ff_s = int(fixed_cnt[s])
        t_s, a4_s, tbd_s = block_constants(bb_s, ff_s)
        pars.append((t_s, a4_s, tbd_s))
        var_lin += t_s * float(np.sum(el * el))
        gamma_s = t_s * (bb_s - 2.0 * ff_s) / (bb_s - 2.0)
        cov_lin_quad += gamma_s * (q_blk[s] ** 2 - v_blk[s] / n_free[s]) * (-2.0 / bb_s) * float(
            np.sum(el * kb)
        )
        # Cross-check spatial ell^T xi_div against spectral lin_total!
        r_div_b = (~free_div[l_idx:r_idx][sel_b]).astype(np.float64) - (ff_s / bb_s)
        ell_dot_xidiv_spatial += float(np.dot(el, r_div_b))

    L_frob = max(2.0 * max(x[0] for x in pars) ** 2, max(x[2] for x in pars))
    var_quad_upper = float(L_frob * (float(np.max(q_blk)) ** 4) * norm2_B)
    V_upper = float(var_lin + var_quad_upper + 2.0 * cov_lin_quad)
    diff = float(E_matched - E_div)
    cantelli_upper = float(V_upper / (V_upper + diff * diff)) if diff > 0 else 1.0
    t_stats = time.perf_counter() - t3

    # Verify spatial ell^T xi_div == spectral lin_total!
    lin_crosscheck_err = abs(ell_dot_xidiv_spatial - lin_total)
    assert lin_crosscheck_err < 1e-6, (ell_dot_xidiv_spatial, lin_total, lin_crosscheck_err)

    _, peak_mem_bytes = tracemalloc.get_traced_memory()
    tracemalloc.stop()

    err_matched = E_matched - Q_obs
    err_div = E_div - Q_obs
    error_reduction_pct = 100.0 * (err_matched - err_div) / err_matched if err_matched != 0 else float("nan")

    # Component shares of Delta = E_matched - E_div (positive share contributes to E_div < E_matched)
    delta_mean_total = E_rand_mean_total - E_div_mean_total
    delta_mean_intra = E_rand_mean_intra - E_div_mean_intra
    delta_mean_inter = E_rand_mean_inter - E_div_mean_inter
    delta_var_free = E_rand_var_free - E_div_var_free

    # Also compute ratio of xi_div slow-wave energy to white noise on B
    E_xidiv_total = wsum(spec_xidiv_total)
    E_xidiv_intra = wsum(spec_xidiv_intra)
    E_xidiv_inter = wsum(spec_xidiv_inter)
    E_xirand_white = wsum(spec_xirand_white)

    result = {
        "params": {
            "X": X,
            "interval": f"({X}, {2 * X}]",
            "alpha": 0.4,
            "y": y,
            "z": z,
            "z_mult": z_mult,
            "h_mode": h_mode,
            "H": H,
            "ell": ell,
            "ell_mult": ell_mult,
            "N": N,
            "b_max": b_max,
            "w": w,
            "K_blocks": K_blocks,
        },
        "counts": {
            "survivors_S": int(len(pos)),
            "primes_P": int(k_cnt.sum()),
            "semiprimes_B": int(b_cnt.sum()),
            "fixed_div": int(fixed_cnt.sum()),
            "fixed_pct_of_B": 100.0 * float(fixed_cnt.sum()) / float(b_cnt.sum()),
            "min_block_m": int(m_cnt.min()),
            "min_block_k": int(k_cnt.min()),
            "min_block_b": int(b_cnt.min()),
            "min_block_fixed": int(fixed_cnt.min()),
        },
        "energies": {
            "Q_obs": Q_obs,
            "Q_obs_intra": Q_obs_intra,
            "Q_obs_inter": Q_obs_inter,
            "E_base_no_fix": E_base,
            "E_div": E_div,
            "E_matched": E_matched,
            "err_matched": err_matched,
            "err_div": err_div,
            "delta_matched_minus_div": diff,
            "error_reduction_pct": error_reduction_pct,
            "gap_base_pct": 100.0 * (1.0 - Q_obs / E_base),
            "gap_matched_pct": 100.0 * (1.0 - Q_obs / E_matched),
            "gap_div_pct": 100.0 * (1.0 - Q_obs / E_div),
        },
        "spectral_decomposition": {
            "div": {
                "mean_phase_total": E_div_mean_total,
                "mean_phase_intra": E_div_mean_intra,
                "mean_phase_inter": E_div_mean_inter,
                "var_free_configs": E_div_var_free,
                "total": E_div,
            },
            "matched": {
                "unconditional_mean_abar_total": E_rand_abar_total,
                "unconditional_mean_abar_intra": E_rand_abar_intra,
                "unconditional_mean_abar_inter": E_rand_abar_inter,
                "cond_mean_sampling_noise": E_rand_mean_noise,
                "mean_phase_total": E_rand_mean_total,
                "mean_phase_intra": E_rand_mean_intra,
                "mean_phase_inter": E_rand_mean_inter,
                "var_free_configs": E_rand_var_free,
                "unconditional_var_total": E_rand_mean_noise + E_rand_var_free,
                "total": E_matched,
            },
            "delta_matched_minus_div_breakdown": {
                "total_delta": diff,
                "from_mean_phase_total": delta_mean_total,
                "from_mean_phase_intra": delta_mean_intra,
                "from_mean_phase_inter": delta_mean_inter,
                "from_var_free_configs": delta_var_free,
                "pct_mean_phase_total": 100.0 * delta_mean_total / diff if diff != 0 else 0.0,
                "pct_mean_phase_intra": 100.0 * delta_mean_intra / diff if diff != 0 else 0.0,
                "pct_mean_phase_inter": 100.0 * delta_mean_inter / diff if diff != 0 else 0.0,
                "pct_var_free_configs": 100.0 * delta_var_free / diff if diff != 0 else 0.0,
            },
            "linear_quadratic_expansion_of_div_minus_matched": {
                "total_div_minus_matched": -diff,
                "linear_total": lin_total,
                "linear_M_total": lin_M_total,
                "linear_M_intra": lin_M_intra,
                "linear_M_inter": lin_M_inter,
                "linear_V": lin_V,
                "quad_total": quad_total,
                "quad_M_total": quad_M_total,
                "quad_M_intra": quad_M_intra,
                "quad_M_inter": quad_M_inter,
                "quad_V": quad_V,
                "share_of_reduction_from_linear_pct": 100.0 * (-lin_total) / diff if diff != 0 else 0.0,
                "share_of_reduction_from_quad_pct": 100.0 * (-quad_total) / diff if diff != 0 else 0.0,
                "share_of_reduction_from_quad_M_intra_pct": 100.0 * (-quad_M_intra) / diff if diff != 0 else 0.0,
                "share_of_reduction_from_quad_M_inter_pct": 100.0 * (-quad_M_inter) / diff if diff != 0 else 0.0,
                "share_of_reduction_from_lin_M_intra_pct": 100.0 * (-lin_M_intra) / diff if diff != 0 else 0.0,
                "share_of_reduction_from_lin_M_inter_pct": 100.0 * (-lin_M_inter) / diff if diff != 0 else 0.0,
            },
            "xi_div_diagnostics": {
                "E_xidiv_total": E_xidiv_total,
                "E_xidiv_intra": E_xidiv_intra,
                "E_xidiv_inter": E_xidiv_inter,
                "E_xirand_white": E_xirand_white,
                "ratio_xidiv_total_to_white": E_xidiv_total / E_xirand_white,
                "ratio_xidiv_intra_to_white": E_xidiv_intra / E_xirand_white,
                "E_Rdiv_centered_total": wsum(spec_Rdiv_centered_total),
            },
            "subbands": subbands,
        },
        "cantelli_audit": {
            "norm2_B": norm2_B,
            "L_frob": L_frob,
            "max_q": float(np.max(q_blk)),
            "var_linear": var_lin,
            "var_quad_upper": var_quad_upper,
            "cov_lin_quad": cov_lin_quad,
            "var_upper_V": V_upper,
            "cantelli_upper": cantelli_upper,
            "cantelli_upper_pct": 100.0 * cantelli_upper,
            "z_score_linear_only": lin_total / math.sqrt(var_lin) if var_lin > 0 else float("nan"),
            "z_score_total_vs_V_upper": (-diff) / math.sqrt(V_upper) if V_upper > 0 else float("nan"),
        },
        "verification": {
            "adiv_identity_max_err": adiv_ident_err,
            "cooley_tukey_Yobs_max_err": ct_yobs_err,
            "cooley_tukey_adiv_max_err": ct_adiv_err,
            "spectral_decomp_max_err": decomp_max_err,
            "spatial_vs_spectral_lin_err": lin_crosscheck_err,
            "spatial_crosscheck": spatial_check,
        },
        "runtime": {
            "sieve_sec": t_sieve,
            "dft_sec": t_dft,
            "stats_sec": t_stats,
            "total_sec": time.perf_counter() - t0,
            "peak_python_tracemalloc_mb": peak_mem_bytes / (1024.0 * 1024.0),
        },
    }

    if save_spectra_path is not None:
        np.savez_compressed(
            save_spectra_path,
            j=j_arr,
            u=u_arr,
            mw=mw,
            obs_total=spec_obs_total,
            obs_intra=spec_obs_intra,
            obs_inter=spec_obs_inter,
            base_var=spec_base_var,
            div_mean_total=spec_div_mean_total,
            div_mean_intra=spec_div_mean_intra,
            div_mean_inter=spec_div_mean_inter,
            div_var_free=spec_div_var_free,
            div_total=spec_div_total,
            rand_abar_total=spec_rand_abar_total,
            rand_abar_intra=spec_rand_abar_intra,
            rand_abar_inter=spec_rand_abar_inter,
            rand_mean_noise=spec_rand_mean_noise,
            rand_mean_total=spec_rand_mean_total,
            rand_var_free=spec_rand_var_free,
            rand_total=spec_rand_total,
            lin_M_total=spec_lin_M_total,
            lin_M_intra=spec_lin_M_intra,
            lin_M_inter=spec_lin_M_inter,
            lin_V=spec_lin_V,
            quad_M_total=spec_quad_M_total,
            quad_M_intra=spec_quad_M_intra,
            quad_M_inter=spec_quad_M_inter,
            quad_V=spec_quad_V,
            xidiv_total=spec_xidiv_total,
            xirand_white=spec_xirand_white,
        )

    gc.collect()
    return result


def parse_scale(s: str) -> int:
    s_clean = s.strip().upper()
    if s_clean.endswith("M"):
        return int(float(s_clean[:-1]) * 1_000_000)
    if s_clean.endswith("K"):
        return int(float(s_clean[:-1]) * 1_000)
    return int(s_clean)


def main() -> None:
    parser = argparse.ArgumentParser(description="QST-0009 Slow-Wave Spectral Audit")
    parser.add_argument("--scales", nargs="+", required=True, help="e.g. 10M 20M 40M 80M or 160M")
    parser.add_argument("--z-mult", type=float, default=2.0)
    parser.add_argument("--ell-mult", type=int, default=64)
    parser.add_argument("--h-mode", choices=["y_log_X", "Xalpha_log_X"], default="y_log_X")
    parser.add_argument("--out", type=Path, required=True)
    parser.add_argument("--spectra-dir", type=Path, default=None)
    parser.add_argument("--no-spatial-check", action="store_true")
    args = parser.parse_args()

    out_data = {
        "meta": {
            "python": platform.python_version(),
            "numpy": np.__version__,
            "scipy": signal.__name__ and __import__("scipy").__version__,
            "platform": platform.platform(),
            "z_mult": args.z_mult,
            "ell_mult": args.ell_mult,
            "h_mode": args.h_mode,
        },
        "runs": [],
    }

    if args.spectra_dir is not None:
        args.spectra_dir.mkdir(parents=True, exist_ok=True)

    for sc in args.scales:
        X = parse_scale(sc)
        sp_path = (
            args.spectra_dir / f"spectra_{sc}_z{args.z_mult:g}_{args.h_mode}.npz"
            if args.spectra_dir is not None
            else None
        )
        print(f"=== Running X = {X:,} (z={args.z_mult}*y, ell={args.ell_mult}*H, h_mode={args.h_mode}) ===", flush=True)
        res = run_scale(
            X,
            z_mult=args.z_mult,
            ell_mult=args.ell_mult,
            h_mode=args.h_mode,
            save_spectra_path=sp_path,
            do_spatial_crosscheck=not args.no_spatial_check,
        )
        out_data["runs"].append(res)
        en = res["energies"]
        sd = res["spectral_decomposition"]
        ca = res["cantelli_audit"]
        bd = sd["delta_matched_minus_div_breakdown"]
        lq = sd["linear_quadratic_expansion_of_div_minus_matched"]
        print(
            f"  Q_obs={en['Q_obs']:.5f} | E_div={en['E_div']:.5f} | E_matched={en['E_matched']:.5f} "
            f"| E_base={en['E_base_no_fix']:.5f} | err_red={en['error_reduction_pct']:.2f}% "
            f"| Cantelli<={ca['cantelli_upper_pct']:.5f}%",
            flush=True,
        )
        print(
            f"  Delta={en['delta_matched_minus_div']:.5f}: "
            f"mean_intra={bd['from_mean_phase_intra']:+.5f} ({bd['pct_mean_phase_intra']:+.2f}%), "
            f"mean_inter={bd['from_mean_phase_inter']:+.5f} ({bd['pct_mean_phase_inter']:+.2f}%), "
            f"var_free={bd['from_var_free_configs']:+.5f} ({bd['pct_var_free_configs']:+.2f}%)",
            flush=True,
        )
        print(
            f"  Lin/Quad of (div-matched): lin={lq['linear_total']:+.5f} ({lq['share_of_reduction_from_linear_pct']:+.2f}% of red), "
            f"quad={lq['quad_total']:+.5f} ({lq['share_of_reduction_from_quad_pct']:+.2f}% of red) "
            f"[quad_intra={lq['quad_M_intra']:+.5f}, quad_inter={lq['quad_M_inter']:+.5f}, "
            f"lin_intra={lq['linear_M_intra']:+.5f}, lin_inter={lq['linear_M_inter']:+.5f}]",
            flush=True,
        )
        print(
            f"  Runtime={res['runtime']['total_sec']:.1f}s | Peak Python mem={res['runtime']['peak_python_tracemalloc_mb']:.1f} MB",
            flush=True,
        )

    args.out.parent.mkdir(parents=True, exist_ok=True)
    args.out.write_text(json.dumps(out_data, indent=2), encoding="utf-8")
    print(f"Saved results to {args.out}", flush=True)


if __name__ == "__main__":
    main()
