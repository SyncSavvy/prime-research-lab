"""QST-0005, #26. Contagem direta de pares e teste modular em 100 mil."""
from math import gcd, isqrt

N = 100_000
cost = [0] * (N + 1)
pairs = cost.copy()
odd_tau = cost.copy()
for a in range(1, isqrt(N) + 1):
    for b in range(a, N // a + 1):
        k = a*b
        cost[k] += (a*a + b*b)**2
        pairs[k] += 1
for d in range(1, N+1, 2):
    for n in range(d, N+1, d):
        odd_tau[n] += 1
tau = [0] * (N + 1)
for n in range(1, N+1):
    tau[n] = 2*pairs[n] - int(isqrt(n)**2 == n)
    m = n
    while m % 3 == 0:
        m //= 3
    assert cost[n] % 3 == (pairs[n] if n == m else tau[m]) % 3
pool = [n for n in range(4, N+1) if pairs[n] > 1]
counts = [len(pool)]
pool = [n for n in pool if (pairs[n] % 8 == 1 if n%2 else odd_tau[n] % 16 == 4)]
assert min(pool) >= 13
counts.append(len(pool))
for d in (256, 9, 25, 7, 11, 13):
    allowed = {pow(x*x+1, 2, d) for x in range(d) if gcd(x, d) == 1}
    pool = [n for n in pool if cost[n] % d in allowed]
    counts.append(len(pool))
assert counts == [90407, 19348, 19209, 10708, 5908, 500, 255, 50]
assert all(n % 2 == 0 and isqrt(cost[n])**2 != cost[n] for n in pool)
print(counts)
