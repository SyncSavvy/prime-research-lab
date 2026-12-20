"""SES-0042. Integer checks, then finite samples. Requires NumPy and mpmath."""
from collections import Counter
from fractions import Fraction
from itertools import combinations
from math import gcd, isqrt, log, pi
import numpy as np
import mpmath as mp


def residue_polynomial():
    # Coefficients of z^6 * 64 * sum_n E(n)/n^(1+z) / (1+z).
    from math import factorial
    mp.mp.dps = 35
    regular = [1]+[(-1)**k*mp.stieltjes(k)/factorial(k) for k in range(5)]
    def f(z):
        Z = mp.polyval(regular[::-1],z)
        D = mp.zeta(2+2*z)
        return (Z**2/D-z**2)*(Z**4/D+z**4*(D-2*D**3/mp.zeta(4+4*z)))/(1+z)
    a = mp.taylor(f,0,5)
    return lambda t: sum(a[j]*t**(5-j)/factorial(5-j) for j in range(6))


if not __debug__:
    raise RuntimeError("Assertions are required")


def signal(n):
    # Basis exp(i*u*log(x)). Coefficients of 8W from circle products.
    pairs = []
    for a in range(1, isqrt(n)+1):
        if n % a == 0:
            x = Fraction(n, a*a)
            pairs.append({x, 1/x})
    out = Counter()
    for left, right in combinations(pairs, 2):
        for x in left:
            for y in right:
                out[x*y] += 2
    assert 1 not in out
    return out


def sieve(N):
    tau = np.ones(N+1, dtype=np.int64)
    prim = np.ones_like(tau)
    for p in range(2, N+1):
        if tau[p] != 1:
            continue
        prim[p::p] *= 2
        power, j = p, 1
        while power <= N:
            tau[power::power] = (tau[power::power]//j)*(j+1)
            power *= p
            j += 1
    prim[1] = 0
    tau[np.arange(1, isqrt(N)+1)**2] -= 1
    return tau, prim


def divisors(n):
    return sorted({d for i in range(1,isqrt(n)+1) if n%i == 0 for d in (i,n//i)})


def verify(B, P):
    signals = [signal(i) for i in range(501)]
    for n in range(1, 501):
        for m in range(1, n+1):
            g = gcd(n,m)
            dot = sum(v*signals[m].get(k,0) for k,v in signals[n].items())
            exact = sum(P[d]*B[n//d]*B[m//d] for d in divisors(g))
            assert dot == exact, (n,m)
            assert (dot > 0) == bool(signals[m] and signals[n] and g > 1)
    print("Exact checks passed for 125250 pairs")


def totals(X, h, B, P):
    # 64 times the sum of time covariances. For h=0 use hyperbola splitting.
    if h:
        return sum(int(P[d])*int(B[1:X//d+1] @ B[1+h//d:X//d+1+h//d])
                   for d in divisors(h))
    S = np.cumsum(B*B)-B[0]**2
    T = np.cumsum(P)-P[0]
    k = isqrt(X)
    return sum(int(P[i]*S[X//i]+B[i]**2*(T[X//i]-T[k])) for i in range(1,k+1))


if __name__ == "__main__":
    shifts = (1,2,3,6,12)
    B, P = sieve(10**6+max(shifts))
    verify(B,P)
    poly = residue_polynomial()
    z2 = pi*pi/6
    for X in (10**3,10**4,10**5,10**6):
        E = totals(X,0,B,P)
        if X == 1000:
            assert E == sum(sum(v*v for v in signal(n).values()) for n in range(1,X+1))
        print('full polynomial ratio',float(E/(X*poly(mp.log(X)))))
        print(X, 'energy ratio', round(E*120*z2**2/(X*log(X)**5),6))
        for h in shifts:
            F = sum((len(divisors(k*k))-1)/k for k in divisors(h))
            C = totals(X,h,B,P)
            print(h, 'F_est',round(C*z2/(X*log(X)**2),6),
                  'F',round(F,6),'cross/energy',round(C/E,7))
