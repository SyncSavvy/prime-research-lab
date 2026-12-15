"""INV-0006. Run from repository root with Python 3.10+. No dependencies."""
from collections import Counter
from math import cos, fsum, gcd, isqrt, log, pi, sin, sqrt, exp, prod
import csv
from pathlib import Path


def factor(n):
    f = {}
    p = 2
    while p*p <= n:
        while n % p == 0:
            n //= p
            f[p] = f.get(p, 0) + 1
        p += 1
    if n > 1:
        f[n] = 1
    return f


def require(ok, context):
    if not ok:
        raise ArithmeticError(context)


def recover_power(m):
    # Promise: m is a prime power with exponent >= 2. No trial division.
    for b in range(m.bit_length()-1, 1, -1):
        lo, hi = 2, m
        while lo <= hi:
            mid = (lo+hi)//2
            if mid**b == m:
                return mid, b
            if mid**b < m:
                lo = mid+1
            else:
                hi = mid-1
    raise ArithmeticError(m)


def wave_checks():
    worst = 0
    for n in range(1, 10001):
        f = factor(n)
        divisors = {x for d in range(1, isqrt(n)+1) if n % d == 0 for x in (d, n//d)}
        # Model exact zero access numerically, with a tiny boundary tolerance.
        roots = sorted(k*pi / ((a+1)*log(p)) for p, a in f.items()
                       for k in range(1, 2*n.bit_length()+1)
                       if k % (a+1) and k*log(4) <= (a+1)*log(p)+1e-12)
        recovered = {}
        while roots:
            t = roots[0]
            p, b = recover_power(round(exp(pi/t)))
            recovered[p] = b-1
            roots = [u for u in roots if abs(u/t-round(u/t)) > 1e-9]
        require(recovered == f, n)
        for t in [0.731] + [pi/((a+1)*log(p)) for p, a in f.items()]:
            direct = fsum(cos(t*log(n/(d*d))) for d in divisors)
            theory = prod(sin((a+1)*t*log(p))/sin(t*log(p)) for p, a in f.items())
            worst = max(worst, abs(direct-theory))
    require(worst < 1e-9, worst)
    print('Wave max absolute error:', worst)


def coefficient():
    # Product cut at prime 10000 and exponent 15, floating point only.
    factors = []
    for p in range(2, 10001):
        if factor(p) != {p: 1}:
            continue
        t, h = 1, 1
        for a in range(1, 16):
            u = t + p**(-4*a)
            h += (u**0.25-t**0.25)/p**a
            t = u
        factors.append(h)
    return (prod(factors)-1)/2


def run():
    N = 1_000_000
    moments = [0] * (N + 1)
    pairs = moments.copy()
    odd_divisors = moments.copy()
    for a in range(1, isqrt(N) + 1):
        for b in range(a, N // a + 1):
            moments[a*b] += (a*a + b*b)**2
            pairs[a*b] += 1
    for a in range(1, N + 1, 2):
        for n in range(a, N + 1, a):
            odd_divisors[n] += 1

    for n in range(1, N + 1):
        m = n
        while m % 3 == 0:
            m //= 3
        expected = pairs[n] if n == m else 2*pairs[m] - int(isqrt(m)**2 == m)
        if moments[n] % 3 != expected % 3:
            raise ArithmeticError(("D", n))

    pool = [n for n in range(4, N + 1) if pairs[n] > 1]
    counts = [len(pool)]
    pool = [n for n in pool if (pairs[n] % 8 == 1 if n % 2 else odd_divisors[n] % 16 == 4)]
    counts.append(len(pool))
    if min(pool) < 13:
        raise ArithmeticError("Check small composites separately")
    print("C estimate", coefficient())
    for limit in (1000, 10000, 100000, N):
        total = fsum(sqrt(sqrt(moments[n])-1)-n for n in range(2, limit+1))
        print(limit, total/limit**2)
    mods = (256, 9, 25, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59)
    residues = {d: {(1+x*x)**2 % d for x in range(d) if gcd(x,d)==1} for d in mods}
    for d in mods[:6]:
        pool = [n for n in pool if moments[n] % d in residues[d]]
    print("Previous counts", counts, "survivors", len(pool))
    require(min(pool) > max(mods[6:]), min(pool))
    rows = []
    for n in pool:
        f = factor(n)
        v = f.pop(2, 0)
        require(v % 3 == 1 and sorted(f.values()) == [1, 1], n)
        q, r = f
        s = (16**(v+1)-1)//15
        require(moments[n] == s*(1+q**4)*(1+r**4)+4*(v+1)*n*n, n)
        require(moments[n]%7 == (3*(1+q**4)*(1+r**4)+2*(v+1)*q*q*r*r)%7, n)
        bad = next((d for d in mods[6:] if moments[n]%d not in residues[d]), None)
        require(bad and isqrt(moments[n])**2 != moments[n], n)
        rows.append((n,v,q,r,moments[n],bad,moments[n]%bad))
    for limit, expected in [(100000, {1:40,4:10}), (N,{1:409,4:101,7:1,10:5})]:
        group = [row for row in rows if row[0] <= limit]
        require(Counter(row[1] for row in group) == expected, limit)
        print(limit, expected, 'first obstruction', Counter(row[5] for row in group))
    target = Path(__file__).resolve().parents[1]/'results'/'wave-residual.csv'
    with target.open('w', newline='') as out:
        writer = csv.writer(out, lineterminator='\n')
        writer.writerow(['n','v','q','r','M2','first_excluding_modulus','residue'])
        writer.writerows(rows)


if __name__ == '__main__':
    wave_checks()
    run()
    # An odd survivor outside the sample, checked directly from the 25 pairs.
    moment = sum((43**(2*j) + 43**(96-2*j))**2 for j in range(25))
    for d in (256, 9, 25, 7, 11, 13, 19):
        passed = any((1+x*x)**2 % d == moment % d for x in range(d) if gcd(x,d)==1)
        require(passed == (d != 19), d)
    require(isqrt(moment)**2 != moment, 'odd counterexample')
