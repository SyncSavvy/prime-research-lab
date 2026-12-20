"""Exact checks for SES-0037. Run with Python 3, without -O."""
from collections import Counter
from fractions import Fraction as F
from itertools import combinations
from math import gcd, isqrt


def verify(n):
    pairs = [(a, n//a) for a in range(1, isqrt(n)+1) if n % a == 0]
    m = len(pairs)
    square = int(isqrt(n)**2 == n)
    # Each r represents exp(i*u*log(r)). Multiplication is exact.
    terms = [[F(b,a)] if a == b else [F(b,a), F(a,b)] for a,b in pairs]
    H = [F(n, d*d) for a,b in pairs for d in sorted({a,b})]
    lhs = Counter(x*y for x in H for y in H)
    lhs.subtract(x*x for x in H)
    lhs[F(1)] += square-len(H)
    rhs = Counter()
    circles = []
    for i,j in combinations(range(m), 2):
        a,b = pairs[i]
        c,d = pairs[j]
        circles.append((a+b+c+d, a*a+b*b+c*c+d*d))
        for x in terms[i]:
            for y in terms[j]:
                rhs[x*y] += 2
    assert all(lhs[k] == rhs[k] for k in lhs.keys() | rhs.keys()), n
    # Count ordered coprime splittings of k independently of the circle sum.
    alternative = Counter()
    for k in (d for pair in pairs for d in sorted(set(pair)) if d > 1):
        primitive = 2*sum(gcd(x,k//x) == 1 for x in range(1,isqrt(k)+1) if k%x == 0)
        l = n//k
        for g in range(1,isqrt(l)+1):
            if l%g or g*g == l:
                continue
            ratio = F(l,g*g)**2
            alternative[ratio] += primitive
            alternative[1/ratio] += primitive
    assert alternative == rhs, n
    # Independent reduced-frequency prediction, including absent modes.
    modes = Counter()
    for k in (d for pair in pairs for d in sorted(set(pair))):
        N = n//k
        count = 2*sum(N%i == 0 and i*i != N for i in range(1,isqrt(N)+1))
        for q in range(1,isqrt(k)+1):
            if k%q or q*q == k or gcd(q,k//q) != 1 or not count:
                continue
            freq = F(k,q*q)**2
            modes[freq] = modes[1/freq] = count
    assert modes == rhs, n
    if m < 3:
        return
    # From (2h, 2R²) only. Q = sum of squared pair sums, S = sum of pair sums.
    S = F(sum(h for h,r in circles),m-1)
    Q = (sum(h*h for h,r in circles)-S*S)/(m-2)
    N = ((m-1)*Q-sum(r for h,r in circles))/(4*len(circles))
    assert N == n
    counts = Counter()
    for h,r in circles:
        delta = 2*r+8*N-h*h
        assert delta.denominator == 1
        root = isqrt(delta.numerator)
        assert root*root == delta and (h-root)%2 == 0
        counts.update([(h-root)//2,(h+root)//2])
    assert counts == Counter({a+b:m-1 for a,b in pairs})
    recovered = set()
    for s in counts:
        gap = isqrt(s*s-4*int(N))
        recovered.add(((s-gap)//2, (s+gap)//2))
    assert recovered == set(pairs)


def intersections(n):
    # Exact intersections of every pair of circles, represented by (x+y,xy).
    sums = [a+n//a for a in range(1,isqrt(n)+1) if n%a == 0]
    m = len(sums)
    if m < 3:
        return
    circles = [(a+b,a*b) for a,b in combinations(sums,2)]
    hits = Counter()
    for (a,b),(c,d) in combinations(circles,2):
        if a == c:
            assert b != d
            continue
        s = F(b-d,a-c)
        p = n+(s*s-a*s+b)/2
        if s*s >= 4*p:
            hits[s,p] += 1
    assert {k for k,v in hits.items() if v == max(hits.values())} == {(s,n) for s in sums}
    if n == 66:
        assert hits[27,26] == 1


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    for n in range(1,10001):
        verify(n)
        if n <= 500:
            intersections(n)
    print('OK: spectrum and reconstruction 1..10000, intersections 1..500')
