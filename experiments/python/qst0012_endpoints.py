"""Run python experiments/python/qst0012_endpoints.py from repository root."""
import json
from collections import Counter
from math import gcd, isqrt, lcm
from fractions import Fraction

M = lcm(*range(1, 16)) // 4
dirs = (1, 1j, -1, -1j)


def path(n, length, turn=0):
    return [dirs[(turn + sum(n//j - a*a//j for j in range(1, a+1))) % 4]
            for a in range(1, length+1)]


def norm(z):
    return int(z.real)**2 + int(z.imag)**2


def discrepancy(n, length):
    before, after = path(n-1, length, 1), path(n, length)
    return sum(norm(u-v) for u, v in zip(before, after)), sum(after)-sum(before)


def blocks(n):
    # Alternate evaluation using only the current state and the four known turns.
    x = y = h = 0
    for a in range(1, 16):
        h += n//a
        phase = h - sum((a*a)//j for j in range(1, a+1))
        c = (a >= 2) + (a >= 4) + (a >= 8)
        for angle, sign in [(phase, 1), (phase-c, -1)]:
            x += sign * (1, 0, -1, 0)[angle % 4]
            y += sign * (0, 1, 0, -1)[angle % 4]
    return x, y


def run():
    hist = Counter()
    for r in range(M):
        if gcd(r, M) != 1:
            continue
        n = 16*(M+r)  # representative need not be prime
        d, z = discrepancy(n, 15)
        assert d == 36 and (z.real, z.imag) == blocks(n+16*M)
        hist[norm(z)] += 1
    assert sum(hist.values()) == 17280 and hist[0] == 873
    prime = bytearray([1])*1_000_001
    for p in range(2, 1001):
        if prime[p]:
            prime[p*p::p] = bytes((1_000_000-p*p)//p+1)
    count = hits = 0
    first = []
    for p in range(17, len(prime)):
        if prime[p]:
            count += 1
            if blocks(16*p) == (0, 0):
                hits += 1
                if len(first) < 8:
                    first.append(16*p)
    samples = {}
    for n in [14, 24, 33, 713, 51664, 89104]:
        d, z = discrepancy(n, isqrt(n))
        samples[n] = dict(D=d, E=norm(z))
    return dict(modulus=M, classes=sum(hist.values()), E=dict(sorted(hist.items())),
                ratio=str(Fraction(hist[0], sum(hist.values()))), prime_bound=1000000,
                primes_over_16=count, matches=hits, first_n=first, samples=samples)


if __name__ == '__main__':
    print(json.dumps(run(), indent=2))
