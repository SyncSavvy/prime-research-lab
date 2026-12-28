"""SES-0042. Exact energy and floating point curvature tests, Python 3.10+."""
from math import cosh, isclose, isqrt, log, sqrt, prod
from collections import Counter
from fractions import Fraction as F
from itertools import combinations


def shape(n):
    exponents = []
    for p in range(2, isqrt(n)+1):
        if n % p:
            continue
        a = 0
        while n % p == 0:
            a += 1
            n //= p
        exponents.append(a)
    if n > 1:
        exponents.append(1)
    return tuple(sorted(exponents))


def verify(n):
    pairs = [(a,n//a) for a in range(1,isqrt(n)+1) if n%a == 0]
    m = len(pairs)
    e = int(isqrt(n)**2 == n)
    tau = 2*m-e
    B = sum(a+b for a,b in pairs)/(2*m*sqrt(n))
    modes = Counter()
    for (a,b),(c,d) in combinations(pairs,2):
        for x in {F(a,b),F(b,a)}:
            for y in {F(c,d),F(d,c)}:
                modes[x*y] += 2
    E64 = sum(v*v for v in modes.values())
    exps = shape(n)
    assert tau == prod(a+1 for a in exps)
    P = prod(t*(2*t*t+1)//3 for t in (a+1 for a in exps))
    Q = prod(((a+1)**2+1)//2 for a in exps)
    assert E64 == P-2*Q+tau-(tau-e)**2
    assert E64 <= tau**3
    if m == 1:
        assert E64 == 0
        return E64
    assert E64 >= 8 and (E64 == 8) == (exps == (2,))
    delta = log(3/(2*sqrt(2)))/log(2)
    assert B >= 1+tau/(tau+e)*((E64**(1/3))**delta-1)-1e-12
    curvature = sum(v*log(x)**2 for x,v in modes.items())/8
    D = curvature/(tau/2-1)
    assert isclose(D,sum(log(b/a)**2 for a,b in pairs),rel_tol=1e-12)
    low = (e+(m-e)*cosh(sqrt(D/(m-e))/2))/m
    high = 1+(cosh(sqrt(D)/2)-1)/m
    assert low <= B+1e-10 and B <= high+1e-10
    assert isclose(low,high,rel_tol=1e-12) == (exps == (2,))
    return E64


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError('Enable assertions')
    results = Counter(verify(n) for n in range(2,10001))
    print('n=2..10000, zero energy:',results[0], 'minimum positive:',F(min(k for k in results if k),64))
    for n in (4,6,10,12,14,36):
        print(n, F(verify(n),64))
