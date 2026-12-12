#!/usr/bin/env python3
"""
EXP-0002: Exact Integer Experiment on Divisor Geometry c(n), k^2 - h^2 = 4n,
Primality Filter floor(1/c(n)) (n=1 edge case), and Dirichlet Series Convergence.

Epistemic note:
  - Exact integer checks over 1 <= n <= N verify finite consistency and detect
    boundary cases (such as n = 1).
  - Dirichlet series comparisons use truncated partial sums (numerical approximation,
    NOT a formal proof of THM-0004).
"""

from __future__ import annotations

import json
import math
from datetime import datetime, timezone
from pathlib import Path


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


def divisor_pairs(n: int) -> list[tuple[int, int]]:
    pairs: list[tuple[int, int]] = []
    root = math.isqrt(n)
    for d in range(1, root + 1):
        if n % d == 0:
            pairs.append((d, n // d))
    return pairs


def run_experiment(max_n: int = 10_000) -> dict:
    tau_identity_ok = True
    primality_ge2_ok = True
    fermat_bijection_ok = True
    edge_case_n1_triggered = False

    for n in range(1, max_n + 1):
        pairs = divisor_pairs(n)
        root = math.isqrt(n)
        is_sq = root * root == n
        tau_n = 2 * len(pairs) - (1 if is_sq else 0)
        c_n = (tau_n + 1) // 2

        if c_n != len(pairs) or c_n != (tau_n + (1 if is_sq else 0)) // 2:
            tau_identity_ok = False

        filt = 1 // c_n
        if n == 1:
            edge_case_n1_triggered = (filt == 1 and not is_prime(1))
        else:
            if (filt == 1) != is_prime(n):
                primality_ge2_ok = False

        # Verify LEM-0003 for every divisor pair
        for d, q in pairs:
            k = q + d
            h = q - d
            if not (k > 0 and h >= 0 and (k - h) % 2 == 0 and k * k - h * h == 4 * n):
                fermat_bijection_ok = False
            if k * k + h * h != 2 * (d * d + q * q):
                fermat_bijection_ok = False

    # Numerical check of THM-0004 for Re(s) > 1 using truncated partial sums
    dirichlet_checks = []
    exact_zeta = {
        2: (math.pi ** 2) / 6.0,
        4: (math.pi ** 4) / 90.0,
        6: (math.pi ** 6) / 945.0,
        8: (math.pi ** 8) / 9450.0,
    }
    for s in [2, 3, 4]:
        lhs_partial = 0.0
        zeta_s_partial = 0.0
        zeta_2s_partial = 0.0
        for n in range(1, max_n + 1):
            c_n = len(divisor_pairs(n))
            lhs_partial += c_n / (n ** s)
            zeta_s_partial += 1.0 / (n ** s)
            zeta_2s_partial += 1.0 / (n ** (2 * s))

        rhs_partial = 0.5 * (zeta_s_partial ** 2 + zeta_2s_partial)
        entry = {
            "s": s,
            "N": max_n,
            "lhsPartialSum": round(lhs_partial, 10),
            "rhsFromPartialZeta": round(rhs_partial, 10),
            "absDiffPartial": abs(lhs_partial - rhs_partial),
        }
        if s in exact_zeta and (2 * s) in exact_zeta:
            rhs_exact = 0.5 * (exact_zeta[s] ** 2 + exact_zeta[2 * s])
            entry["rhsExactClosedForm"] = round(rhs_exact, 10)
            entry["absDiffExact"] = abs(lhs_partial - rhs_exact)
        dirichlet_checks.append(entry)

    return {
        "experimentId": "EXP-0002",
        "domainBound": f"1 <= n <= {max_n} (inteiros exatos)",
        "epistemicNote": "Verificacao finita exata + somas parciais truncadas (aproximacao numerica, nao prova formal).",
        "tauIdentityOk": tau_identity_ok,
        "primalityForNGe2Ok": primality_ge2_ok,
        "edgeCaseN1TriggeredInFloorInvC": edge_case_n1_triggered,
        "fermatBijectionOk": fermat_bijection_ok,
        "dirichletPartialChecks": dirichlet_checks,
        "generatedAt": datetime.now(timezone.utc).isoformat(),
    }


def main() -> None:
    res = run_experiment(10_000)
    out_path = Path(__file__).resolve().parents[1] / "results" / "exp-0002-divisor-dirichlet.json"
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(res, indent=2) + "\n", encoding="utf-8")
    print(f"[OK] EXP-0002 concluido (N=10000). Resultado salvo em {out_path}")


if __name__ == "__main__":
    main()
