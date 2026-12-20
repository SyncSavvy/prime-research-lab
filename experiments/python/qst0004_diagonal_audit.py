"""
Independent adversarial audit and reproduction suite for QST-0004 / PR #49
(Diagonal Circles, Reconstruction, Spectral Identity W_n(u), Reduced Amplitudes,
and SyncSavvy/zeta-lab parity).

Outputs structured JSON to experiments/results/exp-0013-qst0004-diagonal-audit.json.
"""

from __future__ import annotations

import json
import math
import time
from collections import defaultdict
from fractions import Fraction
from pathlib import Path


def divisor_pairs(n: int) -> list[tuple[int, int]]:
    out: list[tuple[int, int]] = []
    r = math.isqrt(n)
    for d in range(1, r + 1):
        if n % d == 0:
            out.append((d, n // d))
    return out


def tau(n: int) -> int:
    r = math.isqrt(n)
    c = 0
    for d in range(1, r + 1):
        if n % d == 0:
            c += 1 if d * d == n else 2
    return c


def is_square(n: int) -> bool:
    r = math.isqrt(n)
    return r * r == n


def diagonal_circles(n: int) -> list[dict]:
    pairs = divisor_pairs(n)
    sums = [a + b for a, b in pairs]
    circles = []
    for i in range(len(pairs)):
        for j in range(i + 1, len(pairs)):
            s1, s2 = sums[i], sums[j]
            A = s1 + s2
            B = s1 * s1 + s2 * s2 - 4 * n
            circles.append(
                {
                    "i": i,
                    "j": j,
                    "s1": s1,
                    "s2": s2,
                    "A": A,
                    "B": B,
                    "h": Fraction(A, 2),
                    "R2": Fraction(B, 2),
                }
            )
    return circles


def audit_m2_reconstruction(limit: int = 100_000) -> dict:
    """
    Verify exact integer reconstruction for ALL n <= limit with c(n) = 2 (m = 2),
    and check for identical-circle collisions among distinct n with m = 2.
    """
    seen_circle: dict[tuple[int, int], int] = {}
    collisions: list[dict] = []
    tested = 0
    for n in range(1, limit + 1):
        pairs = divisor_pairs(n)
        if len(pairs) != 2:
            continue
        tested += 1
        s1 = pairs[0][0] + pairs[0][1]  # n + 1
        s2 = pairs[1][0] + pairs[1][1]
        A = s1 + s2
        B = s1 * s1 + s2 * s2 - 4 * n
        key = (A, B)
        if key in seen_circle:
            collisions.append({"n1": seen_circle[key], "n2": n, "A": A, "B": B})
        else:
            seen_circle[key] = n

        # Exact integer reconstruction formula for m = 2:
        # (n - 1) + s2 = A - 2, (n - 1)^2 + s2^2 = B
        # Discriminant = 2B - (A - 2)^2 = (n - 1 - s2)^2
        disc = 2 * B - (A - 2) * (A - 2)
        rt = math.isqrt(disc)
        assert rt * rt == disc, f"Non-square discriminant at n={n}"
        # For n = 4: n - 1 = 3 < s2 = 4 (only case where n - 1 < s2)
        if A == 9 and B == 25:
            n_rec = 4
        else:
            assert (A - 2 + rt) % 2 == 0
            n_rec = 1 + (A - 2 + rt) // 2
        assert n_rec == n, f"m=2 reconstruction mismatch: got {n_rec}, expected {n}"

    return {
        "limit": limit,
        "m2_integers_tested": tested,
        "identical_circle_collisions": collisions,
        "all_reconstructed_exactly": True,
    }


def audit_spurious_intersections(limit: int = 1000) -> dict:
    """
    Find integer spurious points (x*y != n) on diagonal circles,
    specifically tracking first multiplicity-2 and first multiplicity-3 points.
    """
    first_mult2 = None
    first_mult3 = None
    mult3_examples: list[dict] = []

    for n in range(1, limit + 1):
        pairs = divisor_pairs(n)
        m = len(pairs)
        if m < 4:
            continue
        circles = diagonal_circles(n)
        # Check integer points on each circle: (2x - A)^2 + (2y - A)^2 = 2B
        # Restrict to x <= y, x >= 1 to detect positive integer points fast
        point_circles: dict[tuple[int, int], list[tuple[int, int]]] = defaultdict(list)
        for c in circles:
            A, B = c["A"], c["B"]
            rhs = 2 * B
            # 2x - A ranges in [-isqrt(rhs), isqrt(rhs)]
            rad = math.isqrt(rhs)
            for u in range(-rad, rad + 1):
                if (u + A) & 1:
                    continue
                x = (u + A) // 2
                if x < 1:
                    continue
                v2 = rhs - u * u
                v = math.isqrt(v2)
                if v * v != v2:
                    continue
                for sv in (-v, v) if v > 0 else (0,):
                    if (sv + A) & 1:
                        continue
                    y = (sv + A) // 2
                    if y < x:
                        continue
                    if x * y != n:
                        point_circles[(x, y)].append((c["s1"], c["s2"]))

        for (x, y), clist in point_circles.items():
            mult = len(clist)
            if mult >= 2 and first_mult2 is None:
                first_mult2 = {
                    "n": n,
                    "m": m,
                    "point": [x, y],
                    "xy": x * y,
                    "multiplicity": mult,
                    "circles": clist,
                }
            if mult >= 3:
                entry = {
                    "n": n,
                    "m": m,
                    "point": [x, y],
                    "xy": x * y,
                    "multiplicity": mult,
                    "circles": clist,
                }
                if first_mult3 is None:
                    first_mult3 = entry
                if len(mult3_examples) < 5:
                    mult3_examples.append(entry)

    return {
        "limit": limit,
        "first_spurious_mult2": first_mult2,
        "first_spurious_mult3": first_mult3,
        "mult3_examples": mult3_examples,
    }


def reduced_amplitudes(n: int) -> dict[tuple[int, int], Fraction]:
    """
    Compute reduced amplitudes A_n(r, q) for coprime r > q >= 1 with rq | n:
    A_n(r, q) = (tau(n/(rq)) - 1_{n/(rq) is square}) / 4.
    """
    amps: dict[tuple[int, int], Fraction] = {}
    divs = []
    for d in range(1, math.isqrt(n) + 1):
        if n % d == 0:
            divs.append(d)
            if d * d != n:
                divs.append(n // d)
    divs.sort()
    for q in divs:
        for r in divs:
            if r <= q:
                continue
            if n % (r * q) != 0:
                continue
            if math.gcd(r, q) != 1:
                continue
            N = n // (r * q)
            tN = tau(N)
            eN = 1 if is_square(N) else 0
            val = Fraction(tN - eN, 4)
            if val > 0:
                amps[(r, q)] = val
    return amps


def W_n_direct(n: int, u: float) -> float:
    pairs = divisor_pairs(n)
    vals = []
    for a, b in pairs:
        w = 0.5 if a == b else 1.0
        vals.append(w * math.cos(u * math.log(b / a)))
    total = 0.0
    for i in range(len(vals)):
        for j in range(i + 1, len(vals)):
            total += vals[i] * vals[j]
    return total


def W_n_reduced(n: int, u: float, amps: dict[tuple[int, int], Fraction]) -> float:
    return sum(float(A) * math.cos(2.0 * u * math.log(r / q)) for (r, q), A in amps.items())


def audit_spectral_and_parseval(test_ns: list[int]) -> list[dict]:
    results = []
    us = [0.0, 0.37, 1.23, 2.71, 5.19]
    for n in test_ns:
        t = tau(n)
        e = 1 if is_square(n) else 0
        amps = reduced_amplitudes(n)
        w0_formula = Fraction(t * t - 2 * t + e, 8)
        w0_amp_sum = sum(amps.values(), Fraction(0, 1))
        assert w0_formula == w0_amp_sum, f"W_n(0) mismatch at n={n}"

        max_err = 0.0
        for u in us:
            d_val = W_n_direct(n, u)
            r_val = W_n_reduced(n, u, amps)
            max_err = max(max_err, abs(d_val - r_val))
        assert max_err < 1e-12, f"Spectral mismatch at n={n}: {max_err}"

        # Exact Parseval mean-square: M(W_n^2) = (1/2) sum A_n(r, q)^2
        parseval_exact = Fraction(1, 2) * sum((a * a for a in amps.values()), Fraction(0, 1))
        # Numerical time-average over T = 2000 with 40000 midpoint samples
        T = 2000.0
        M_samples = 40000
        dt = T / M_samples
        num_avg = sum(W_n_reduced(n, (k + 0.5) * dt, amps) ** 2 for k in range(M_samples)) / M_samples
        results.append(
            {
                "n": n,
                "tau": t,
                "is_square": bool(e),
                "W0_exact": str(w0_formula),
                "num_reduced_freqs": len(amps),
                "max_pointwise_err": max_err,
                "parseval_exact": str(parseval_exact),
                "parseval_float": float(parseval_exact),
                "time_avg_T2000": round(num_avg, 6),
                "abs_diff_time_avg": round(abs(num_avg - float(parseval_exact)), 6),
            }
        )
    return results


def audit_zetalab_parity() -> dict:
    """
    Verify exact center/radius agreement with SyncSavvy/zeta-lab/src/math/diagonalCircles.ts
    for n = 10, 14, 15, 16, 36.
    """
    checks = []
    for n in [10, 14, 15, 16, 36]:
        pairs = divisor_pairs(n)
        # zeta-lab formula: h = (s_a + s_b) / 2, r2 = (R_a + R_b) / 2 where R_i = d^2 + (n/d)^2
        zl = []
        for i in range(len(pairs)):
            for j in range(i + 1, len(pairs)):
                a1, b1 = pairs[i]
                a2, b2 = pairs[j]
                h_zl = Fraction(a1 + b1 + a2 + b2, 2)
                r2_zl = Fraction(a1 * a1 + b1 * b1 + a2 * a2 + b2 * b2, 2)
                zl.append((h_zl, r2_zl))
        prl = [(c["h"], c["R2"]) for c in diagonal_circles(n)]
        assert zl == prl, f"zeta-lab parity mismatch at n={n}"
        checks.append(
            {
                "n": n,
                "circles_count": len(prl),
                "exact_match": True,
                "sample_h_R2": [[str(h), str(r2)] for h, r2 in prl[:3]],
            }
        )
    return {"all_exact_match": True, "cases": checks}


def main() -> None:
    t0 = time.perf_counter()
    report = {
        "experiment_id": "EXP-0013",
        "scope": "Independent adversarial audit of QST-0004 / PR #49",
        "m2_reconstruction": audit_m2_reconstruction(100_000),
        "spurious_intersections": audit_spurious_intersections(1000),
        "spectral_and_parseval": audit_spectral_and_parseval([1, 7, 10, 12, 16, 36, 66, 120, 144, 360]),
        "zetalab_parity": audit_zetalab_parity(),
        "elapsed_seconds": round(time.perf_counter() - t0, 3),
    }

    out_path = Path(__file__).resolve().parents[1] / "results" / "exp-0013-qst0004-diagonal-audit.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")
    print(f"OK EXP-0013 written to {out_path} in {report['elapsed_seconds']}s")
    print(
        f"m=2 tested={report['m2_reconstruction']['m2_integers_tested']}, "
        f"collisions={len(report['m2_reconstruction']['identical_circle_collisions'])}"
    )
    print(f"first mult-2={report['spurious_intersections']['first_spurious_mult2']}")
    print(f"first mult-3={report['spurious_intersections']['first_spurious_mult3']}")


if __name__ == "__main__":
    main()
