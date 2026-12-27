"""Conferências finitas de #15, #37 e #38. Sem dependências externas."""
from fractions import Fraction as F
from math import gcd, isqrt, log, fsum, pi, floor, lcm
from itertools import permutations

errors = [0., 0.]
for n in range(1,10001):
    divs = set()
    for j in range(1,isqrt(n)+1):
        if n%j == 0:
            divs.update([j,n//j])
    factors = []
    rem = n
    for p in range(2,isqrt(n)+1):
        e = 0
        while rem%p == 0:
            rem //= p
            e += 1
        if e:
            factors.append((p,e))
    if rem>1:
        factors.append((rem,1))
    prim = [d for d in divs if gcd(d,n//d)==1]
    for k,ds in enumerate([divs,prim]):
        avg = fsum(log(n/(d*d))**2 for d in ds)/len(ds)
        rhs = fsum((e*e if k else e*(e+2)/3)*log(p)**2 for p,e in factors)
        errors[k] = max(errors[k],abs(avg-rhs))
    for T in (1,10,100):
        zeros = sum(floor((e+1)*T*log(p)/pi)-floor(T*log(p)/pi) for p,e in factors)
        assert (n==1 and zeros==0) or abs(zeros-T*log(n)/pi)<len(factors)
assert max(errors)<1e-11
print('max variance errors',errors)

def det(matrix):
    r = len(matrix)
    return sum((-1)**sum(p[i]>p[j] for i in range(r) for j in range(i+1,r))
               * product(matrix[i][p[i]] for i in range(r)) for p in permutations(range(r)))

def product(values):
    result = F(1)
    for v in values:
        result *= v
    return result

# m_j(Z)=Z-H_j^(s). Encerrar Z em um intervalo racional via teste integral.
for s in (3,5,7):
    h = [F(0)]
    for n in range(1,101):
        h.append(h[-1]+F(1,n**s))
    lo = h[-1]+F(1,(s-1)*101**(s-1))
    hi = h[-1]+F(1,(s-1)*100**(s-1))
    for r in range(1,5):
        def Q(z):
            return det([[z-h[i+j] for i in range(r)] for j in range(r)])
        b = Q(0)
        a = Q(1)-b
        assert Q(2)==2*a+b
        mult = lcm(a.denominator,b.denominator)
        low,high = sorted(mult*(a*z+b) for z in (lo,hi))
        assert low>0
        A, B = int(mult*a), int(mult*b)
        common = gcd(A, B)
        assert common > 0
        print(s,r,mult,float(low),float(high), 'gcd',common,
              'primitive interval',float(low/common),float(high/common))
