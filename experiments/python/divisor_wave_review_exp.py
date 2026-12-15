#!/usr/bin/env python3
"""
Exact & high-precision independent reproduction of Issue #37 (Divisor Waves,
Primitive Intersection, Spectral GCD Lattice, Additive Shift, Curvature B(n)=Lambda(n)^2,
and Normalization Bridge with LEM-0008).

Part of REV-0009 / SES-0020 (Prime Research Lab).
"""

from __future__ import annotations

import json
import math
from fractions import Fraction
from pathlib import Path
from typing import Dict, List, Tuple


def factorize(n: int) -> Dict[int, int]:
    """Exact prime factorization of positive integer n."""
    factors: Dict[int, int] = {}
    d = 2
    x = n
    while d * d <= x:
        while x % d == 0:
            factors[d] = factors.get(d, 0) + 1
            x //= d
        d += 1 if d == 2 else 2
    if x > 1:
        factors[x] = factors.get(x, 0) + 1
    return factors


def is_prime(n: int) -> bool:
    if n < 2:
        return False
    f = factorize(n)
    return len(f) == 1 and next(iter(f.values())) == 1


def is_prime_power(n: int) -> bool:
    if n < 2:
        return False
    return len(factorize(n)) == 1


def q_max_prime_power_plus_one(n: int) -> int:
    """Q(n) = max_{p|n} p^(v_p(n) + 1) for n >= 2, and 1 for n = 1."""
    if n <= 1:
        return 1
    f = factorize(n)
    return max(p ** (e + 1) for p, e in f.items())


def squarefree_kernel(n: int) -> int:
    """s(n) = prod_{v_p(n) odd} p."""
    res = 1
    for p, e in factorize(n).items():
        if e % 2 == 1:
            res *= p
    return res


def spectral_gcd(m: int, n: int) -> int:
    """G(m, n) = prod_p p^(gcd(v_p(m)+1, v_p(n)+1) - 1)."""
    fm = factorize(m)
    fn = factorize(n)
    res = 1
    for p in set(fm.keys()) & set(fn.keys()):
        g = math.gcd(fm[p] + 1, fn[p] + 1)
        if g > 1:
            res *= p ** (g - 1)
    return res


def spectral_lcm(m: int, n: int) -> int:
    """J(m, n) = prod_p p^(lcm(v_p(m)+1, v_p(n)+1) - 1)."""
    fm = factorize(m)
    fn = factorize(n)
    res = 1
    for p in set(fm.keys()) | set(fn.keys()):
        l = math.lcm(fm.get(p, 0) + 1, fn.get(p, 0) + 1)
        if l > 1:
            res *= p ** (l - 1)
    return res


def spectral_le(m: int, n: int) -> bool:
    """m <=_spec n iff for all primes p, (v_p(m)+1) | (v_p(n)+1)."""
    fm = factorize(m)
    fn = factorize(n)
    for p, em in fm.items():
        if (fn.get(p, 0) + 1) % (em + 1) != 0:
            return False
    return True


def divisors(n: int) -> List[int]:
    divs: List[int] = []
    d = 1
    while d * d <= n:
        if n % d == 0:
            divs.append(d)
            if d * d != n:
                divs.append(n // d)
        d += 1
    return sorted(divs)


def mobius(n: int) -> int:
    f = factorize(n)
    for e in f.values():
        if e >= 2:
            return 0
    return -1 if len(f) % 2 == 1 else 1


def von_mangoldt(n: int) -> float:
    f = factorize(n)
    if len(f) == 1:
        p = next(iter(f.keys()))
        return math.log(p)
    return 0.0


def run_all_checks() -> dict:
    report: dict = {}

    # 1. Prop B: Q(n) <= n^2 and Q(n) = n^2 <=> n prime (n = 2..10000)
    prop_b_ok = True
    prop_b_min_q = None
    for n in range(2, 10001):
        q = q_max_prime_power_plus_one(n)
        if prop_b_min_q is None or q < prop_b_min_q:
            prop_b_min_q = q
        if q > n * n:
            prop_b_ok = False
        if (q == n * n) != is_prime(n):
            prop_b_ok = False
    report["prop_b_primality_via_Q"] = {
        "range": [2, 10000],
        "all_passed": prop_b_ok,
        "min_Q_for_n_ge_2": prop_b_min_q,
        "boundary_n_eq_1_Q": q_max_prime_power_plus_one(1),
    }

    # 2. Prop E: Exact rational grid intersection Z(W_{p^a}) cap Z(V_{p^a})
    # Normalized by (ln p)/pi: W has k/(a+1) with (a+1) not dividing k; V has (2j+1)/(2a).
    grid_ok = True
    for a in range(1, 41):
        max_val = Fraction(8, 1)
        w_zeros = set()
        k = 1
        while Fraction(k, a + 1) <= max_val:
            if k % (a + 1) != 0:
                w_zeros.add(Fraction(k, a + 1))
            k += 1
        v_zeros = set()
        j = 0
        while Fraction(2 * j + 1, 2 * a) <= max_val:
            v_zeros.add(Fraction(2 * j + 1, 2 * a))
            j += 1
        inter = w_zeros & v_zeros
        if a % 2 == 0:
            expected = set()
        else:
            expected = {Fraction(2 * ell + 1, 2) for ell in range(8)}
        if inter != expected:
            grid_ok = False
            break

    s_kernel_ok = True
    for n in range(1, 5001):
        s = squarefree_kernel(n)
        q = n // s
        r = math.isqrt(q)
        if n % s != 0 or r * r != q:
            s_kernel_ok = False
        is_sq = math.isqrt(n) ** 2 == n
        if (s == 1) != is_sq:
            s_kernel_ok = False
        is_sf = all(e == 1 for e in factorize(n).values())
        if (s == n) != is_sf:
            s_kernel_ok = False

    report["prop_e_primitive_intersection_and_kernel"] = {
        "rational_grid_a_range": [1, 40],
        "rational_grid_exact_match": grid_ok,
        "squarefree_kernel_range": [1, 5000],
        "squarefree_kernel_properties_ok": s_kernel_ok,
    }

    # 3. Prop F & G: Spectral GCD / LCM lattice
    gcd_div_ok = True
    strict_gap_examples: List[dict] = []
    for m in range(1, 121):
        for n in range(1, 121):
            g = spectral_gcd(m, n)
            std_g = math.gcd(m, n)
            if m % g != 0 or n % g != 0 or std_g % g != 0:
                gcd_div_ok = False
            if g < std_g and len(strict_gap_examples) < 5:
                strict_gap_examples.append({"m": m, "n": n, "G": g, "gcd": std_g})

    distributive_ok = True
    sample_vals = list(range(1, 31))
    for a in sample_vals:
        for b in sample_vals:
            for c in sample_vals[:15]:
                lhs = spectral_gcd(a, spectral_lcm(b, c))
                rhs = spectral_lcm(spectral_gcd(a, b), spectral_gcd(a, c))
                if lhs != rhs:
                    distributive_ok = False
                    break

    report["prop_f_g_spectral_lattice"] = {
        "divisibility_range": [1, 120],
        "G_divides_m_n_and_gcd": gcd_div_ok,
        "strict_gap_examples": strict_gap_examples,
        "distributivity_checked_triples": len(sample_vals) * len(sample_vals) * 15,
        "distributivity_ok": distributive_ok,
    }

    # 4. Prop I: Additive shift theorem max_n G(n, n+h) = h and minimal witness < 4 h^2
    shift_div_ok = True
    shift_witness_ok = True
    max_ratio_n_over_h2 = 0.0
    sample_witnesses: List[dict] = []
    for h in range(1, 201):
        for n in range(1, 301):
            if h % spectral_gcd(n, n + h) != 0:
                shift_div_ok = False
        # Find minimal witness n >= 1 with G(n, n+h) = h
        found_n = None
        if h % 2 == 1:
            if spectral_gcd(h, 2 * h) == h:
                found_n = h
        if found_n is None:
            for cand in range(1, 4 * h * h + 1):
                if spectral_gcd(cand, cand + h) == h:
                    found_n = cand
                    break
        if found_n is None or found_n >= 4 * h * h:
            # Note: for h=1, 4*1^2 = 4, found_n = 1 < 4
            shift_witness_ok = False
        else:
            ratio = found_n / (h * h)
            if ratio > max_ratio_n_over_h2:
                max_ratio_n_over_h2 = ratio
            if h in (1, 2, 4, 6, 8, 12, 24, 30, 60, 120):
                sample_witnesses.append({"h": h, "min_n": found_n, "bound_4h2": 4 * h * h})

    report["prop_i_additive_shift"] = {
        "h_range": [1, 200],
        "G_n_n_plus_h_divides_h": shift_div_ok,
        "witness_achieves_h_below_4h2": shift_witness_ok,
        "max_min_n_over_h2": round(max_ratio_n_over_h2, 6),
        "sample_witnesses": sample_witnesses,
    }

    # 5. Exact discrete variance & curvature B(n) = Lambda(n)^2
    discrete_var_ok = True
    for a in range(0, 201):
        lhs = 3 * sum((a - 2 * j) ** 2 for j in range(a + 1))
        rhs = a * (a + 1) * (a + 2)
        if lhs != rhs:
            discrete_var_ok = False
            break

    max_A_err = 0.0
    A_vals: Dict[int, float] = {}
    for n in range(1, 2001):
        f = factorize(n)
        # V(n) = sum_{p^a || n} (a(a+2)/3) (ln p)^2
        V_n = sum((a * (a + 2) / 3.0) * (math.log(p) ** 2) for p, a in f.items())
        # V*(n) = sum_{p^a || n} a^2 (ln p)^2
        V_star = sum((a * a) * (math.log(p) ** 2) for p, a in f.items())
        A_n = (3.0 * V_n - V_star) / 2.0
        A_vals[n] = A_n
        sum_lambda_sq = sum(von_mangoldt(d) ** 2 for d in divisors(n))
        err = abs(A_n - sum_lambda_sq)
        if err > max_A_err:
            max_A_err = err

    max_B_err = 0.0
    for n in range(1, 2001):
        B_n = sum(mobius(n // d) * A_vals[d] for d in divisors(n))
        err = abs(B_n - von_mangoldt(n) ** 2)
        if err > max_B_err:
            max_B_err = err

    report["curvature_B_equals_Lambda_sq"] = {
        "discrete_variance_exact_a_range": [0, 200],
        "discrete_variance_exact_ok": discrete_var_ok,
        "A_and_B_range": [1, 2000],
        "max_abs_err_A_vs_sum_Lambda_sq": max_A_err,
        "max_abs_err_B_vs_Lambda_sq": max_B_err,
    }

    # 6. Primitive first-order excess G*(n) = (M_1*(n) - (n^2 + 1)) / n
    g_star_char_ok = True
    non_integer_g_star_examples: List[dict] = []
    for n in range(1, 2001):
        m1_star = 0
        for d in divisors(n):
            q = n // d
            if d <= q and math.gcd(d, q) == 1:
                m1_star += d * d + q * q
        diff = m1_star - (n * n + 1)
        is_zero = diff == 0
        expected_zero = (n == 1) or is_prime_power(n)
        if is_zero != expected_zero:
            g_star_char_ok = False
        if diff > 0 and diff % n != 0 and len(non_integer_g_star_examples) < 5:
            non_integer_g_star_examples.append(
                {"n": n, "M1_star": m1_star, "diff": diff, "G_star": f"{diff}/{n}"}
            )

    report["primitive_excess_G_star"] = {
        "range": [1, 2000],
        "zero_iff_one_or_prime_power": g_star_char_ok,
        "boundary_n_eq_1_diff": 0,
        "non_integer_G_star_examples": non_integer_g_star_examples,
    }

    # 7. Normalization bridge with LEM-0008: sum_{d|n} (d^2 + (n/d)^2)^k = n^k sum_{j=0}^k C(k,j) H_{k-2j}(n)
    bridge_ok = True
    for n in range(1, 81):
        divs = divisors(n)
        for k in range(0, 5):
            lhs = sum((d * d + (n // d) ** 2) ** k for d in divs)
            rhs = Fraction(0, 1)
            for j in range(k + 1):
                exp = k - 2 * j
                # H_exp(n) = sum_{d|n} (n / d^2)^exp
                h_val = sum(Fraction(n, d * d) ** exp for d in divs)
                rhs += math.comb(k, j) * h_val
            rhs *= n ** k
            if rhs != lhs:
                bridge_ok = False
                break

    report["lem_0008_normalization_bridge"] = {
        "n_range": [1, 80],
        "k_range": [0, 4],
        "exact_rational_match": bridge_ok,
    }

    return report


def main() -> None:
    report = run_all_checks()
    out_path = Path(__file__).resolve().parent.parent / "results" / "exp-issue-37-divisor-waves.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
