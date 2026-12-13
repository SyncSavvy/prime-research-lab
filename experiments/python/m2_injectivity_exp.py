#!/usr/bin/env python3
"""
Prime Research Lab — EXP-0005: Exact M_2(n) Injectivity Search (1 <= n <= 2,000,000),
M_1(n) Collision Analysis, and Numerical Cross-Checks for THM-0011 / THM-0012.

Reproduces the C++ __uint128_t experiment reported in GitHub Issue #11 (comment 7664319129)
using 100% exact arbitrary-precision Python `int` arithmetic:
  1. Computes exact M_2(n) = sum_{1 <= a <= b, ab = n} (a^2 + b^2)^2 for all 1 <= n <= 2,000,000
     and counts adjacent collisions after sorting by M_2(n) (domain includes n = 1).
     IMPORTANT: Zero collisions up to N = 2,000,000 is finite empirical evidence ONLY;
     injectivity of M_2 remains an OPEN research question (QST-0005), NOT a theorem.
  2. Finds exact M_1(n) collisions for 1 <= n <= 5,000, confirming the minimal witness
     M_1(215) = M_1(217) = 48,100 and its separation under M_2.
  3. Cross-checks the prime-jump optimality ratio (THM-0011) and smoothed k = 1 Mellin
     expansion (THM-0012) numerically (explicitly marked approximate).
"""

from __future__ import annotations

import json
import math
import platform
import time
from collections import defaultdict
from pathlib import Path


def compute_m2_table(n_max: int) -> list[int]:
    m2 = [0] * (n_max + 1)
    lim = math.isqrt(n_max)
    for a in range(1, lim + 1):
        a2 = a * a
        b_max = n_max // a
        for b in range(a, b_max + 1):
            q = a2 + b * b
            m2[a * b] += q * q
    return m2


def find_m1_collisions(n_max: int) -> dict[str, object]:
    m1 = [0] * (n_max + 1)
    lim = math.isqrt(n_max)
    for a in range(1, lim + 1):
        a2 = a * a
        b_max = n_max // a
        for b in range(a, b_max + 1):
            m1[a * b] += a2 + b * b

    buckets: dict[int, list[int]] = defaultdict(list)
    for n in range(1, n_max + 1):
        buckets[m1[n]].append(n)

    collisions = [
        {"value": val, "ns": ns}
        for val, ns in sorted(buckets.items())
        if len(ns) > 1
    ]
    return {
        "nMax": n_max,
        "collisionBucketsCount": len(collisions),
        "firstFiveCollisions": collisions[:5],
        "witness_215_217": {
            "M1_215": m1[215],
            "M1_217": m1[217],
            "equal": m1[215] == m1[217],
        },
    }


def smoothed_m1_mellin_checks() -> list[dict[str, float]]:
    # Finite numerical cross-check of THM-0012:
    # sum_{n>=1} M_1(n) e^{-n/X} = 2*zeta(3)*X^3 + (sqrt(pi)/4)*X^(3/2) - X/12 + 1/(1440*X) + O(X^(-5/2))
    # Truncate at N = 40 * X (where e^{-40} < 5e-18)
    zeta3 = 1.2020569031595942854
    gamma_3_2_half = math.sqrt(math.pi) / 4.0

    results: list[dict[str, float]] = []
    for X in (50, 100, 200):
        n_cut = 40 * X
        m1 = [0] * (n_cut + 1)
        lim = math.isqrt(n_cut)
        for a in range(1, lim + 1):
            a2 = a * a
            for b in range(a, n_cut // a + 1):
                m1[a * b] += a2 + b * b
        lhs = sum(m1[n] * math.exp(-n / X) for n in range(1, n_cut + 1))
        rhs = (
            2.0 * zeta3 * (X ** 3)
            + gamma_3_2_half * (X ** 1.5)
            - X / 12.0
            + 1.0 / (1440.0 * X)
        )
        err = abs(lhs - rhs)
        results.append({
            "X": X,
            "truncationN": n_cut,
            "lhs": lhs,
            "rhs": rhs,
            "absError": err,
            "scaledErrTimesX25": err * (X ** 2.5),
        })
    return results


def main() -> None:
    t0 = time.perf_counter()
    n_max = 2_000_000
    m2 = compute_m2_table(n_max)

    # Verify M_2 values for witness pair (215, 217)
    m2_215 = m2[215]
    m2_217 = m2[217]

    # Sort values (exact int) to count adjacent collisions across all 1 <= n <= N
    sorted_vals = sorted(m2[1:])
    collisions_adjacent = 0
    for i in range(1, len(sorted_vals)):
        if sorted_vals[i] == sorted_vals[i - 1]:
            collisions_adjacent += 1
    elapsed_s = round(time.perf_counter() - t0, 3)

    m1_report = find_m1_collisions(5000)
    mellin_checks = smoothed_m1_mellin_checks()

    report = {
        "experimentId": "EXP-0005",
        "sourceIssue": "https://github.com/SyncSavvy/prime-research-lab/issues/11#issuecomment-7664319129",
        "pythonVersion": platform.python_version(),
        "exactArithmetic": True,
        "domain": [1, n_max],
        "includesOne": True,
        "nMax": n_max,
        "collisionsAdjacentM2": collisions_adjacent,
        "elapsedSeconds": elapsed_s,
        "epistemicStatus": "Evidência computacional finita; NÃO demonstra injetividade universal de M_2 (QST-0005 permanece OPEN).",
        "witnessM1CollisionSeparatedByM2": {
            "n1": 215,
            "n2": 217,
            "M1_215": m1_report["witness_215_217"]["M1_215"],
            "M1_217": m1_report["witness_215_217"]["M1_217"],
            "M2_215": m2_215,
            "M2_217": m2_217,
            "M2_equal": m2_215 == m2_217,
        },
        "m1CollisionsSummary": m1_report,
        "mellinK1NumericalChecks": mellin_checks,
    }

    out_path = Path(__file__).resolve().parent.parent / "results" / "exp-0005-m2-injectivity.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2) + "\n", encoding="utf-8")

    print(json.dumps(report, indent=2))
    assert collisions_adjacent == 0
    assert m1_report["witness_215_217"]["equal"] is True
    assert m2_215 == 2140354952
    assert m2_217 == 2218488200
    assert m2_215 != m2_217


if __name__ == "__main__":
    main()
