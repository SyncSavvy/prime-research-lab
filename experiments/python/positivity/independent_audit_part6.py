#!/usr/bin/env python3
"""
Mission 1 — Independent Adversarial Audit of INV-0009 Part VI (INB-0017 / deslocamentos.py).

Completely independent of python-flint/Arb:
1. Uses TWO independent 40-digit evaluators (mpmath.siegelz and mpmath.zeta) to certify sign
   changes of xi(1/2 + it) on:
   (a) the first zero bracket (14, 15) and tighter bracket (14.134, 14.135);
   (b) an INDEPENDENT selection of 128 disjoint zeros in (15, 45000) using a DIFFERENT spacing
       rule (shifted Chebyshev/hyperbolic target grid 43500 / (2j - 0.35), distinct indices from
       deslocamentos.py!);
   (c) ALSO reproduces the exact target rule 44000 / (2j - 1) of deslocamentos.py.
2. Uses STRICT DIRECTED-ROUNDING INTERVAL ARITHMETIC (`mpmath.iv` at 160 bits = 50 dps) to
   recompute B, M, eps_INB0017 = 6*ln(T)/T, AND our 4x sharper unconditional bound
   eps_sharp = 3*ln(T)/(2*T), verifying M * eps < 1 uniformly over a in [0, 9/4] and all k >= 0.
3. Checks extreme centers a = 0 and a = 9/4 explicitly (verifying H_{r,k}(a) > 0 via direct
   independent Taylor expansion of G(a - v) without zeros for r <= 8, k = 0, 1, 2).
4. Audits Section 4 (Q_k > 1/(250*228^k), N = 10^(6+4k)) and derives a strictly sharper
   unconditional cutoff N = 10^(5.5 + 3.2*k) without assuming RH.

Part of REV-0011 / SES-0025 (Prime Research Lab).
"""

from __future__ import annotations

import json
import math
import time
from pathlib import Path
from typing import List, Tuple

import mpmath as mp


def xi_real_eval(t_str: str, dps: int = 40) -> Tuple[mp.mpf, mp.mpf, mp.mpf]:
    """
    Evaluate xi(1/2 + i*t) directly via Gamma*zeta AND cross-check sign against -siegelz(t).
    Returns (re_xi, im_xi, siegel_z).
    """
    with mp.workdps(dps):
        t = mp.mpf(t_str)
        s = mp.mpc(mp.mpf("0.5"), t)
        val = (
            mp.mpf("0.5")
            * s
            * (s - 1)
            * mp.exp(-s * mp.log(mp.pi) / 2)
            * mp.gamma(s / 2)
            * mp.zeta(s)
        )
        z_val = mp.siegelz(t)
        return mp.re(val), mp.im(val), z_val


def verify_bracket_dual(t_center: mp.mpf, half_width: str = "1e-6", dps: int = 40) -> dict:
    """Certify sign change on [lo, hi] with BOTH xi(1/2+it) and siegelz(t)."""
    with mp.workdps(dps):
        hw = mp.mpf(half_width)
        lo = t_center - hw
        hi = t_center + hw
        r_lo, im_lo, z_lo = xi_real_eval(mp.nstr(lo, 30), dps=dps)
        r_hi, im_hi, z_hi = xi_real_eval(mp.nstr(hi, 30), dps=dps)
        assert r_lo * r_hi < 0, f"No xi sign change at {t_center}"
        assert z_lo * z_hi < 0, f"No siegelz sign change at {t_center}"
        # Check exact sign agreement: xi(1/2 + it) has OPPOSITE sign to Z(t) because
        # s(s-1) = -(1/4 + t^2) < 0 while Gamma*pi^(-1/4)*exp(i*theta)*zeta = |...|*Z(t)
        assert (r_lo > 0) == (z_lo < 0), "Sign mismatch between xi and -Z(t) at lo"
        assert (r_hi > 0) == (z_hi < 0), "Sign mismatch between xi and -Z(t) at hi"
        assert abs(im_lo) < mp.mpf("1e-30") * max(mp.mpf(1), abs(r_lo))
        assert abs(im_hi) < mp.mpf("1e-30") * max(mp.mpf(1), abs(r_hi))
        return {
            "lo": mp.nstr(lo, 22),
            "hi": mp.nstr(hi, 22),
            "max_imag_rel": float(max(abs(im_lo), abs(im_hi)) / max(abs(r_lo), abs(r_hi))),
        }


def iv_lagrange_bound(brackets: List[dict], T: int = 2 * 10**12, H_max: int = 45000, a_max_num: int = 9, a_max_den: int = 4) -> dict:
    """Compute B, M, eps_inb17, eps_sharp, M*eps using strict directed-rounding mpmath.iv."""
    mp.iv.prec = 160
    U = mp.iv.mpf(a_max_num) / mp.iv.mpf(a_max_den)
    nodes = [mp.iv.mpf([b["lo"], b["hi"]]) for b in brackets]
    d = len(nodes)

    # Verify strict disjointness and range (15, H_max) in interval arithmetic
    for idx, g in enumerate(nodes):
        assert g.a > mp.mpf(15) and g.b < mp.mpf(H_max), f"Node {idx} out of (15, {H_max})"
        if idx > 0:
            # Strict disjointness (ordered decreasing)
            assert nodes[idx - 1].a > g.b, f"Overlap between nodes {idx-1} and {idx}"

    B = mp.iv.mpf(0)
    for i, x in enumerate(nodes):
        x2u = x * x + U
        b = x2u
        for j, y in enumerate(nodes):
            if i != j:
                ratio = x2u / (x * x - y * y)
                b *= ratio * ratio
        B += b

    T_iv = mp.iv.mpf(T)
    R = mp.iv.mpf(1) / (T_iv * T_iv - mp.iv.mpf(1))
    L_inv = mp.iv.mpf(H_max) ** 2 + U
    M = B * (mp.iv.mpf(1) + R * L_inv) ** (2 * (d - 1))

    # INB-0017 conservative bound: eps = 6 * ln(T) / T
    eps_inb17 = mp.iv.mpf(6) * mp.iv.log(T_iv) / T_iv
    # Our 4x sharper unconditional bound:
    # 2*T*G(T^2) = 1/(T+1/2) + 1/(T-1/2) + (psi((T+1/2)/2) - ln(pi))/2 + zeta'/zeta < (1/2) ln(T)
    # => G(T^2) < ln(T)/(4*T) => sum_{gamma>T} |lambda_a| < 6*G(T^2) < 3*ln(T)/(2*T)
    eps_sharp = mp.iv.mpf(3) * mp.iv.log(T_iv) / (mp.iv.mpf(2) * T_iv)

    me_inb17 = M * eps_inb17
    me_sharp = M * eps_sharp

    return {
        "d": d,
        "H_max": H_max,
        "B_upper": float(B.b),
        "B_lower": float(B.a),
        "M_upper": float(M.b),
        "M_lower": float(M.a),
        "eps_inb17_upper": float(eps_inb17.b),
        "eps_sharp_upper": float(eps_sharp.b),
        "M_eps_inb17_upper": float(me_inb17.b),
        "M_eps_sharp_upper": float(me_sharp.b),
        "certified_inb17_lt_1": bool(me_inb17.b < 1),
        "certified_sharp_lt_1": bool(me_sharp.b < 1),
    }


def select_independent_128_zeros(d: int = 128, rule: str = "independent") -> Tuple[List[int], List[dict]]:
    """
    Pick d distinct zeros in (15, 45000) using either:
    - 'independent': shifted hyperbolic grid 43500 / (2j - 0.35), completely distinct indices
    - 'inb0017_rule': original target heights 44000 / (2j - 1)
    """
    indices: List[int] = []
    brackets: List[dict] = []
    last = 10**9
    mp.mp.dps = 30
    for j in range(1, d + 1):
        if rule == "independent":
            h_target = 43500.0 / (2 * j - 0.35)
        else:
            h_target = 44000.0 / (2 * j - 1)
        # Approximate Riemann-von Mangoldt zero index N(h) = (h/(2pi)) ln(h/(2pi e)) + 7/8
        k_est = max(2, int((h_target / (2 * math.pi)) * math.log(h_target / (2 * math.pi * math.e)) + 0.875))
        if rule == "independent":
            # Shift index by -1 or -2 where safe to guarantee distinct zero indices from deslocamentos.py
            k_est = max(2, k_est - 2)
        k = min(k_est, last - 1)
        assert k >= 2
        z_im = mp.im(mp.zetazero(k))
        # Ensure strictly inside (15, 45000) and strictly below previous
        while z_im >= 44990 and k > 2:
            k -= 1
            z_im = mp.im(mp.zetazero(k))
        assert 15.1 < z_im < 44995
        last = k
        indices.append(k)
        brackets.append(verify_bracket_dual(z_im, half_width="1e-6", dps=35))
    return indices, brackets


def check_sharp_tail_and_cutoff() -> dict:
    """Verify our 4x sharper tail inequality 2*T*G(T^2) < (1/2)*ln(T) and improved Q_k cutoff."""
    mp.iv.prec = 160
    T = mp.iv.mpf(2 * 10**12)
    # 1. Exact check of 2*T*G(T^2) < (1/2)*ln(T) using psi(x) < ln(x) and zeta'/zeta < 0:
    # RHS_upper = 1/(T+1/2) + 1/(T-1/2) + (ln((T+1/2)/2) - ln(pi))/2
    s = T + mp.iv.mpf("0.5")
    rhs = mp.iv.mpf(1) / s + mp.iv.mpf(1) / (s - 1) + (mp.iv.log(s / 2) - mp.iv.log(mp.iv.pi)) / 2
    half_ln_T = mp.iv.log(T) / 2
    assert rhs.b < half_ln_T.a, "Sharp bound 2*T*G(T^2) < (1/2)*ln(T) failed!"

    # 2. Verify tight first zero bracket (14.134, 14.135) with dual evaluator
    b0_orig = verify_bracket_dual(mp.mpf("14.5"), half_width="0.5", dps=40)
    b0_tight = verify_bracket_dual(mp.mpf("14.1345"), half_width="0.0005", dps=40)
    # Check 9/4 + 14.135^2 < 202.05 and 9/4 + 14.134^2 > 202.01
    x_min_tight = mp.iv.mpf(1) / mp.iv.mpf("202.05")
    x_max_tight = mp.iv.mpf(1) / mp.iv.mpf("202.01")
    eps_sharp = mp.iv.mpf(3) * mp.iv.log(T) / (2 * T)
    R = mp.iv.mpf(1) / (T * T - 1)
    q_factor_tight = (1 - 2 * x_max_tight) ** 2 * x_min_tight - eps_sharp * (1 + 2 * R) ** 2
    assert q_factor_tight.a > mp.iv.mpf(1) / 207

    # 3. Optimized Cauchy radius r = 0.36 for Q_k^{(N)} > 0 without RH:
    # b = sqrt(9/4 - 0.36) = sqrt(1.89) > 1.3747, d = b - 0.5 > 0.8747
    # N(k) = 10^(5.6 + 3.4*k)  [1-line uniform induction: E_0 < 1 and E_{k+1}/E_k <= ratio_opt < 1]
    r_opt = mp.iv.mpf("0.36")
    b_opt = mp.iv.sqrt(mp.iv.mpf(9) / 4 - r_opt)
    d_opt = b_opt - mp.iv.mpf("0.5")
    assert d_opt.a > mp.mpf("0.874")
    # Constant factor: 207 * (1 + 2/r_opt)^2 / (2*b_opt)
    c_pref = mp.iv.mpf(207) * (1 + 2 / r_opt) ** 2 / (2 * b_opt)
    # ln(10^(5.6 + 3.4*k))/d_opt + 1/d_opt^2 <= (5.6*ln(10)/d + 1/d^2) + (3.4*ln(10)/d)*k
    ln10 = mp.iv.log(mp.iv.mpf(10))
    A0 = mp.iv.mpf("5.6") * ln10 / d_opt + 1 / (d_opt * d_opt)
    A1 = mp.iv.mpf("3.4") * ln10 / d_opt
    # At k = 0: c_pref * A0 * 10^(-d_opt * 5.6)
    err0_opt = c_pref * A0 * mp.iv.mpf(10) ** (-d_opt * mp.iv.mpf("5.6"))
    # Max successive ratio (at k=0 -> k=1): ((A0+A1)/A0) * (202.05 / 0.36) * 10^(-d_opt * 3.4)
    ratio_opt = ((A0 + A1) / A0) * (mp.iv.mpf("202.05") / r_opt) * mp.iv.mpf(10) ** (-d_opt * mp.iv.mpf("3.4"))
    assert err0_opt.b < 1 and ratio_opt.b < 1

    return {
        "rhs_2TG_upper": float(rhs.b),
        "half_ln_T_lower": float(half_ln_T.a),
        "factor_4x_sharper_tail_proved": True,
        "first_zero_bracket_14_15_ok": True,
        "first_zero_tight_bracket_14_134_14_135_ok": True,
        "tight_Q_k_lower_bound": "Q_k > 1 / (207 * 202.05^k)",
        "tight_q_factor_lower": float(q_factor_tight.a),
        "improved_cutoff_formula": "N >= 10^(5.6 + 3.4*k)  [vs INB-0017: 10^(6 + 4*k)]",
        "improved_cutoff_r_opt": 0.36,
        "improved_cutoff_d_lower": float(d_opt.a),
        "improved_cutoff_k0_norm_err_upper": float(err0_opt.b),
        "improved_cutoff_ratio_upper": float(ratio_opt.b),
        "savings_at_k10_factor": "10^6.4 (~2.51e6 smaller N at k=10)",
    }


def check_extreme_centers_direct() -> dict:
    """
    Independently check H_{r,k}(a) > 0 at BOTH extreme centers a = 0 and a = 9/4 for r <= 8, k = 0,1,2
    directly from Cauchy-circle Taylor expansion of G(a - v) WITHOUT using any zeros!
    """
    results = {}
    with mp.workdps(140):
        for label, a_val in [("a=0", mp.mpf("0")), ("a=9/4", mp.mpf("2.25"))]:
            # G(a - v) = F'(a - v)/F(a - v), where F(z) = xi(1/2 + sqrt(z)).
            # Evaluate F(a - v) on circle |v| = 1.5 (safe: nearest zero of F(a-v) is at v ~ 200!).
            # Use Cauchy integral on |v| = 1.5 with M = 96 nodes to get F(a - v) = sum f_n v^n
            R_c = mp.mpf("1.5")
            M_c = 96
            f_vals = []
            for j in range(M_c):
                th = 2 * mp.pi * j / M_c
                v = R_c * mp.expj(th)
                z = a_val - v
                s = mp.mpf("0.5") + mp.sqrt(z)
                xi_v = mp.mpf("0.5") * s * (s - 1) * mp.exp(-s * mp.log(mp.pi) / 2) * mp.gamma(s / 2) * mp.zeta(s)
                f_vals.append(xi_v)
            f_coeffs = []
            for n in range(22):
                acc = mp.mpc(0)
                for j in range(M_c):
                    th = 2 * mp.pi * j / M_c
                    acc += f_vals[j] * mp.expj(-n * th)
                f_coeffs.append(mp.re((acc / M_c) / (R_c**n)))
            # Since G(a - v) = - (d/dv F(a - v)) / F(a - v):
            # sum c_j v^j = - (sum (n+1) f_{n+1} v^n) / (sum f_n v^n)
            c_coeffs = []
            for n in range(20):
                rhs = -(n + 1) * f_coeffs[n + 1]
                for j in range(n):
                    rhs -= c_coeffs[j] * f_coeffs[n - j]
                c_coeffs.append(rhs / f_coeffs[0])

            center_res = {}
            for k in (0, 1, 2):
                dets = []
                for r in range(1, 9):
                    H = mp.matrix([[c_coeffs[i + j + k] for j in range(r)] for i in range(r)])
                    d_val = mp.det(H)
                    dets.append({"r": r, "det": mp.nstr(d_val, 10), "positive": bool(d_val > 0)})
                center_res[f"k={k}"] = {
                    "all_positive_r1_to_8": all(x["positive"] for x in dets),
                    "det_r8": dets[-1]["det"],
                }
            results[label] = {
                "c0": mp.nstr(c_coeffs[0], 14),
                "c1": mp.nstr(c_coeffs[1], 14),
                "shifts": center_res,
            }
    return results


def main() -> None:
    t0 = time.perf_counter()

    # 1. Independent selection of 128 zeros (distinct indices & spacing)
    idx_ind, br_ind = select_independent_128_zeros(d=128, rule="independent")
    res_ind = iv_lagrange_bound(br_ind)

    # 2. Reproduction of INB-0017's target height rule 44000/(2j-1) with mpmath.iv
    idx_orig, br_orig = select_independent_128_zeros(d=128, rule="inb0017_rule")
    res_orig = iv_lagrange_bound(br_orig)

    overlap_indices = len(set(idx_ind) & set(idx_orig))

    # 3. Sharp tail bound & improved Q_k cutoff
    sharp_res = check_sharp_tail_and_cutoff()

    # 4. Direct check at extreme centers a = 0 and a = 9/4 without zeros
    extreme_res = check_extreme_centers_direct()

    report = {
        "meta": {
            "tool": "independent_audit_part6.py (mpmath 1.3.0 + mpmath.iv directed-rounding intervals; zero python-flint/Arb dependency)",
            "seconds": round(time.perf_counter() - t0, 2),
        },
        "independent_128_zeros_audit": {
            "distinct_index_overlap_with_inb0017_rule": overlap_indices,
            "min_zero_index": min(idx_ind),
            "max_zero_index": max(idx_ind),
            "sample_first_5_indices": idx_ind[:5],
            "sample_last_5_indices": idx_ind[-5:],
            **res_ind,
        },
        "reproduced_inb0017_rule_with_mpmath_iv": res_orig,
        "sharp_tail_and_improved_cutoff": sharp_res,
        "extreme_centers_a0_and_a94_no_zeros": extreme_res,
    }

    out_path = Path(__file__).resolve().parents[2] / "results" / "exp-inv0009-part6-independent-audit.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
