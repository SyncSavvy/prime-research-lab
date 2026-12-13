"""EXP-0003: exact modular meet-in-the-middle; unit 1 allowed."""
import json
from itertools import product
from math import isqrt, lcm

S = (2, 3, 5, 7)


def is_prime(n):
    return n >= 2 and all(n % d for d in range(2, isqrt(n) + 1))


def order(q, m):
    a, k = q % m, 1
    while a != 1:
        a, k = a * q % m, k + 1
    return k


def residues(qs, p, B):
    values = [tuple(pow(q, e, p) for e in range(-B, B + 1)) for q in qs]
    return {a * b % p for a, b in product(*values)}


def reachable(p, B):
    left = residues(S[:2], p, B)
    right = residues(S[2:], p, B)
    return any((-pow(x, -1, p)) % p in left for x in right)


def run():
    primes = [p for p in range(1000, 10001) if is_prime(p)]
    accessible = [p for p in primes if any(order(q, p) % 2 == 0 for q in S)]
    remaining = set(accessible)
    histogram = {}
    last = []
    for B in range(1, 13):
        last = sorted(p for p in remaining if reachable(p, B))
        remaining.difference_update(last)
        histogram[str(B)] = len(last)
    assert not remaining
    assert all(not reachable(p, 12) for p in set(primes) - set(accessible))
    # Independent brute-force cross-check on a small domain.
    for p in [11, 13, 17, 23, 31]:
        for B in range(1, 4):
            brute = any((pow(2,a,p)*pow(3,b,p)*pow(5,c,p)*pow(7,d,p)+1)%p==0
                        for a,b,c,d in product(range(-B,B+1), repeat=4))
            assert reachable(p, B) == brute
    return {'S': S, 'interval': [1000,10000], 'primes': len(primes),
            'accessible': len(accessible), 'inaccessible': len(primes)-len(accessible),
            'minimum_B_histogram': histogram, 'B_12_witnesses': last,
            'order_lift_examples': [ {'S': qs, 'p':p, 'H_sizes': [lcm(*(order(q,p**r) for q in qs)) for r in rs]}
                                     for qs,p,rs in [((2,3),23,(1,2,3)),((2,3),5,(1,2,3)),((2,),1093,(1,2))]],
            'note': 'Exact finite computation, not a universal bound.'}


if __name__ == '__main__':
    print(json.dumps(run(), indent=2))
