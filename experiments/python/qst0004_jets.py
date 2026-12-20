"""SES-0043. Python 3.10+, mpmath. Separate exact support from numerical jets."""
from collections import Counter
from fractions import Fraction
from itertools import combinations
from math import comb, isqrt
import mpmath as mp


def pairs(n):
    return [(a, n//a) for a in range(1, isqrt(n)+1) if n%a == 0]


def modes(P):
    # Keys are exp(omega / 2). Each occurrence means a term of 2W.
    out = Counter()
    for (a,b),(c,d) in combinations(P,2):
        out[Fraction(d,a)] += 1  # exp((t_i+t_j)/2) = n/(ac)
        if c != d:
            out[Fraction(c,a)] += 1
    return out


def decode(L):
    # L = r(r-1) or r^2, with r = number of strict pairs.
    r = isqrt(L)
    if r*r == L:
        return r,1
    assert r*(r+1) == L
    return r+1,0


def newton(S):
    e = [mp.mpf(1)]
    for k in range(1,len(S)+1):
        e.append(mp.fsum((-1)**(j-1)*e[k-j]*S[j-1] for j in range(1,k+1))/k)
    return e


def direct(nodes):
    e = [mp.mpf(1)]
    for x in nodes:
        e.append(mp.mpf(0))
        for j in range(len(e)-1,0,-1):
            e[j] += x*e[j-1]
    return e


def check_coefficients(S,nodes):
    err = max(abs((x-y)/y) for x,y in zip(newton(S),direct(nodes),strict=True))
    assert err < mp.mpf('1e-40'), err


def bounded_check(S,limit):
    # Numerical diagnostic only. Uses the prior bound n <= limit, not n.
    coeff = [(-1)**k*x for k,x in enumerate(newton(S))]
    candidates = []
    for d in range(2,limit+1):
        z = (2*mp.log(d))**2
        scale = mp.polyval([abs(x) for x in coeff],z)
        if abs(mp.polyval(coeff,z)) < scale*mp.mpf('1e-75'):
            candidates.append(d)
    return min(candidates)*max(candidates)


def jets(P, M):
    L = sum(M.values())
    r,e = decode(L)
    tau = 2*r+e
    short = all(2*tau != 4**k for k in range(1,r+1))
    # Generate the signed derivatives from the edge model, not from H.
    t = [mp.log(mp.mpf(b)/a) for a,b in P]
    nodes = []
    for u,v in combinations(t,2):
        nodes.append((u+v)**2)
        if v != 0:
            nodes.append((u-v)**2)
    S = [mp.fsum(x**k for x in nodes) for k in range(1,L+1)]
    check_coefficients(S,[(2*mp.log(mp.mpf(x.numerator)/x.denominator))**2
                          for x in M.elements()])
    if short:
        T = [mp.mpf(tau)]
        for k in range(1,r+1):
            cross = mp.fsum(comb(2*k,2*j)*T[j]*T[k-j] for j in range(1,k))
            T.append((4*S[k-1]-cross)/(2*tau-4**k))
        check_coefficients([x/2 for x in T[1:]],[v*v for v in t if v])
    return short, bounded_check(S,200)


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    mp.mp.dps = 160
    counts = Counter()
    for n in range(1,10001):
        P = pairs(n)
        M = modes(P)
        if not M:
            assert len(P) == 1
            counts['empty'] += 1
            continue
        r,e = decode(sum(M.values()))
        assert (r+e, e) == (len(P),int(isqrt(n)**2 == n))
        integers = {x.numerator for x in M if x.denominator == 1}
        assert integers == {d for pair in P for d in pair if 1 < d < n}
        assert min(integers)*max(integers) == n
        counts['support'] += 1
        if n <= 200 and sum(M.values()) <= 36:
            short,recovered = jets(P,M)
            assert recovered == n, (n,recovered)
            counts['short' if short else 'resonance'] += 1
    print(counts)
