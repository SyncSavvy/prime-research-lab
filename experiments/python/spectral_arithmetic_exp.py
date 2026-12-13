#!/usr/bin/env python3
"""
EXP-0006 — Reproducible Exact & Numerical Verification for Spectral Geometry of Arithmetic
Repository: SyncSavvy/prime-research-lab
IDs: INV-0005, DEF-0009, DEF-0010, LEM-0009, THM-0013..THM-0017, QST-0006, EXP-0006

Strictly separates:
  (A) Exact integer identities (zero floating-point approximation) over finite domains;
  (B) High-precision numerical checks for truncated traces and meromorphic continuation of C*(s)
      (explicitly marked as finite numerical evidence, NOT universal proof).
Zero external dependencies (Python standard library only).
"""

from __future__ import annotations

import cmath
import json
import math
import platform
import sys
import time
from pathlib import Path


def sieve_spf(limit: int) -> list[int]:
    """Smallest prime factor sieve up to limit."""
    spf = list(range(limit + 1))
    for i in range(2, math.isqrt(limit) + 1):
        if spf[i] == i:
            for j in range(i * i, limit + 1, i):
                if spf[j] == j:
                    spf[j] = i
    return spf


def factorize(n: int, spf: list[int]) -> dict[int, int]:
    """Exact prime factorization of positive integer n using spf."""
    factors: dict[int, int] = {}
    x = n
    while x > 1:
        p = spf[x]
        e = 0
        while x % p == 0:
            x //= p
            e += 1
        factors[p] = e
    return factors


def divisors_of(n: int, spf: list[int]) -> list[int]:
    """All positive divisors of n, sorted."""
    fac = factorize(n, spf)
    divs = [1]
    for p, e in fac.items():
        cur = list(divs)
        pk = 1
        for _ in range(e):
            pk *= p
            for d in cur:
                divs.append(d * pk)
    divs.sort()
    return divs


def is_square(n: int) -> bool:
    r = math.isqrt(n)
    return r * r == n


def divisor_pairs_le(n: int, spf: list[int]) -> list[tuple[int, int]]:
    """Unordered divisor pairs (a, b) with a * b == n and 1 <= a <= b."""
    return [(d, n // d) for d in divisors_of(n, spf) if d * d <= n]


def coprime_pairs_le(n: int, spf: list[int]) -> list[tuple[int, int]]:
    """Primitive unordered divisor pairs (a, b) with a * b == n, 1 <= a <= b, gcd(a, b) == 1."""
    return [(a, b) for (a, b) in divisor_pairs_le(n, spf) if math.gcd(a, b) == 1]


def borwein_zeta(s: complex, n_terms: int = 36) -> complex:
    """
    High-precision analytic continuation of the Riemann zeta function zeta(s)
    for Re(s) > -(n_terms - 1), s != 1, via Borwein's Algorithm 2 (Chebyshev acceleration
    for Dirichlet eta(s) = (1 - 2^(1-s)) * zeta(s)).
    For Re(s) < 0 near negative integers or pole 2^(1-s) = 1, falls back to the
    functional equation zeta(s) = 2^s * pi^(s-1) * sin(pi*s/2) * Gamma(1-s) * zeta(1-s).
    """
    if isinstance(s, (int, float)):
        s = complex(s, 0.0)
    if s.real < -0.5:
        # Functional equation maps Re(s) < -0.5 to Re(1-s) > 1.5 (strictly away from s = 1)
        z1 = borwein_zeta(1.0 - s, n_terms=n_terms)
        # Complex Gamma(1-s) via Lanczos approximation
        g = lanczos_gamma(1.0 - s)
        return (2.0 ** s) * (math.pi ** (s - 1.0)) * cmath.sin(math.pi * s / 2.0) * g * z1

    # Compute Borwein weights d_k
    n = n_terms
    # Precompute d_k using exact integers for stability
    # d_k = n * sum_{i=0}^k ((n + i - 1)! * 4^i) / ((n - i)! * (2i)!)
    d = [0] * (n + 1)
    acc = 0
    for i in range(n + 1):
        term = (n * math.factorial(n + i - 1) * (4 ** i)) // (
            math.factorial(n - i) * math.factorial(2 * i)
        )
        acc += term
        d[i] = acc
    dn = d[n]

    eta = 0j
    for k in range(n):
        weight = (dn - d[k]) / dn
        sign = 1.0 if (k % 2 == 0) else -1.0
        eta += sign * weight * ((k + 1) ** (-s))
    denom = 1.0 - (2.0 ** (1.0 - s))
    return eta / denom


def lanczos_gamma(z: complex) -> complex:
    """Accurate complex Gamma(z) via Lanczos approximation (g=7, n=9)."""
    p = [
        0.99999999999980993,
        676.5203681218851,
        -1259.1392167224028,
        771.32342877765313,
        -176.61502916214059,
        12.507343278686905,
        -0.13857109526572012,
        9.9843695780195716e-6,
        1.5056327351493116e-7,
    ]
    if z.real < 0.5:
        return math.pi / (cmath.sin(math.pi * z) * lanczos_gamma(1.0 - z))
    z -= 1.0
    x = complex(p[0], 0.0)
    for i in range(1, len(p)):
        x += p[i] / (z + i)
    t = z + 7.5
    return math.sqrt(2.0 * math.pi) * (t ** (z + 0.5)) * cmath.exp(-t) * x


def c_star_meromorphic(s: complex) -> complex:
    """Meromorphic continuation C*(s) = (zeta(s)^2 / zeta(2s) + 1) / 2."""
    zs = borwein_zeta(s)
    z2s = borwein_zeta(2.0 * s)
    return 0.5 * ((zs * zs) / z2s + 1.0)


def main() -> None:
    t0 = time.perf_counter()
    n_exact_max = 10_000
    n_moment_max = 2_000
    k_moment_max = 4
    spf = sieve_spf(n_exact_max)

    # ------------------------------------------------------------------
    # PART A: Exact integer arithmetic checks (ZERO floating-point error)
    # ------------------------------------------------------------------
    tau_arr = [0] * (n_exact_max + 1)
    c_arr = [0] * (n_exact_max + 1)
    c_ant_arr = [0] * (n_exact_max + 1)
    tau_star_arr = [0] * (n_exact_max + 1)
    c_star_arr = [0] * (n_exact_max + 1)
    omega_arr = [0] * (n_exact_max + 1)

    mismatches_sym_mult = 0
    mismatches_prim_formula = 0
    mismatches_c_decomp = 0
    mismatches_tau_decomp = 0
    mismatches_c_star_one_char = 0

    for n in range(1, n_exact_max + 1):
        fac = factorize(n, spf)
        omega = len(fac)
        omega_arr[n] = omega

        divs = divisors_of(n, spf)
        tau = len(divs)
        pairs_le = [(d, n // d) for d in divs if d * d <= n]
        pairs_lt = [(d, n // d) for d in divs if d * d < n]
        c_val = len(pairs_le)
        c_ant = len(pairs_lt)

        # Check c(n) = (tau(n) + I_sq(n))/2 = ceil(tau(n)/2), c_ant(n) = (tau(n) - I_sq(n))/2, and c(n) + c_ant(n) = tau(n)
        sq = 1 if is_square(n) else 0
        if (
            2 * c_val != tau + sq
            or c_val != (tau + 1) // 2
            or 2 * c_ant != tau - sq
            or c_val + c_ant != tau
        ):
            mismatches_sym_mult += 1

        # Primitive coprime pairs
        prim_ordered = sum(1 for d in divs if math.gcd(d, n // d) == 1)
        prim_le = sum(1 for (a, b) in pairs_le if math.gcd(a, b) == 1)

        expected_tau_star = 1 << omega
        expected_c_star = 1 if n == 1 else (1 << (omega - 1))
        if prim_ordered != expected_tau_star or prim_le != expected_c_star:
            mismatches_prim_formula += 1

        # Characterize c*(n) == 1 <=> n == 1 or omega(n) == 1 (prime power)
        is_one_or_prime_power = (n == 1) or (omega == 1)
        if (prim_le == 1) != is_one_or_prime_power:
            mismatches_c_star_one_char += 1

        tau_arr[n] = tau
        c_arr[n] = c_val
        c_ant_arr[n] = c_ant
        tau_star_arr[n] = prim_ordered
        c_star_arr[n] = prim_le

    # Verify canonical gcd decomposition: c(n) = sum_{g^2 | n} c*(n/g^2) and tau(n) = sum_{g^2 | n} tau*(n/g^2)
    for n in range(1, n_exact_max + 1):
        sum_c_star = 0
        sum_tau_star = 0
        g = 1
        while g * g <= n:
            if n % (g * g) == 0:
                m = n // (g * g)
                sum_c_star += c_star_arr[m]
                sum_tau_star += tau_star_arr[m]
            g += 1
        if sum_c_star != c_arr[n]:
            mismatches_c_decomp += 1
        if sum_tau_star != tau_arr[n]:
            mismatches_tau_decomp += 1

    # Verify primitive moment factorization: M_k(n) = sum_{g^2 | n} g^(2k) * M_k*(n/g^2)
    m_star_table: dict[int, list[int]] = {k: [0] * (n_moment_max + 1) for k in range(k_moment_max + 1)}
    m_full_table: dict[int, list[int]] = {k: [0] * (n_moment_max + 1) for k in range(k_moment_max + 1)}
    mismatches_moment_decomp = 0
    moment_checks_total = 0

    for n in range(1, n_moment_max + 1):
        pairs = divisor_pairs_le(n, spf)
        prim_pairs = [(a, b) for (a, b) in pairs if math.gcd(a, b) == 1]
        for k in range(k_moment_max + 1):
            m_full = sum((a * a + b * b) ** k for (a, b) in pairs)
            m_prim = sum((a * a + b * b) ** k for (a, b) in prim_pairs)
            m_full_table[k][n] = m_full
            m_star_table[k][n] = m_prim

    for n in range(1, n_moment_max + 1):
        for k in range(k_moment_max + 1):
            rhs = 0
            g = 1
            while g * g <= n:
                if n % (g * g) == 0:
                    rhs += (g ** (2 * k)) * m_star_table[k][n // (g * g)]
                g += 1
            moment_checks_total += 1
            if rhs != m_full_table[k][n]:
                mismatches_moment_decomp += 1

    # Verify commutation relation [H, T_p]|n> = (ln p) T_p |n> on finite basis (p <= 97, n <= 500)
    primes_small = [p for p in range(2, 98) if spf[p] == p]
    max_commutator_err = 0.0
    commutator_checks = 0
    for p in primes_small:
        log_p = math.log(p)
        for n in range(1, 501):
            # H(T_p |n>) - T_p(H |n>) = (ln(p*n) - ln(n)) |p*n> vs (ln p) |p*n>
            lhs_coeff = math.log(p * n) - math.log(n)
            err = abs(lhs_coeff - log_p)
            if err > max_commutator_err:
                max_commutator_err = err
            commutator_checks += 1

    # ------------------------------------------------------------------
    # PART B: High-precision numerical verification of traces & poles
    # ------------------------------------------------------------------
    trace_checks = []
    for s_val in [complex(2.0, 0.0), complex(3.0, 0.0), complex(4.0, 0.0), complex(2.5, 3.0)]:
        tr_h = sum(n ** (-s_val) for n in range(1, n_exact_max + 1))
        tr_k = sum(tau_arr[n] * (n ** (-s_val)) for n in range(1, n_exact_max + 1))
        tr_k_sim = sum(c_arr[n] * (n ** (-s_val)) for n in range(1, n_exact_max + 1))
        tr_k_star = sum(c_star_arr[n] * (n ** (-s_val)) for n in range(1, n_exact_max + 1))

        zs = borwein_zeta(s_val)
        z2s = borwein_zeta(2.0 * s_val)
        c_analytic = 0.5 * (zs * zs + z2s)
        c_star_analytic = 0.5 * ((zs * zs) / z2s + 1.0)

        trace_checks.append(
            {
                "s": f"{s_val.real}+{s_val.imag}i" if s_val.imag != 0 else f"{s_val.real}",
                "N_trunc": n_exact_max,
                "err_Tr_exp_minus_sH_vs_zeta": abs(tr_h - zs),
                "err_Tr_exp_minus_sK_vs_zeta_sq": abs(tr_k - zs * zs),
                "err_Tr_exp_minus_sKsim_vs_C": abs(tr_k_sim - c_analytic),
                "err_Tr_exp_minus_sKstar_vs_Cstar": abs(tr_k_star - c_star_analytic),
                "ratio_C_over_Cstar_minus_zeta2s": abs((c_analytic / c_star_analytic) - z2s),
            }
        )

    # Geometric moment trace checks F_k(s) and primitive F_k*(s) = F_k(s)/zeta(2s-2k)
    moment_trace_checks = []
    for k in [0, 1, 2]:
        s_val = float(2 * k + 3)
        tr_fk = sum(m_full_table[k][n] * (n ** (-s_val)) for n in range(1, n_moment_max + 1))
        tr_fk_star = sum(m_star_table[k][n] * (n ** (-s_val)) for n in range(1, n_moment_max + 1))
        fk_analytic = 0.0
        for j in range(k + 1):
            fk_analytic += 0.5 * math.comb(k, j) * borwein_zeta(s_val - 2 * j).real * borwein_zeta(
                s_val - 2 * k + 2 * j
            ).real
        z_diag = borwein_zeta(2 * s_val - 2 * k).real
        fk_analytic += (2.0 ** (k - 1)) * z_diag
        fk_star_analytic = fk_analytic / z_diag

        moment_trace_checks.append(
            {
                "k": k,
                "s": s_val,
                "N_trunc": n_moment_max,
                "Tr_Rk_exp_minus_sKsim": tr_fk,
                "F_k_analytic": fk_analytic,
                "abs_err_Fk": abs(tr_fk - fk_analytic),
                "Tr_Rk_prim": tr_fk_star,
                "F_k_star_analytic": fk_star_analytic,
                "abs_err_Fk_star": abs(tr_fk_star - fk_star_analytic),
            }
        )

    # Meromorphic continuation checks for C*(s)
    eps = 1e-6
    # 1. Special analytic values & removable singularities
    special_points = {
        "C_star_at_0": {
            "numerical": c_star_meromorphic(0.0).real,
            "exact": 0.25,
            "abs_err": abs(c_star_meromorphic(0.0) - 0.25),
        },
        "C_star_at_half_limit": {
            "numerical": c_star_meromorphic(0.5 + eps).real,
            "exact": 0.5,
            "abs_err": abs(c_star_meromorphic(0.5 + eps) - 0.5),
            "note": "Analytic (zero of zeta(s)^2/zeta(2s)); NOT a pole.",
        },
        "C_star_at_minus_2_removable": {
            "numerical": c_star_meromorphic(-2.0 + eps).real,
            "exact": 0.5,
            "abs_err": abs(c_star_meromorphic(-2.0 + eps) - 0.5),
            "note": "Double zero of zeta(s)^2 cancels simple zero of zeta(2s); removable singularity.",
        },
        "C_star_at_minus_4_removable": {
            "numerical": c_star_meromorphic(-4.0 + eps).real,
            "exact": 0.5,
            "abs_err": abs(c_star_meromorphic(-4.0 + eps) - 0.5),
            "note": "Removable singularity at negative even integer s = -4.",
        },
    }

    # 2. Double pole at s = 1: leading coeff 3 / pi^2
    u_pole = 1e-4
    lead_s1_num = (u_pole ** 2) * c_star_meromorphic(1.0 + u_pole).real
    lead_s1_exact = 3.0 / (math.pi ** 2)
    # 3. Simple poles at negative odd integers s = -1, -3 via contour/finite diff
    # Exact zeta'(-2m) = (-1)^m * (2m)! / (2 * (2*pi)^(2m)) * zeta(2m+1)
    odd_neg_poles = []
    for m_odd in [1, 3]:
        s_pole = -float(m_odd)
        # Numerical residue via (s - s_pole) * C*(s) averaged over +/- eps
        res_num = 0.5 * (
            eps * c_star_meromorphic(s_pole + eps).real
            - eps * c_star_meromorphic(s_pole - eps).real
        )
        # Exact theoretical residue: zeta(-m_odd)^2 / (4 * zeta'(-2 * m_odd))
        zm = borwein_zeta(s_pole).real
        z_prime_neg2m = (
            ((-1) ** m_odd)
            * math.factorial(2 * m_odd)
            / (2.0 * ((2.0 * math.pi) ** (2 * m_odd)))
            * borwein_zeta(2 * m_odd + 1).real
        )
        res_exact = (zm * zm) / (4.0 * z_prime_neg2m)
        odd_neg_poles.append(
            {
                "s": s_pole,
                "residue_numerical": res_num,
                "residue_exact": res_exact,
                "rel_err": abs(res_num - res_exact) / abs(res_exact),
            }
        )

    # 4. Nontrivial poles at s = rho_j / 2 for first two known Riemann zeros
    known_gammas = [14.134725141734693, 21.022039638771555]
    nontrivial_pole_probes = []
    for idx, gamma in enumerate(known_gammas, start=1):
        s_half_rho = complex(0.25, gamma / 2.0)
        z_num_val = borwein_zeta(s_half_rho)
        # Estimate residue via (eps) * C*(s_half_rho + eps) at two radii to verify 1/eps simple pole scaling
        r1 = 1e-5
        r2 = 1e-6
        val1 = r1 * c_star_meromorphic(s_half_rho + r1)
        val2 = r2 * c_star_meromorphic(s_half_rho + r2)
        nontrivial_pole_probes.append(
            {
                "zero_index": idx,
                "s_eq_rho_over_2": f"0.25 + {gamma / 2.0:.12f}i",
                "abs_zeta_at_rho_over_2": abs(z_num_val),
                "non_canceling_numerator": abs(z_num_val) > 0.1,
                "scaled_residue_r1e-5_abs": abs(val1),
                "scaled_residue_r1e-6_abs": abs(val2),
                "pole_scaling_rel_diff": abs(val1 - val2) / abs(val2),
            }
        )

    # Sample spectrum table for documentation & visual component cross-check (n = 1..24)
    sample_levels = []
    for n in range(1, 25):
        pairs = divisor_pairs_le(n, spf)
        prim = [(a, b) for (a, b) in pairs if math.gcd(a, b) == 1]
        sample_levels.append(
            {
                "n": n,
                "energy_ln_n": round(math.log(n), 6),
                "tau": tau_arr[n],
                "c": c_arr[n],
                "c_star": c_star_arr[n],
                "M1": m_full_table[1][n],
                "M1_star": m_star_table[1][n],
                "pairs_le": pairs,
                "primitive_pairs_le": prim,
            }
        )

    elapsed = time.perf_counter() - t0
    report = {
        "experimentId": "EXP-0006",
        "title": "Exact & Numerical Verification of Spectral Geometry of Arithmetic",
        "environment": {
            "pythonVersion": platform.python_version(),
            "platform": platform.platform(),
            "durationSeconds": round(elapsed, 3),
        },
        "disclaimer": (
            "Part A verifies exact integer identities over finite domains (N <= 10,000 / 2,000); "
            "Part B checks truncated traces and meromorphic evaluations numerically. "
            "Finite evidence does NOT prove universal theorems or the Riemann Hypothesis."
        ),
        "exactChecks": {
            "domainMaxN": n_exact_max,
            "mismatchesSymMultiplicity": mismatches_sym_mult,
            "mismatchesPrimitiveFormula": mismatches_prim_formula,
            "mismatchesCStarOneCharacterization": mismatches_c_star_one_char,
            "mismatchesCanonicalCDecomposition": mismatches_c_decomp,
            "mismatchesCanonicalTauDecomposition": mismatches_tau_decomp,
            "momentDecompositionDomain": f"1 <= n <= {n_moment_max}, 0 <= k <= {k_moment_max}",
            "momentDecompositionChecksTotal": moment_checks_total,
            "mismatchesMomentDecomposition": mismatches_moment_decomp,
            "commutatorChecksTotal": commutator_checks,
            "maxCommutatorFloatError": max_commutator_err,
            "allExactChecksPassed": (
                mismatches_sym_mult == 0
                and mismatches_prim_formula == 0
                and mismatches_c_star_one_char == 0
                and mismatches_c_decomp == 0
                and mismatches_tau_decomp == 0
                and mismatches_moment_decomp == 0
            ),
        },
        "numericalTraceChecks": trace_checks,
        "numericalMomentTraceChecks": moment_trace_checks,
        "meromorphicCStarChecks": {
            "specialPoints": special_points,
            "doublePoleAtOne": {
                "leadingCoeffNumerical": lead_s1_num,
                "leadingCoeffExact": lead_s1_exact,
                "relErr": abs(lead_s1_num - lead_s1_exact) / lead_s1_exact,
            },
            "negativeOddSimplePoles": odd_neg_poles,
            "nontrivialPoleProbes": nontrivial_pole_probes,
        },
        "sampleSpectrum1to24": sample_levels,
    }

    out_path = Path(__file__).resolve().parents[1] / "results" / "exp-0006-spectral-arithmetic.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    print(f"[EXP-0006] Completed in {elapsed:.3f}s -> {out_path}")
    print(f"  Exact checks (N <= {n_exact_max}, moment decomp {moment_checks_total} pairs): ALL PASSED = {report['exactChecks']['allExactChecksPassed']}")
    print(f"  Max commutator error ([H, T_p] vs ln(p)T_p, {commutator_checks} checks): {max_commutator_err:.3e}")
    print(f"  C*(0) err={special_points['C_star_at_0']['abs_err']:.3e}, C*(-2) err={special_points['C_star_at_minus_2_removable']['abs_err']:.3e}, s=-1 res rel_err={odd_neg_poles[0]['rel_err']:.3e}")
    print(f"  Nontrivial pole s=rho_1/2: |zeta(rho_1/2)|={nontrivial_pole_probes[0]['abs_zeta_at_rho_over_2']:.6f}, 1/eps scaling rel_diff={nontrivial_pole_probes[0]['pole_scaling_rel_diff']:.3e}")

    if not report["exactChecks"]["allExactChecksPassed"]:
        sys.exit(1)


if __name__ == "__main__":
    main()
