"""EXP-0020. Comparação de estados inteiros da cadeia para pares dados."""
from itertools import combinations
from math import isqrt
import json


def rotations(n):
    # O deslocamento no nascimento cancela entre estados de uma seta antiga.
    total = 0
    for a in range(1, isqrt(n) + 1):
        total += n // a - a
        yield total


def deformation(n):
    birth = isqrt(n) - isqrt(n - 1)
    return birth + sum((0, 2, 4, 2)[(now - old - 1) % 4]
                       for now, old in zip(rotations(n), rotations(n - 1)))


def check():
    primes = [p for p in range(3, 501, 2)
              if all(p % j for j in range(2, isqrt(p) + 1))]
    cases = equal = 0
    for p, q in combinations(primes, 2):
        d = deformation(p*q)
        h = (q-p)//2
        assert d == 2*(isqrt(p*q)-p+1), (p, q)
        assert (d == q-p) == ((h-1)**2 <= 2*p), (p, q)
        cases += 1
        equal += d == q-p
    assert cases == 4371
    observed = [n for n in range(2, 100001) if deformation(n) == 4]
    expected = [10, 14] + [p*(p+4) for p in primes if p+4 in primes and p*(p+4) <= 100000]
    assert observed == expected
    return dict(odd_prime_limit=500, pairs=cases, equality=equal,
                strict_inequality=cases-equal, level4_limit=100000,
                level4=observed, examples={n: deformation(n) for n in (6,8,10,14,15,21,33,35,49,55,77)})


if __name__ == "__main__":
    print(json.dumps(check(), indent=2))
