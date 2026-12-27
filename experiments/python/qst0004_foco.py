"""QST-0004. Enumeração independente por pares, com aritmética inteira."""
from math import isqrt
from fractions import Fraction

N = 1_000_000
s = [0] * (N + 1)
k = [0] * (N + 1)
for a in range(1, isqrt(N) + 1):
    for b in range(a, N // a + 1):
        s[a*b] += a + b
        k[a*b] += 1

below = []
near = []
for n in range(1, N + 1):
    # u/v = (centro médio / foco positivo)^2
    u, v = s[n]**2, 8*n*k[n]**2
    if u < v:
        below.append(n)
        assert 54*u <= 49*v and (54*u == 49*v) == (n == 12)
    elif n != 10:
        assert 1152*u >= 1225*v and (1152*u == 1225*v) == (n == 16)
    if 99**2*v < 100**2*u < 101**2*v:
        near.append(n)
assert below == [1, 2, 3, 4, 5, 6, 8, 9, 12]
assert near == [10]
print(N, below, near)
for n in (12, 10, 16):
    print(n, Fraction(s[n]**2, 8*n*k[n]**2))

# Contagem local independente para pares sem ordem.
for m in range(1, 10001):
    pairs = [(a, m//a) for a in range(1, isqrt(m)+1) if m % a == 0]
    inside = sum((a+b)**2 <= 8*m for a, b in pairs)
    diagonal = int(isqrt(m)**2 == m)
    rest = m
    for p in range(2, m+1):
        if rest == 1:
            break
        j = 0
        while rest % p == 0:
            rest //= p
            j += 1
        if j and p >= 7:
            assert (2*inside-diagonal)*(j+1) <= 2*len(pairs)-diagonal
print("Limite local verificado até 10000")
