"""Independent enumeration of orbit representatives and weighted chords, Python 3.10+."""
from collections import Counter
from math import isqrt


def character(d):
    return (0, 1, 0, -1, 0, -1, 0, 1)[d % 8]


def weighted_chords(n):
    total = 0
    for d in range(1, isqrt(n)+1):
        if n % d == 0:
            total += character(d)
            if d*d != n:
                total += character(n//d)
    return total


def representatives(n):
    # b^2 < 4n is strict. The upper endpoint represents the next orbit step.
    for b in range(isqrt(4*n-1)+1):
        a = isqrt(n+2*b*b)
        if a*a-2*b*b == n:
            yield a,b


def audit(limit=10000):
    distribution = Counter()
    for n in range(1, limit+1):
        pairs = list(representatives(n))
        if len(pairs) != weighted_chords(n):
            raise ArithmeticError((n, pairs, weighted_chords(n)))
        for a,b in pairs:
            u,v = 3*a+4*b, 2*a+3*b
            assert u*u-2*v*v == n and v*v >= 4*n
            assert (3*u-4*v,3*v-2*u) == (a,b)
        distribution[len(pairs)] += 1
        if n in (1,2,3,7,9,15,17,28,30,49,119):
            print(n, pairs)
    print(sorted(distribution.items()))
    print('classes', sum(k*v for k,v in distribution.items()))


if __name__ == '__main__':
    audit()
