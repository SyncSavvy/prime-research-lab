#!/usr/bin/env python3
"""
Prime Research Lab — EXP-0007: Independent Exact Reproduction & Stress Test of
Issue #22 (QST-0005) — Congruential Obstructions for Prime–Composite Collisions of M_2.

Performs 100% exact arbitrary-precision Python `int` verification of:
  1. Lemma A (odd n): M_2(n) ≡ 4*c(n) (mod 32) for ALL odd 1 <= n <= N,
     sharpness witness against mod 64, and edge-case counterexample showing
     that the prime-power corollary `n = q^e => e ≡ 0 or 1 (mod 16)` requires
     `q` to be an odd PRIME (not merely an odd integer: witness q = 1155, e = 2).
  2. Lemma B (even n = 2^v * m, m odd, v >= 1):
     - Exact count of mixed-parity unordered divisor pairs == tau(m);
     - M_2(n) ≡ 9*tau(m) (mod 16) when v = 1, and M_2(n) ≡ tau(m) (mod 16) when v >= 2,
       for ALL even 2 <= n <= N (including n = 2);
     - Sharpness witness against mod 32 (n = 8: M_2(8) = 4625 ≡ 17 != 1 mod 32).
  3. Exact prime–composite collision search M_2(n) = (1 + p^2)^2 with NO upper bound
     on p (testing isqrt(M_2(n)) and isqrt(r - 1) + exact primality) for N = 100,000
     (reproducing Issue #22 / comment 7672575555) and extended check N = 500,000.
  4. Epistemic notice: finite absence of collisions does NOT prove QST-0005;
     QST-0005 remains strictly OPEN.
"""

from __future__ import annotations

import json
import math
import platform
import time
from pathlib import Path


def is_prime_exact(n: int) -> bool:
    if n < 2:
        return False
    if n in (2, 3):
        return True
    if n % 2 == 0 or n % 3 == 0:
        return False
    i = 5
    lim = math.isqrt(n)
    while i <= lim:
        if n % i == 0 or n % (i + 2) == 0:
            return False
        i += 6
    return True


def prime_sieve(n_max: int) -> bytearray:
    sieve = bytearray(b"\x01") * (n_max + 1)
    if n_max >= 0:
        sieve[0] = 0
    if n_max >= 1:
        sieve[1] = 0
    lim = math.isqrt(n_max)
    for p in range(2, lim + 1):
        if sieve[p]:
            sieve[p * p : n_max + 1 : p] = b"\x00" * (((n_max - p * p) // p) + 1)
    return sieve


def compute_tables(n_max: int) -> tuple[list[int], list[int], list[int], list[int]]:
    """
    Returns exact arrays indexed 0..n_max:
      - m2[n] = M_2(n) = sum_{ab=n, a<=b} (a^2 + b^2)^2
      - c[n]  = c(n)   = number of unordered divisor pairs
      - tau[n] = tau(n) = number of positive divisors
      - mixed[n] = number of unordered divisor pairs of distinct parities
    """
    m2 = [0] * (n_max + 1)
    c = [0] * (n_max + 1)
    tau = [0] * (n_max + 1)
    mixed = [0] * (n_max + 1)

    lim = math.isqrt(n_max)
    for a in range(1, lim + 1):
        a2 = a * a
        a_par = a & 1
        b_max = n_max // a
        for b in range(a, b_max + 1):
            n = a * b
            q = a2 + b * b
            m2[n] += q * q
            c[n] += 1
            tau[n] += 1 if a == b else 2
            if a_par != (b & 1):
                mixed[n] += 1

    return m2, c, tau, mixed


def run_range_audit(n_max: int) -> dict[str, object]:
    t0 = time.perf_counter()
    sieve = prime_sieve(n_max)
    m2, c, tau, mixed = compute_tables(n_max)

    primes_count = sum(sieve[2 : n_max + 1])
    total_composites = 0
    odd_composites = 0
    even_composites = 0

    lemma_a_violations = 0
    lemma_b_mixed_count_violations = 0
    lemma_b_congruence_violations = 0

    odd_candidates: list[int] = []
    even_candidates: list[int] = []
    perfect_square_m2_composites: list[dict[str, int]] = []
    prime_composite_collisions: list[dict[str, int]] = []

    # Check ALL integers 1..n_max for universal congruences
    for n in range(1, n_max + 1):
        if n & 1:
            if (m2[n] % 32) != ((4 * c[n]) % 32):
                lemma_a_violations += 1
        else:
            # Factor n = 2^v * m, m odd
            v = (n & -n).bit_length() - 1
            m = n >> v
            if mixed[n] != tau[m]:
                lemma_b_mixed_count_violations += 1
            expected = (9 * tau[m]) % 16 if v == 1 else (tau[m] % 16)
            if (m2[n] % 16) != expected:
                lemma_b_congruence_violations += 1

    # Check ALL composites 4..n_max for filter survival & prime–composite collisions
    for n in range(4, n_max + 1):
        if sieve[n]:
            continue
        total_composites += 1

        if n & 1:
            odd_composites += 1
            if c[n] % 8 == 1:
                odd_candidates.append(n)
        else:
            even_composites += 1
            v = (n & -n).bit_length() - 1
            m = n >> v
            if tau[m] % 16 == 4:
                even_candidates.append(n)

        val = m2[n]
        r = math.isqrt(val)
        if r * r == val:
            perfect_square_m2_composites.append({"n": n, "r": r, "M2_n": val})
            if r >= 2:
                p = math.isqrt(r - 1)
                if p * p == r - 1 and is_prime_exact(p):
                    prime_composite_collisions.append({"n": n, "p": p, "M2": val})

    total_candidates = len(odd_candidates) + len(even_candidates)
    eliminated = total_composites - total_candidates
    elimination_pct = round((eliminated / total_composites) * 100.0, 6)
    elapsed_s = round(time.perf_counter() - t0, 3)

    return {
        "nMax": n_max,
        "primesCount": primes_count,
        "totalComposites": total_composites,
        "oddComposites": odd_composites,
        "evenComposites": even_composites,
        "lemmaAViolationsAllOdd": lemma_a_violations,
        "lemmaBMixedPairCountViolationsAllEven": lemma_b_mixed_count_violations,
        "lemmaBCongruenceViolationsAllEven": lemma_b_congruence_violations,
        "oddCandidatesPassingFilter": len(odd_candidates),
        "evenCandidatesPassingFilter": len(even_candidates),
        "totalCandidatesPassingFilters": total_candidates,
        "eliminatedComposites": eliminated,
        "combinedEliminationPercent": elimination_pct,
        "firstTenOddCandidates": odd_candidates[:10],
        "firstTenEvenCandidates": even_candidates[:10],
        "perfectSquareM2CompositesCount": len(perfect_square_m2_composites),
        "perfectSquareM2CompositesSample": perfect_square_m2_composites[:10],
        "primeCompositeCollisionsCount": len(prime_composite_collisions),
        "primeCompositeCollisions": prime_composite_collisions,
        "elapsedSeconds": elapsed_s,
    }


def compute_exact_m2_single(n: int) -> tuple[int, int, int]:
    """Direct exact calculation of (M_2(n), c(n), tau(n)) for a single arbitrary n."""
    m2 = 0
    c = 0
    tau = 0
    lim = math.isqrt(n)
    for a in range(1, lim + 1):
        if n % a == 0:
            b = n // a
            q = a * a + b * b
            m2 += q * q
            c += 1
            tau += 1 if a == b else 2
    return m2, c, tau


def build_edge_case_checks() -> dict[str, object]:
    # 1. n = 1 boundary (neither prime nor composite)
    m2_1, c_1, tau_1 = compute_exact_m2_single(1)

    # 2. n = 2 boundary (only even prime)
    m2_2, c_2, tau_2 = compute_exact_m2_single(2)

    # 3. Sharpness of Lemma A mod 32 vs mod 64: p = 3, and composite odd n = 9, 15
    m2_3, c_3, _ = compute_exact_m2_single(3)
    m2_15, c_15, _ = compute_exact_m2_single(15)

    # 4. Sharpness of Lemma B mod 16 vs mod 32: n = 8 = 2^3 * 1
    m2_8, c_8, _ = compute_exact_m2_single(8)

    # 5. Missing-hypothesis witness for Lemma A corollary `n = q^e`:
    #    If q is odd COMPOSITE (q = 3*5*7*11 = 1155, e = 2), n = q^2 = 1,334,025 has
    #    e = 2 != 0,1 (mod 16), yet tau(n) = 3^4 = 81 and c(n) = 41 ≡ 1 (mod 8)!
    q_comp = 3 * 5 * 7 * 11
    n_comp_sq = q_comp * q_comp
    m2_comp_sq, c_comp_sq, tau_comp_sq = compute_exact_m2_single(n_comp_sq)

    # 6. Smallest composite odd prime power passing Lemma A: 3^16 = 43,046,721
    n_3_16 = 3 ** 16
    m2_3_16, c_3_16, tau_3_16 = compute_exact_m2_single(n_3_16)
    r_3_16 = math.isqrt(m2_3_16)

    return {
        "nEquals1": {
            "n": 1,
            "M2": m2_1,
            "c": c_1,
            "tau": tau_1,
            "satisfiesLemmaAMod32": (m2_1 % 32) == ((4 * c_1) % 32),
            "note": "n = 1 é nem primo nem composto; M_2(1) = 4 < 25 = M_2(2).",
        },
        "nEquals2": {
            "n": 2,
            "M2": m2_2,
            "c": c_2,
            "tau": tau_2,
            "v": 1,
            "m": 1,
            "satisfiesLemmaBMod16": (m2_2 % 16) == 9,
            "note": "p = 2 é o único primo par; M_2(2) = 25 ≡ 9 (mod 16), excluído de colisões com compostos n >= 4 pois M_2(n) > (1+n^2)^2 >= 289.",
        },
        "lemmaASharpnessMod32Not64": {
            "p": 3,
            "M2_3": m2_3,
            "M2_3_mod_32": m2_3 % 32,
            "M2_3_mod_64": m2_3 % 64,
            "four_c_3_mod_64": (4 * c_3) % 64,
            "nComposite": 15,
            "M2_15": m2_15,
            "M2_15_mod_32": m2_15 % 32,
            "M2_15_mod_64": m2_15 % 64,
            "four_c_15_mod_64": (4 * c_15) % 64,
        },
        "lemmaBSharpnessMod16Not32": {
            "n": 8,
            "v": 3,
            "m": 1,
            "M2_8": m2_8,
            "M2_8_mod_16": m2_8 % 16,
            "M2_8_mod_32": m2_8 % 32,
            "tau_m_mod_32": 1,
            "note": "O par ambos-pares (2, 4) contribui (4 + 16)^2 = 400 ≡ 16 (mod 32), logo mod 16 é agudo sem contar pares ambos-pares.",
        },
        "primePowerHypothesisWitness": {
            "q": q_comp,
            "e": 2,
            "n": n_comp_sq,
            "tau_n": tau_comp_sq,
            "c_n": c_comp_sq,
            "c_n_mod_8": c_comp_sq % 8,
            "M2_n_mod_32": m2_comp_sq % 32,
            "e_mod_16": 2,
            "note": "Contraexemplo à omissão da hipótese 'q primo': n = 1155^2 é ímpar composto com e = 2 ≢ 0,1 (mod 16), mas c(n) = 41 ≡ 1 (mod 8) e M_2(n) ≡ 4 (mod 32). O corolário e ≡ 0 ou 1 (mod 16) exige explicitamente que q seja PRIMO ímpar (e >= 2, logo e >= 16).",
        },
        "smallestPassingOddPrimePower": {
            "q": 3,
            "e": 16,
            "n": n_3_16,
            "tau_n": tau_3_16,
            "c_n": c_3_16,
            "c_n_mod_8": c_3_16 % 8,
            "M2_n_mod_32": m2_3_16 % 32,
            "M2_is_perfect_square": (r_3_16 * r_3_16 == m2_3_16),
        },
    }


def main() -> None:
    canonical_100k = run_range_audit(100_000)
    extended_500k = run_range_audit(500_000)
    edge_cases = build_edge_case_checks()

    report = {
        "experimentId": "EXP-0007",
        "sourceIssue": "https://github.com/SyncSavvy/prime-research-lab/issues/22",
        "sourceComment": "https://github.com/SyncSavvy/prime-research-lab/issues/22#issuecomment-7672575555",
        "pythonVersion": platform.python_version(),
        "exactArithmetic": True,
        "pUnbounded": True,
        "epistemicStatus": "Evidência computacional finita reproduzida em aritmética exata; NÃO demonstra ausência geral de colisões nem injetividade de M_2 (QST-0005 permanece estritamente OPEN).",
        "canonicalReproduction100k": canonical_100k,
        "extendedAudit500k": extended_500k,
        "edgeCaseAndSharpnessChecks": edge_cases,
    }

    out_path = (
        Path(__file__).resolve().parent.parent
        / "results"
        / "exp-0007-m2-prime-composite-congruences.json"
    )
    out_path.parent.mkdir(parents=True, exist_ok=True)
    out_path.write_text(json.dumps(report, indent=2, ensure_ascii=False) + "\n", encoding="utf-8")

    # Strict assertions matching Issue #22 reproduction claims
    assert canonical_100k["totalComposites"] == 90_407
    assert canonical_100k["oddComposites"] == 40_408
    assert canonical_100k["evenComposites"] == 49_999
    assert canonical_100k["lemmaAViolationsAllOdd"] == 0
    assert canonical_100k["lemmaBMixedPairCountViolationsAllEven"] == 0
    assert canonical_100k["lemmaBCongruenceViolationsAllEven"] == 0
    assert canonical_100k["oddCandidatesPassingFilter"] == 265
    assert canonical_100k["evenCandidatesPassingFilter"] == 19_083
    assert canonical_100k["primeCompositeCollisionsCount"] == 0

    assert extended_500k["lemmaAViolationsAllOdd"] == 0
    assert extended_500k["lemmaBMixedPairCountViolationsAllEven"] == 0
    assert extended_500k["lemmaBCongruenceViolationsAllEven"] == 0
    assert extended_500k["primeCompositeCollisionsCount"] == 0

    print(json.dumps(report, indent=2, ensure_ascii=False))


if __name__ == "__main__":
    main()
