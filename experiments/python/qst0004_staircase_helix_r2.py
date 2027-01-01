"""
Independent exact-arithmetic reproduction and adversarial audit for:
- Issue #87 / INB-0051: 90-degree staircase, diagonal chord transport,
  intermediate cells, auxiliary 3D helix, and diagonal circle separation.
- Issue #88 / INB-0052: Second divided difference of diagonal circle R^2,
  order-2 pendulum moment -> zeta(2), rank-swap counterexample, and
  divisibility-mask asymptotic decay.

All algebraic and rational assertions are verified strictly from first-principle
Cartesian definitions using exact arbitrary-precision `fractions.Fraction`.
Outputs canonical JSON results to `experiments/results/qst0004_staircase_helix_r2.json`.
"""

from __future__ import annotations

import json
import math
from fractions import Fraction
from pathlib import Path
from typing import Any


def staircase_point_exact(n: int, r: Fraction) -> tuple[Fraction, Fraction]:
    """Exact piecewise-linear point V(r) on the down-first 90-degree outer staircase."""
    if n < 1:
        raise ValueError("n must be >= 1")
    max_r = Fraction(2 * (n - 1))
    if r < 0 or r > max_r:
        raise ValueError(f"r={r} out of [0, {max_r}]")
    if r == max_r:
        return Fraction(n), Fraction(1)
    j = math.floor(r)
    tau = r - j
    x_base = 1 + (j // 2)
    y_base = n - ((j + 1) // 2)
    if j % 2 == 0:
        return Fraction(x_base), Fraction(y_base) - tau
    return Fraction(x_base) + tau, Fraction(y_base)


def diagonal_circle_cartesian(x: Fraction, a: Fraction, b: Fraction) -> tuple[Fraction, Fraction]:
    """Direct Cartesian computation of diagonal center (h, h) and R^2 from (a, x/a), (b, x/b)."""
    u = x / a
    v = x / b
    h = (a + u + b + v) / 2
    r2_a = (a - h) ** 2 + (u - h) ** 2
    r2_b = (b - h) ** 2 + (v - h) ** 2
    assert r2_a == r2_b, f"Circle mismatch for x={x}, a={a}, b={b}"
    return h, r2_a


def audit_issue_87(max_n: int = 10_000, max_non_div_n: int = 1_000) -> dict[str, Any]:
    total_pairs = 0
    lower_row_pairs = 0
    total_circles = 0
    outer_sep_checked = 0
    outer_sep_violations = 0
    non_div_cells = 0

    for n in range(1, max_n + 1):
        root = math.isqrt(n)
        pairs: list[tuple[int, int, int]] = []
        for a in range(1, root + 1):
            if n % a == 0:
                b = n // a
                k = b - a
                pairs.append((a, b, k))
                total_pairs += 1
                r_minus = Fraction(n - 1 - k)
                r_plus = Fraction(n - 1 + k)
                u, v = staircase_point_exact(n, r_minus)
                u2, v2 = staircase_point_exact(n, r_plus)
                assert u == v2 and v == u2, f"Symmetry broken at n={n}, a={a}"
                assert v - u == k, f"Chord diff broken at n={n}, a={a}"
                s_shift = u - a
                assert s_shift == v - b
                expected_shift = ((a - 1) * (b - 1)) // 2
                assert s_shift == expected_shift, f"Shift mismatch at n={n}, a={a}"
                assert s_shift >= 0
                is_lower = (u + v) == n
                both_even = (a % 2 == 0) and (b % 2 == 0)
                assert is_lower == both_even, f"Row parity mismatch at n={n}, a={a}"
                assert is_lower or (u + v) == n + 1
                if is_lower:
                    lower_row_pairs += 1
            elif n <= max_non_div_n:
                non_div_cells += 1
                b_f = Fraction(n, a)
                k_f = b_f - a
                r_minus = Fraction(n - 1) - k_f
                r_plus = Fraction(n - 1) + k_f
                u, v = staircase_point_exact(n, r_minus)
                u2, v2 = staircase_point_exact(n, r_plus)
                assert u == v2 and v == u2
                assert v - u == k_f
                s_shift = u - a
                assert s_shift == v - b_f
                assert s_shift > 0, f"Expected strictly positive integer-layer shift at n={n}, a={a}"

        c_count = len(pairs)
        min_outer_r2: Fraction | None = None
        max_internal_r2: Fraction | None = None

        for i in range(c_count):
            ai, _, ki = pairs[i]
            for j in range(i + 1, c_count):
                aj, _, kj = pairs[j]
                _, r2 = diagonal_circle_cartesian(Fraction(n), Fraction(ai), Fraction(aj))
                expected_2r2 = Fraction(4 * n + ki * ki + kj * kj)
                assert 2 * r2 == expected_2r2
                total_circles += 1
                if i == 0:
                    if min_outer_r2 is None or r2 < min_outer_r2:
                        min_outer_r2 = r2
                else:
                    if max_internal_r2 is None or r2 > max_internal_r2:
                        max_internal_r2 = r2

        if c_count >= 3:
            assert min_outer_r2 is not None and max_internal_r2 is not None
            outer_sep_checked += 1
            if not (min_outer_r2 > max_internal_r2):
                outer_sep_violations += 1

    # Acceptance witnesses (n = 20, a = 3; n = 21, a = 3; n = 1, 4, 6, 12, 19, 36)
    u20_3, v20_3 = staircase_point_exact(20, Fraction(46, 3))
    assert (u20_3, v20_3) == (Fraction(25, 3), Fraction(12))
    assert u20_3 - 3 == Fraction(16, 3)

    # Finding 1: Adversarial counterexample for non-integer real a in (1, a_*(n))
    n_ce = 4
    a_ce = Fraction(6, 5)
    b_ce = Fraction(n_ce) / a_ce  # 10/3
    k_ce = b_ce - a_ce  # 32/15
    r_ce = Fraction(n_ce - 1) - k_ce  # 13/15
    u_ce, v_ce = staircase_point_exact(n_ce, r_ce)  # (1, 47/15)
    s_ce = u_ce - a_ce  # -1/5 < 0
    assert s_ce == Fraction(-1, 5) and s_ce < 0
    a_star_4 = (2 - 4 + math.sqrt(4 * 4 + 4)) / 2  # sqrt(5) - 1 ≈ 1.236068

    # Finding 2: Minimal n with reduced phase mod 360° collision (separated by helix height)
    first_mod360_collision: dict[str, Any] | None = None
    for n in range(1, 50):
        root = math.isqrt(n)
        by_mod4: dict[int, list[tuple[int, int, int]]] = {}
        for a in range(1, root + 1):
            if n % a == 0:
                b = n // a
                k = b - a
                by_mod4.setdefault(k % 4, []).append((a, b, k))
        for rem, group in by_mod4.items():
            if len(group) >= 2:
                first_mod360_collision = {
                    "n": n,
                    "phase_mod_360_deg": 90 * rem,
                    "pairs": [
                        {"a": a, "b": b, "k": k, "delta_z": str(Fraction(k, 4))}
                        for a, b, k in group
                    ],
                }
                break
        if first_mod360_collision is not None:
            break
    assert first_mod360_collision is not None and first_mod360_collision["n"] == 6

    return {
        "range_divisors": [1, max_n],
        "range_non_divisors": [1, max_non_div_n],
        "canonical_pairs_verified": total_pairs,
        "lower_row_pairs_verified": lower_row_pairs,
        "real_circles_verified": total_circles,
        "non_divisor_cells_verified": non_div_cells,
        "outer_circle_strict_separation_checked": outer_sep_checked,
        "outer_circle_strict_separation_violations": outer_sep_violations,
        "n20_a3_witness": {
            "b": "20/3",
            "k": "11/3",
            "r_minus": "46/3",
            "transported_A": [str(u20_3), str(v20_3)],
            "shift": str(u20_3 - 3),
        },
        "finding_1_non_integer_negative_shift": {
            "n": n_ce,
            "a": str(a_ce),
            "b": str(b_ce),
            "k": str(k_ce),
            "r_minus": str(r_ce),
            "V_r_minus": [str(u_ce), str(v_ce)],
            "shift": str(s_ce),
            "a_star_threshold_n4": round(a_star_4, 10),
        },
        "finding_2_minimal_mod360_collision": first_mod360_collision,
    }


def audit_issue_88(max_x: int = 500) -> dict[str, Any]:
    unit_step_checks = 0
    lcm_step_checks = 0
    moment_cutoffs_checked = 0

    for x in range(4, max_x + 1):
        m = math.isqrt(x)
        if m < 2:
            continue
        q_sum = Fraction(0)
        q1_sum = Fraction(1)
        for a in range(1, m + 1):
            for b in range(a + 1, m + 1):
                _, f0 = diagonal_circle_cartesian(Fraction(x), Fraction(a), Fraction(b))
                _, f1 = diagonal_circle_cartesian(Fraction(x + 1), Fraction(a), Fraction(b))
                _, f2 = diagonal_circle_cartesian(Fraction(x + 2), Fraction(a), Fraction(b))
                q_unit = f2 - 2 * f1 + f0
                expected_q = Fraction(1, a * a) + Fraction(1, b * b)
                assert q_unit == expected_q
                unit_step_checks += 1
                q_sum += q_unit
                if a == 1:
                    q1_sum += q_unit - 1

                h_lcm = math.lcm(a, b)
                if x % h_lcm == 0:
                    _, g1 = diagonal_circle_cartesian(Fraction(x + h_lcm), Fraction(a), Fraction(b))
                    _, g2 = diagonal_circle_cartesian(Fraction(x + 2 * h_lcm), Fraction(a), Fraction(b))
                    q_lcm = (g2 - 2 * g1 + f0) / Fraction(h_lcm * h_lcm)
                    assert q_lcm == expected_q
                    lcm_step_checks += 1

        harmonic2 = sum(Fraction(1, a * a) for a in range(1, m + 1))
        assert q_sum / Fraction(m - 1) == harmonic2
        assert q1_sum == harmonic2
        zeta2 = math.pi * math.pi / 6.0
        tail = zeta2 - float(harmonic2)
        assert 1.0 / (m + 1) < tail < 1.0 / m
        moment_cutoffs_checked += 1

    # Finding 4A: Sorted-rank counterexample at x = 16, 20, 24 (h = 4, fixed m = 4)
    _, r16 = diagonal_circle_cartesian(Fraction(16), Fraction(2), Fraction(4))
    _, r20 = diagonal_circle_cartesian(Fraction(20), Fraction(2), Fraction(4))
    _, r24_fixed = diagonal_circle_cartesian(Fraction(24), Fraction(2), Fraction(4))
    _, r24_smallest = diagonal_circle_cartesian(Fraction(24), Fraction(3), Fraction(4))
    q_fixed = (r24_fixed - 2 * r20 + r16) / 16
    q_rank = (r24_smallest - 2 * r20 + r16) / 16
    assert q_fixed == Fraction(5, 16)
    assert q_rank == Fraction(-65, 32)

    # Finding 4B: Divisibility-masked sum asymptotic decay O(ln m / m) -> 0
    masked_profile = []
    for m_val in [4, 10, 25, 50, 100]:
        raw = Fraction(0)
        for a in range(1, m_val + 1):
            for b in range(a + 1, m_val + 1):
                raw += (Fraction(1, a * a) + Fraction(1, b * b)) / math.lcm(a, b)
        normalized = float(raw) / (m_val - 1)
        masked_profile.append(
            {
                "m": m_val,
                "unnormalized_sum": round(float(raw), 8),
                "divided_by_m_minus_1": round(normalized, 8),
                "H_m_2": round(sum(1.0 / (a * a) for a in range(1, m_val + 1)), 8),
            }
        )

    return {
        "range_x": [4, max_x],
        "unit_step_pair_checks": unit_step_checks,
        "integer_only_lcm_checks": lcm_step_checks,
        "moment_cutoffs_verified": moment_cutoffs_checked,
        "m4_exact_harmonic2": str(sum(Fraction(1, a * a) for a in range(1, 5))),
        "finding_4a_rank_swap_counterexample": {
            "xs": [16, 20, 24],
            "step": 4,
            "fixed_pair": [2, 4],
            "swapped_pair_at_24": [3, 4],
            "R2_fixed": [str(r16), str(r20), str(r24_fixed)],
            "R2_smallest_integer": [str(r16), str(r20), str(r24_smallest)],
            "Q_fixed": str(q_fixed),
            "Q_rank_swapped": str(q_rank),
        },
        "finding_4b_divisibility_mask_decay": masked_profile,
    }


def main() -> None:
    report = {
        "experiment": "qst0004_staircase_helix_r2",
        "linked_issues": [87, 88],
        "linked_inbox": ["INB-0051", "INB-0052"],
        "issue_87_audit": audit_issue_87(),
        "issue_88_audit": audit_issue_88(),
    }
    out_path = Path(__file__).resolve().parents[1] / "results" / "qst0004_staircase_helix_r2.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"Wrote exact audit results to {out_path}")
    print(
        f"Issue #87: {report['issue_87_audit']['canonical_pairs_verified']} pairs, "
        f"{report['issue_87_audit']['real_circles_verified']} circles, "
        f"{report['issue_87_audit']['outer_circle_strict_separation_violations']} separation violations."
    )
    print(
        f"Issue #88: {report['issue_88_audit']['unit_step_pair_checks']} unit checks, "
        f"{report['issue_88_audit']['integer_only_lcm_checks']} lcm checks, "
        f"rank-swap Q = {report['issue_88_audit']['finding_4a_rank_swap_counterexample']['Q_rank_swapped']}."
    )


if __name__ == "__main__":
    main()
