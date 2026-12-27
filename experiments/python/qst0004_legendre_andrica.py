"""Legendre e Andrica: conferências finitas, sem inferência assintótica."""
from math import isqrt


def sieve(n):
    ok = bytearray([1]) * (n + 1)
    ok[:2] = b'\0\0'
    for p in range(2, isqrt(n) + 1):
        if ok[p]:
            for k in range(p * p, n + 1, p):
                ok[k] = 0
    return [k for k in range(2, n + 1) if ok[k]]


def trial(n):
    return all(n % d for d in range(2, isqrt(n) + 1))


def check(limit=1000):
    small = sieve(limit)
    primes = []
    counts = []
    for a in range(1, limit + 1):
        lo = a * a
        live = bytearray([1]) * (2 * a)
        for p in small:
            if p > a:
                break
            for k in range((-lo - 1) % p + 1, 2 * a + 1, p):
                live[k - 1] = 0
        left = [lo + k for k, bit in enumerate(live, 1) if bit]
        if a <= 100:
            assert left == [n for n in range(lo + 1, (a + 1)**2) if trial(n)]
        counts.append(len(left))
        primes.extend(left)
    assert primes == sieve((limit + 1)**2 - 1)
    assert min(counts) >= 1 and counts[0] == 2
    for p, q in zip(primes, primes[1:]):
        g = q - p
        assert (g - 1)**2 < 4 * p
        cost = 2 * (isqrt(p * q) - p + 1)
        assert (cost == g) == (p != 2)
    assert (11 - 5 - 1)**2 >= 4 * 5 and 2 * (isqrt(55) - 5 + 1) == 6
    print(limit, min(counts), len(primes), len(primes) - 2, primes[-1])


if __name__ == '__main__':
    check()
