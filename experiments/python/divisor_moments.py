"""Exact reproducible checks for divisor geometric moments (stdlib only)."""
import json
from fractions import Fraction
from math import comb, isqrt


def pairs(n):
    return [(a, n // a) for a in range(1, isqrt(n) + 1) if n % a == 0]


def moment(n, k):
    return sum((a*a + b*b)**k for a, b in pairs(n))


def formula(n, k):
    ds = sorted({d for a, b in pairs(n) for d in (a, b)})
    terms = sum(comb(k, j) * n**(2*j) * sum(
        Fraction(d)**(2*k-4*j) for d in ds) for j in range(k+1))
    diagonal = (2*n)**k if isqrt(n)**2 == n else 0
    return (terms + diagonal) / 2


def run(nmax=2000, kmax=6):
    failures = []
    prime_failures = []
    reconstruction_failures = []
    primes = [True] * (nmax + 1)
    primes[:2] = [False, False]
    for p in range(2, isqrt(nmax) + 1):
        if primes[p]:
            for j in range(p*p, nmax+1, p):
                primes[j] = False
    for n in range(1, nmax+1):
        for k in range(kmax+1):
            m = moment(n, k)
            if m != formula(n, k):
                failures.append([n, k])
            if n > 1 and ((m == (1+n*n)**k) != primes[n]):
                prime_failures.append([n, k])
        qs = [a*a+b*b for a, b in pairs(n)]
        if len(set(qs)) != len(qs):
            reconstruction_failures.append(n)
        for a, b in pairs(n):
            q = a*a+b*b
            h = isqrt(q*q-4*n*n)
            if (h*h != q*q-4*n*n or (q-h)//2 != a*a
                    or (q+h)//2 != b*b):
                reconstruction_failures.append(n)
    return {"nmax": nmax, "kmax": kmax,
            "moment_checks": nmax*(kmax+1),
            "prime_checks": (nmax-1)*(kmax+1),
            "failures": failures, "prime_failures": prime_failures,
            "reconstruction_failures": reconstruction_failures,
            "samples": [[n, [moment(n, k) for k in range(4)]]
                        for n in [1, 2, 4, 6, 7, 12, 25, 36, 100]]}


if __name__ == "__main__":
    result = run()
    print(json.dumps(result, indent=2))
    if any(result[key] for key in ("failures", "prime_failures", "reconstruction_failures")):
        raise SystemExit(1)
