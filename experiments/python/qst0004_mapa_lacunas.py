"""Audit a frozen sieve against trial division. Python 3.10+, no dependencies."""
from cmath import exp, pi
from collections import Counter
from math import isqrt
from itertools import pairwise


def prime(n):
    return n >= 2 and all(n % a for a in range(2, isqrt(n) + 1))


def layer(n, a):
    """None is empty. Zero is an occupied diagonal cell."""
    if a * a > n or n % a:
        return None
    return n // a - a


def forecast(lo, hi, cutoff):
    # Only the small primes are computed before marking the future interval.
    mask = bytearray([1]) * (hi - lo + 1)
    for p in range(2, cutoff + 1):
        if prime(p):
            start = max(p * p, ((lo + p - 1) // p) * p)
            for i in range(start, hi + 1, p):
                mask[i - lo] = 0
    return [n for n in range(lo, hi + 1) if n >= 2 and mask[n - lo]]


def gaps(xs):
    return Counter(b - a for a, b in pairwise(xs))


def audit():
    assert layer(15, 2) is None and layer(15, 3) == 2 and layer(16, 4) == 0
    assert forecast(1, 16, 3) == [2, 3, 5, 7, 11, 13]
    for a in range(2, 101):
        for r in range(a):
            wave = sum(exp(2j*pi*j*r/a) for j in range(a)) / a
            assert abs(wave - int(r == 0)) < 1e-11
    for n in range(1, 10001):
        cells = [layer(n, a) for a in range(2, isqrt(n) + 1)]
        assert prime(n) == (n > 1 and all(k is None for k in cells))
    for y in (1, 2, 3, 5, 7, 11, 29, 97):
        q = y + 1
        while not prime(q):
            q += 1
        old = set(forecast(2, q**3, y))
        new = set(forecast(2, q**3, q))
        assert min(n for n in old if not prime(n)) == q*q
        assert old - new == {q*m for m in range(q, q*q) if prime(m)} | {q**3}
        # Merge old gaps between consecutive survivors, retaining only internal gaps.
        seq = sorted(old)
        merged = Counter()
        start = seq[0]
        width = 0
        for a, b in pairwise(seq):
            width += b - a
            if b in new:
                assert width == b - start
                merged[width] += 1
                start, width = b, 0
        assert merged == gaps(sorted(new))
        print('cutoff, first error, deletions through cube:', y, q*q, len(old-new))
    for lo, hi, y in [(50, 120, 7), (1000001, 1018080, 1000)]:
        xs = forecast(lo, hi, y)
        truth = [n for n in range(lo, hi+1) if prime(n)]
        assert xs == truth
        assert sum(d*k for d, k in gaps(xs).items()) == xs[-1]-xs[0]
        print(lo, hi, len(xs), xs[:5], xs[-3:], sorted(gaps(xs).items()))
        assert not prime(hi+1) and forecast(hi+1, hi+1, y) == [hi+1]


if __name__ == '__main__':
    audit()
