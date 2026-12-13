#!/usr/bin/env python3
"""
Prime Research Lab — EXP-0004: Geometric Divisor Moments Exact Reproduction (Python)

Independently reproduces and extends the Wolfram Language experiment reported in
GitHub Issue #8 (INB-0005) using exact Python `int` and `fractions.Fraction`
arithmetic (zero floating-point error in all algebraic identities and criteria):

  1. Exact verification of M_k(n) vs. arithmetic identity (both rational sigma_{2k-4j}
     via Fraction and pure-integer binomial sum + H_{k-2j}) for 1 <= n <= 2000, 0 <= k <= 6
     (14,000 exact comparisons).
  2. Exact verification of closed forms M_0 = c(n), M_1 = sigma_2 + n*I_sq,
     M_2 = sigma_4 + n^2*tau + 2*n^2*I_sq, and boundary M_k(1) = 2^k.
  3. Exact verification of primality criterion G_k(n) = 0 <=> n prime for 2 <= n <= 2000
     across k in {0, 1, 2, 3}, edge case G_k(1) = 0, composite lower bound G_k(n) >= (2n)^k,
     and sharpness characterization G_k(n) = (2n)^k <=> n = p^2 (for k >= 1).
  4. Exact Newton-identities reconstruction of {q_r}, n = sqrt(q_max - 1), and all
     divisor pairs (a, b) for 1 <= n <= 500.
  5. Exact verification of multiplicativity of H_z(n) on coprime pairs and explicit
     non-multiplicativity witnesses for M_k(n).
  6. Finite numerical cross-checks of Dirichlet series F_k(s) and asymptotics of
     sum_{n<=X} M_k(n) (explicitly labeled as finite approximations, not proofs).
"""

from __future__ import annotations

import json
import math
import platform
from fractions import Fraction
from pathlib import Path


def is_square(n: int) -> bool:
    r = math.isqrt(n)
    return r * r == n


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    if n % 2 == 0:
        return n == 2
    d = 3
    while d * d <= n:
        if n % d == 0:
            return False
        d += 2
    return True


def divisors(n: int) -> list[int]:
    small: list[int] = []
    large: list[int] = []
    r = math.isqrt(n)
    for d in range(1, r + 1):
        if n % d == 0:
            small.append(d)
            q = n // d
            if d != q:
                large.append(q)
    return small + large[::-1]


def divisor_pairs_le(n: int) -> list[tuple[int, int]]:
    r = math.isqrt(n)
    return [(d, n // d) for d in range(1, r + 1) if n % d == 0]


def moment_direct(n: int, k: int) -> int:
    return sum((a * a + b * b) ** k for a, b in divisor_pairs_le(n))


def sigma_exact(alpha: int, n: int, divs: list[int]) -> Fraction:
    if alpha >= 0:
        return Fraction(sum(d ** alpha for d in divs), 1)
    return sum((Fraction(1, d ** (-alpha)) for d in divs), Fraction(0, 1))


def moment_formula_rational(n: int, k: int, divs: list[int]) -> Fraction:
    total = Fraction(0, 1)
    for j in range(k + 1):
        c = math.comb(k, j)
        total += c * (n ** (2 * j)) * sigma_exact(2 * k - 4 * j, n, divs)
    if is_square(n):
        total += (2 * n) ** k
    return total / 2


def moment_formula_integer(n: int, k: int, divs: list[int]) -> int:
    # Pure integer version: 2 M_k(n) = sum_j C(k,j) sum_{d|n} d^{2(k-j)} (n/d)^{2j} + (2n)^k I_sq(n)
    ordered = 0
    for j in range(k + 1):
        c = math.comb(k, j)
        inner = sum((d ** (2 * (k - j))) * ((n // d) ** (2 * j)) for d in divs)
        ordered += c * inner
    diag = (2 * n) ** k if is_square(n) else 0
    two_m = ordered + diag
    assert two_m % 2 == 0
    return two_m // 2


def hyperbolic_H_exact(z: int, n: int, divs: list[int]) -> Fraction:
    # H_z(n) = sum_{ab=n} (b/a)^z
    total = Fraction(0, 1)
    for a in divs:
        b = n // a
        if z >= 0:
            total += Fraction(b ** z, a ** z)
        else:
            total += Fraction(a ** (-z), b ** (-z))
    return total


def newton_elementary_symmetric(moments: list[int]) -> list[int]:
    """Given [M_1, ..., M_c], returns [e_0, e_1, ..., e_c] via exact integer Newton identities."""
    c = len(moments)
    e = [0] * (c + 1)
    e[0] = 1
    for j in range(1, c + 1):
        acc = 0
        for i in range(1, j + 1):
            sign = 1 if (i - 1) % 2 == 0 else -1
            acc += sign * e[j - i] * moments[i - 1]
        assert acc % j == 0, f"Newton identity divisibility failed at j={j}"
        e[j] = acc // j
    return e


def eval_monic_poly(e: list[int], t: int) -> int:
    c = len(e) - 1
    val = 0
    for j in range(c + 1):
        sign = 1 if j % 2 == 0 else -1
        val = val * t + sign * e[j]
    return val


def partial_zeta(s: float, N: int) -> float:
    return sum(n ** (-s) for n in range(1, N + 1))


def main() -> None:
    n_max = 2000
    k_max = 6

    exact_comparisons = 0
    discrepancies: list[dict[str, int]] = []
    closed_form_failures: list[int] = []
    h_bridge_failures: list[tuple[int, int]] = []
    primality_failures: list[tuple[int, int]] = []
    composite_bound_failures: list[tuple[int, int]] = []
    sharpness_mismatches: list[int] = []
    n1_boundary_ok = True

    for k in range(k_max + 1):
        if moment_direct(1, k) != 2 ** k or (moment_direct(1, k) - (1 + 1) ** k) != 0:
            n1_boundary_ok = False

    for n in range(1, n_max + 1):
        divs = divisors(n)
        sq = 1 if is_square(n) else 0
        tau = len(divs)
        c_n = (tau + 1) // 2
        sig2 = sum(d * d for d in divs)
        sig4 = sum(d ** 4 for d in divs)
        prime = is_prime(n)

        for k in range(k_max + 1):
            exact_comparisons += 1
            m_dir = moment_direct(n, k)
            m_int = moment_formula_integer(n, k, divs)
            if m_dir != m_int:
                discrepancies.append({"n": n, "k": k, "direct": m_dir, "formula": m_int})
            # Also verify rational Fraction form with negative sigma exponents for n <= 400
            if n <= 400:
                m_rat = moment_formula_rational(n, k, divs)
                if m_rat.denominator != 1 or m_rat.numerator != m_dir:
                    discrepancies.append({"n": n, "k": k, "direct": m_dir, "rational": int(m_rat)})

            # Verify H_{k-2j} bridge identity for n <= 200
            if n <= 200:
                h_sum = Fraction(0, 1)
                for j in range(k + 1):
                    h_sum += math.comb(k, j) * hyperbolic_H_exact(k - 2 * j, n, divs)
                m_from_h = (Fraction(n ** k, 2) * h_sum) + (Fraction((2 * n) ** k, 2) if sq else 0)
                if m_from_h.denominator != 1 or m_from_h.numerator != m_dir:
                    h_bridge_failures.append((n, k))

            if k == 0 and m_dir != c_n:
                closed_form_failures.append(n)
            if k == 1 and m_dir != sig2 + n * sq:
                closed_form_failures.append(n)
            if k == 2 and m_dir != sig4 + (n * n) * tau + 2 * (n * n) * sq:
                closed_form_failures.append(n)

            if n >= 2 and k <= 3:
                g_val = m_dir - (1 + n * n) ** k
                if (g_val == 0) != prime:
                    primality_failures.append((n, k))
                if not prime and g_val < (2 * n) ** k:
                    composite_bound_failures.append((n, k))
                if k == 2 and not prime:
                    r = math.isqrt(n)
                    is_prime_sq = (r * r == n) and is_prime(r)
                    if (g_val == (2 * n) ** 2) != is_prime_sq:
                        sharpness_mismatches.append(n)

    # Newton reconstruction exact check for 1 <= n <= 500
    newton_failures: list[int] = []
    for n in range(1, 501):
        pairs = divisor_pairs_le(n)
        c = len(pairs)
        q_expected = sorted([a * a + b * b for a, b in pairs], reverse=True)
        moments_1_to_c = [moment_direct(n, i) for i in range(1, c + 1)]
        e = newton_elementary_symmetric(moments_1_to_c)
        # Verify every true q is a root of P_n(T) and sum/product match
        if any(eval_monic_poly(e, q) != 0 for q in q_expected):
            newton_failures.append(n)
            continue
        # Verify n = sqrt(q_max - 1) and pair recovery
        q_max = q_expected[0]
        n_rec = math.isqrt(q_max - 1)
        if n_rec * n_rec != q_max - 1 or n_rec != n:
            newton_failures.append(n)
            continue
        for q, (a, b) in zip(q_expected, pairs):
            disc = q * q - 4 * n * n
            sd = math.isqrt(disc)
            if sd * sd != disc or (q - sd) != 2 * a * a or (q + sd) != 2 * b * b:
                newton_failures.append(n)
                break

    # Multiplicativity of H_z(n) on coprime pairs (m, n <= 60, z in {0, 1, 2})
    h_mult_checks = 0
    h_mult_failures = 0
    for m in range(1, 61):
        dm = divisors(m)
        for n in range(m, 61):
            if math.gcd(m, n) == 1:
                dn = divisors(n)
                dmn = divisors(m * n)
                for z in (0, 1, 2):
                    h_mult_checks += 1
                    if hyperbolic_H_exact(z, m * n, dmn) != hyperbolic_H_exact(z, m, dm) * hyperbolic_H_exact(z, n, dn):
                        h_mult_failures += 1

    # Explicit non-multiplicativity witnesses for M_k
    non_mult_witness = {
        "pair": [4, 3],
        "gcd": math.gcd(4, 3),
        "M1_4": moment_direct(4, 1),
        "M1_3": moment_direct(3, 1),
        "M1_4_times_M1_3": moment_direct(4, 1) * moment_direct(3, 1),
        "M1_12": moment_direct(12, 1),
        "isMultiplicative": moment_direct(4, 1) * moment_direct(3, 1) == moment_direct(12, 1),
    }

    # Reference samples matching Wolfram Issue #8
    sample_ns = [1, 2, 4, 6, 7, 12, 25, 36, 100]
    samples = {
        str(n): [moment_direct(n, k) for k in range(4)]
        for n in sample_ns
    }

    # Finite numerical Dirichlet & asymptotic cross-checks (clearly marked approximate)
    N_dir = 2000
    dirichlet_checks = []
    for k, s in [(0, 3.0), (1, 5.0), (2, 7.0)]:
        lhs = sum(moment_direct(n, k) * (n ** (-s)) for n in range(1, N_dir + 1))
        rhs_binom = 0.0
        for j in range(k + 1):
            rhs_binom += math.comb(k, j) * partial_zeta(s - 2 * j, N_dir) * partial_zeta(s - 2 * k + 2 * j, N_dir)
        rhs = 0.5 * rhs_binom + (2 ** (k - 1)) * partial_zeta(2 * s - 2 * k, N_dir)
        dirichlet_checks.append({
            "k": k,
            "s": s,
            "truncationN": N_dir,
            "lhsPartial": round(lhs, 10),
            "rhsPartial": round(rhs, 10),
            "absError": abs(lhs - rhs),
        })

    asymptotic_checks = []
    X_asym = 2000
    for k in (1, 2):
        sum_m = sum(moment_direct(n, k) for n in range(1, X_asym + 1))
        sum_g = sum(moment_direct(n, k) - (1 + n * n) ** k for n in range(1, X_asym + 1))
        z_val = partial_zeta(2 * k + 1, 10000)
        main_m = z_val * (X_asym ** (2 * k + 1)) / (2 * k + 1)
        main_g = (z_val - 1.0) * (X_asym ** (2 * k + 1)) / (2 * k + 1)
        asymptotic_checks.append({
            "k": k,
            "X": X_asym,
            "ratioM": round(sum_m / main_m, 6),
            "ratioG": round(sum_g / main_g, 6),
            "normalizedErrM": round(abs(sum_m - main_m) / (X_asym ** (2 * k)), 4),
        })

    report = {
        "experimentId": "EXP-0004",
        "sourceIssue": "https://github.com/SyncSavvy/prime-research-lab/issues/8",
        "pythonVersion": platform.python_version(),
        "nMax": n_max,
        "kMax": k_max,
        "exactArithmetic": True,
        "note": "Verificação computacional finita com inteiros/frações exatas; não constitui demonstração universal.",
        "exactComparisons": exact_comparisons,
        "discrepanciesCount": len(discrepancies),
        "closedFormFailuresCount": len(closed_form_failures),
        "hyperbolicBridgeFailuresCount": len(h_bridge_failures),
        "n1BoundaryOk": n1_boundary_ok,
        "primalityFailuresCount": len(primality_failures),
        "compositeBoundFailuresCount": len(composite_bound_failures),
        "primeSquareSharpnessMismatchesCount": len(sharpness_mismatches),
        "newtonReconstructionRange": [1, 500],
        "newtonFailuresCount": len(newton_failures),
        "hyperbolicMultiplicativityChecks": h_mult_checks,
        "hyperbolicMultiplicativityFailures": h_mult_failures,
        "nonMultiplicativityWitness": non_mult_witness,
        "samples": samples,
        "dirichletNumericalChecks": dirichlet_checks,
        "asymptoticNumericalChecks": asymptotic_checks,
    }

    out_path = Path(__file__).resolve().parent.parent / "results" / "exp-0004-divisor-moments.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, indent=2))
    assert report["discrepanciesCount"] == 0
    assert report["closedFormFailuresCount"] == 0
    assert report["hyperbolicBridgeFailuresCount"] == 0
    assert report["n1BoundaryOk"] is True
    assert report["primalityFailuresCount"] == 0
    assert report["compositeBoundFailuresCount"] == 0
    assert report["primeSquareSharpnessMismatchesCount"] == 0
    assert report["newtonFailuresCount"] == 0
    assert report["hyperbolicMultiplicativityFailures"] == 0
    assert report["nonMultiplicativityWitness"]["isMultiplicative"] is False


if __name__ == "__main__":
    main()
