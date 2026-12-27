"""EXP-0014, #58. Python 3, sem bibliotecas externas. N limita n, X limita m."""
from array import array
from math import isqrt

N = 10**7
X = 10**7
re = array('h', [0]) * (N+1)
im = array('h', [0]) * (N+1)
for a in range(1, isqrt(N)+1):
    for k, arr, delta in ((0,re,1), (1,im,1), (2,re,-1), (3,im,-1)):
        for n in range(a*(a+k), N+1, 4*a):
            arr[n] += delta
zeros = [0,0]
for n in range(1,N+1):
    if not re[n] and not im[n]:
        assert n%4 == 2 or n%64 == 32
        zeros[int(n%64 == 32)] += 1
    if n in (10000,100000,1000000,N):
        print(n, sum(zeros), flush=True)
assert zeros == [1579804, 74505]
del re, im, arr
# Armazenar apenas índices ímpares. O último primo a escrever é o maior.
largest = array('I',[0]) * (X//2+1)
for p in range(3, X+1, 2):
    if not largest[p//2]:
        for j in range(p//2, X//2, p):
            largest[j] = p
squares = bytearray(isqrt(X)+1)
for a in range(isqrt(len(squares)-1)+1):
    for b in range(isqrt(len(squares)-1-a*a)+1):
        squares[a*a+b*b] = 1
for q, expected in [(2,(1818863,3644955,843672)), (32,(2431241,2841313,726016))]:
    s = array('h',[0])*(X//2)
    for d in range(1,X+1,2):
        chi = 1 if d%4 == 1 else -1
        for u in range(1,X//d+1,2):
            s[(d*u)//2] += chi if q*u > d else -chi
    total = dom = nonzero = 0
    for j, val in enumerate(s):
        total += val != 0
        if not j:
            continue
        p = largest[j]
        # Subfamília de REV-0018: m=p*u com p>q*u; isso implica v_p(m)=1.
        u = (2*j+1)//p
        if p > q*u:
            dom += 1
            nonzero += val != 0
            assert bool(val) == (p%4 == 3 and bool(squares[u]))
    print(q, total, dom, nonzero, flush=True)
    assert (total,dom,nonzero) == expected
