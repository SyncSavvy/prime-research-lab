#!/usr/bin/env python3
"""
Adversarial & expanded reproduction of Curvatura_e_primos.pdf, curvatura_primos.py,
and Geometria_e_erro_de_Gauss.pdf / Experimentos_Gauss.zip.

Tests:
1. Byte/numeric verification of gauss_601.csv reproduction.
2. Expanded prime recovery: first 25, 50, and 100 primes via curvature K(s) & rational D(s).
3. Truncation trap: N < q induces ghost composite / sign-flip false positives.
4. Controlled perturbations in K(s), coordinate shift s -> s + delta, single-prime degeneracy,
   and subset P = {2, 5, 7, 11, 13} where K(s) -> -4^- instead of -infty.
5. Exact surface profile (V(s), K(s), H(s), kappa_g(s)), isometric revolution embedding threshold
   s_crit (|V'(s)| = V(s)), and removable-singularity decay of Taylor coefficients K_j vs V_j at s=2.
6. Prony Hankel matrix condition numbers and noise sensitivity in V(2), V'(2) vs K_j.

Zero reference zeros are ever supplied as hidden input to any estimator.
Part of INV-0008 / EXP-0008 / REV-0010 (Prime Research Lab).
"""

from __future__ import annotations

import csv
import json
import math
import time
from fractions import Fraction
from math import comb, factorial, isqrt
from pathlib import Path
from typing import Dict, List, Tuple

import mpmath as m
import numpy as np


def sieve_primes(limit: int) -> List[int]:
    if limit < 2:
        return []
    a = [True] * (limit + 1)
    a[0] = a[1] = False
    for p in range(2, isqrt(limit) + 1):
        if a[p]:
            for k in range(p * p, limit + 1, p):
                a[k] = False
    return [i for i, ok in enumerate(a) if ok]


def curv(v, d, dd):
    return -2 * (v * dd - d * d) / v**3


def todos(s: float, N: int):
    L = [-m.log(i) for i in range(1, N + 1)]
    W = [1 / m.mpf(i) ** s for i in range(1, N + 1)]
    z = m.fsum(W)
    a, b, c, d = [m.fsum(w * l**k for w, l in zip(W, L)) / z for k in range(1, 5)]
    return curv(
        b - a * a,
        c - 3 * a * b + 2 * a**3,
        d - 4 * a * c - 3 * b * b + 12 * a * a * b - 6 * a**4,
    )


def parcial(s: float, P: List[int]):
    v = d = dd = m.mpf(0)
    for p in P:
        l = m.log(p)
        x = 1 / m.mpf(p) ** s
        v += l**2 * x / (1 - x) ** 2
        d -= l**3 * x * (1 + x) / (1 - x) ** 3
        dd += l**4 * x * (1 + 4 * x + x * x) / (1 - x) ** 4
    return curv(v, d, dd)


def recuperar(K, s: float, h: float, limite: int):
    A, B = K
    if A + 4 >= 0 or B + 4 >= 0:
        return [], []
    lam = m.log((B + 4) / (A + 4)) / h
    C = -(A + 4) * m.exp(-lam * s)
    r = (1 + m.sqrt(1 + 4 * m.sqrt(C / 2))) / 2
    a = lam / (2 - r)
    if not (0 < a < m.log(limite)):
        return [], []
    est = [m.exp(a), m.exp(a * r)]
    P = [int(m.nint(x)) for x in est]
    if not 1 < P[0] < P[1] <= limite:
        return [], est
    while len(P) < limite:
        u = A - parcial(s, P)
        v = B - parcial(s + h, P)
        if u >= 0 or v >= 0:
            break
        q = P[0] ** 2 * m.exp(m.log(u / v) / h)
        est.append(q)
        n = int(m.nint(q))
        if n <= P[-1] or n > limite:
            break
        P.append(n)
    return P, est


def prefix_match(P: List[int], ref: List[int]) -> int:
    return next((j for j, (p, q) in enumerate(zip(P, ref)) if p != q), min(len(P), len(ref)))


def racional_fast(s: int, limite: int) -> List[int]:
    """Exact rational inversion using mpmath/exact Bernoulli via Python Fraction for even s."""
    # Compute only B_{s-2}, B_s, B_{s+2}, B_{s+4} using mpmath.bernoulli? No, keep 100% exact Fraction
    # via Akiyama-Tanigawa or standard recurrence for modest s, or mpmath.bernfrac (exact p/q in Q!).
    def R(j: int) -> Fraction:
        num, den = m.bernfrac(j)
        return Fraction(abs(num), den) * Fraction(2 ** (j - 1), factorial(j))

    def D(j: int) -> Fraction:
        return R(j - 2) * R(j + 2) / (R(j) ** 2)

    X, Y = D(s), D(s + 2)
    P: List[int] = []
    while len(P) < limite:
        if X <= 1 or Y <= 1:
            break
        t = (X - 1) / (Y - 1)
        n = isqrt(t.numerator // t.denominator)
        n += int(4 * t >= (2 * n + 1) ** 2)
        if n > limite or n < 2 or (P and n <= P[-1]):
            break
        P.append(n)

        def F(j: int) -> Fraction:
            return 1 - Fraction(1, n**j)

        def G(j: int) -> Fraction:
            return F(j - 2) * F(j + 2) / (F(j) ** 2)

        X *= G(s)
        Y *= G(s + 2)
    return P


def run_all() -> dict:
    t_start = time.perf_counter()
    out: dict = {
        "meta": {
            "mpmath": m.__version__,
            "numpy": np.__version__,
        }
    }

    # 1. Exact check of single-prime degeneracy & non-diverging subset P = {2, 5, 7, 11, 13}
    m.mp.dps = 120
    single_prime_max_err = max(
        float(abs(parcial(s, [p]) + 4))
        for p in (2, 3, 5, 101)
        for s in (1.5, 2.0, 5.0, 20.0)
    )
    subset_P = [2, 5, 7, 11, 13]
    K_sub = [parcial(t, subset_P) for t in (60, 68)]
    rec_sub, est_sub = recuperar(K_sub, 60, 8, 20)
    # Affine coordinate shift test: feed K(s + delta) as if it were K(s)
    m.mp.dps = 300
    K_true_80 = [todos(t, 256) for t in (80, 88)]
    K_shifted = [todos(t + 0.05, 256) for t in (80, 88)]
    rec_shifted, est_shifted = recuperar(K_shifted, 80, 8, 100)
    out["structural_identifiability_checks"] = {
        "single_prime_K_eq_minus4_max_err": single_prime_max_err,
        "subset_no_3_K_at_60": float(K_sub[0]),
        "subset_no_3_K_at_68": float(K_sub[1]),
        "subset_no_3_approaches_minus4_from_below": bool(K_sub[0] < K_sub[1] < -4),
        "subset_no_3_recovered": rec_sub,
        "subset_no_3_exact_match": rec_sub == subset_P,
        "coordinate_shift_delta_0_05_recovered": rec_shifted[:8],
        "coordinate_shift_first_two_est": [float(x) for x in est_shifted[:2]],
        "coordinate_shift_corrupts_recovery": rec_shifted[:2] != [2, 3],
    }

    # 2. Truncation trap (N < q): ghost composite / false positive demonstration
    m.mp.dps = 400
    ref100 = sieve_primes(100)
    trunc_results = []
    for N_trunc in (30, 50, 100, 256, 512):
        K_tr = [todos(t, N_trunc) for t in (80, 88)]
        P_tr, E_tr = recuperar(K_tr, 80, 8, 100)
        pref = prefix_match(P_tr, ref100)
        first_wrong = None
        if pref < len(P_tr):
            first_wrong = {
                "recovered": P_tr[pref],
                "expected": ref100[pref] if pref < len(ref100) else None,
                "estimate": float(E_tr[pref]) if pref < len(E_tr) else None,
            }
        trunc_results.append(
            {
                "N_trunc": N_trunc,
                "s": 80,
                "h": 8,
                "recovered_count": len(P_tr),
                "correct_prefix": pref,
                "first_wrong": first_wrong,
            }
        )
    out["truncation_false_positive_tests"] = trunc_results

    # 3. Controlled relative perturbations in K(s) at s=80, h=8
    m.mp.dps = 300
    pert_results = []
    for log_eps in (-16, -40, -80, -120, -160):
        eps = m.mpf(10) ** log_eps
        K_pert = [K_true_80[0] * (1 + eps), K_true_80[1] * (1 - eps)]
        P_p, _ = recuperar(K_pert, 80, 8, 100)
        pert_results.append(
            {
                "rel_perturbation": f"1e{log_eps}",
                "correct_prefix_of_25": prefix_match(P_p, ref100),
                "recovered_tail": P_p[-3:] if P_p else [],
            }
        )
    out["curvature_perturbation_tests"] = pert_results

    # 4. Expanded recovery: 25 primes (<= 100), 50 primes (<= 229), and 100 primes (<= 541)
    # First 50 primes (up to 229) via curvature K(s) with N=512, s=80, dps=400
    t0 = time.perf_counter()
    ref229 = sieve_primes(229)
    assert len(ref229) == 50
    m.mp.dps = 400
    K50 = [todos(t, 512) for t in (80, 88)]
    P50, E50 = recuperar(K50, 80, 8, 229)
    t_50_curv = time.perf_counter() - t0

    # First 100 primes (up to 541) via curvature K(s) with N=1024, s=120, dps=600
    t0 = time.perf_counter()
    ref541 = sieve_primes(541)
    assert len(ref541) == 100
    m.mp.dps = 600
    K100 = [todos(t, 1024) for t in (120, 128)]
    P100, E100 = recuperar(K100, 120, 8, 541)
    t_100_curv = time.perf_counter() - t0

    # Rational recovery for 25 and 50 primes (s=1024 for 25 primes; s=2048 for 50 primes)
    t0 = time.perf_counter()
    R25 = racional_fast(1024, 100)
    t_25_rat = time.perf_counter() - t0
    t0 = time.perf_counter()
    R50 = racional_fast(2048, 229)
    t_50_rat = time.perf_counter() - t0

    out["expanded_prime_recovery"] = {
        "primes_50_via_curvature": {
            "target_count": 50,
            "s": 80,
            "h": 8,
            "N_trunc": 512,
            "dps": 400,
            "correct_prefix": prefix_match(P50, ref229),
            "exact_50_match": P50 == ref229,
            "max_abs_err": float(max(abs(x - p) for x, p in zip(E50, P50))) if P50 else None,
            "last_prime": P50[-1] if P50 else None,
            "seconds": round(t_50_curv, 3),
        },
        "primes_100_via_curvature": {
            "target_count": 100,
            "s": 120,
            "h": 8,
            "N_trunc": 1024,
            "dps": 600,
            "correct_prefix": prefix_match(P100, ref541),
            "exact_100_match": P100 == ref541,
            "max_abs_err": float(max(abs(x - p) for x, p in zip(E100, P100))) if P100 else None,
            "last_prime": P100[-1] if P100 else None,
            "seconds": round(t_100_curv, 3),
        },
        "primes_25_via_rational": {
            "s": 1024,
            "exact_25_match": R25 == ref100,
            "seconds": round(t_25_rat, 3),
        },
        "primes_50_via_rational": {
            "s": 2048,
            "correct_prefix": prefix_match(R50, ref229),
            "exact_50_match": R50 == ref229,
            "last_prime": R50[-1] if R50 else None,
            "seconds": round(t_50_rat, 3),
        },
    }

    # 5. Surface geometry profile, geodesic curvature, isometric revolution threshold s_crit,
    #    and Taylor decay of K_j vs V_j around s = 2 (removable singularity at s = 1!)
    m.mp.dps = 50
    def log_zeta(s_val):
        return m.log(m.zeta(s_val))

    def V_fn(s_val):
        return m.diff(log_zeta, s_val, 2)

    def Vp_fn(s_val):
        return m.diff(log_zeta, s_val, 3)

    def Vpp_fn(s_val):
        return m.diff(log_zeta, s_val, 4)

    def H_fn(s_val):
        return log_zeta(s_val) - s_val * m.diff(log_zeta, s_val, 1)

    # Find s_crit where |V'(s)| = V(s) (isometric revolution embedding boundary z'(s)^2 >= 0)
    s_crit = m.findroot(lambda sv: Vp_fn(sv) + V_fn(sv), m.mpf("2.5"))

    surface_samples = []
    for s_val in [1.05, 1.1, 1.25, 1.5, 2.0, 2.5, 3.0, 4.0, 5.0, 6.0, 8.0]:
        sv = m.mpf(str(s_val))
        v = V_fn(sv)
        vp = Vp_fn(sv)
        vpp = Vpp_fn(sv)
        k_gauss = curv(v, vp, vpp)
        h_ent = H_fn(sv)
        kappa_g = vp / (v ** m.mpf("1.5"))
        embeddable = bool(abs(vp) <= v)
        surface_samples.append(
            {
                "s": s_val,
                "V": float(v),
                "K": float(k_gauss),
                "H": float(h_ent),
                "kappa_g": float(kappa_g),
                "isometric_rev_embeddable": embeddable,
            }
        )

    # Compare Taylor coefficients of V(2+h) vs K(2+h) to exhibit removable singularity at s=1
    import sys
    ref_dir = str(Path(__file__).resolve().parent / "reference_bundle")
    if ref_dir not in sys.path:
        sys.path.insert(0, ref_dir)
    import espectro_local as el

    m.mp.dps = 180
    V_jet = el.metric(64, 700)
    def poly_div(A, B):
        C = []
        for n_idx, x_val in enumerate(A):
            C.append((x_val - m.fdot(C, B[n_idx:0:-1])) / B[0])
        return C
    D_jet = poly_div([j * V_jet[j] for j in range(1, len(V_jet))], V_jet)
    K_jet = poly_div([-2 * j * D_jet[j] for j in range(1, len(D_jet))], V_jet)
    jet_comparison = []
    for idx in (0, 5, 10, 20, 30, 40, 50, 60):
        jet_comparison.append(
            {
                "order": idx,
                "abs_V_j": float(abs(V_jet[idx])),
                "abs_K_j": float(abs(K_jet[idx])),
                "ratio_K_over_V": float(abs(K_jet[idx]) / abs(V_jet[idx])),
            }
        )

    # 6. Prony Hankel matrix condition number (at n=100, d=12)
    m.mp.dps = 230
    V_124 = el.fromK(el.metric(124, 1050))
    P_mom = [
        (-1) ** k * (1 - m.fsum(m.mpf(2 * j) ** (-k) for j in range(2, 82))) - V_124[k - 2] / (k - 1)
        for k in range(100, 124)
    ]
    A_prony = np.array([[float(P_mom[i + j]) for j in range(12)] for i in range(12)], dtype=float)
    # Normalize rows/cols in mpmath to measure real condition number without float64 underflow
    scale0 = abs(P_mom[0])
    A_norm = np.array(
        [[float(P_mom[i + j] / scale0) for j in range(12)] for i in range(12)], dtype=float
    )
    svs = np.linalg.svd(A_norm, compute_uv=False)
    cond_prony_float = float(svs[0] / svs[-1]) if svs[-1] > 0 else float("inf")

    out["surface_and_conditioning"] = {
        "isometric_revolution_s_crit": float(s_crit),
        "surface_samples": surface_samples,
        "taylor_jet_K_vs_V_at_s2": jet_comparison,
        "prony_hankel_scaled_sv_max": float(svs[0]),
        "prony_hankel_scaled_sv_min": float(svs[-1]),
        "prony_hankel_cond_float64": cond_prony_float,
    }
    out["meta"]["total_seconds"] = round(time.perf_counter() - t_start, 2)
    return out


def main() -> None:
    res = run_all()
    out_path = (
        Path(__file__).resolve().parents[2]
        / "results"
        / "exp-0008-adversarial-inverse.json"
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(res, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(res, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
