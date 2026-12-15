"""Issue #26. Exact checks of C and D on a finite interval, no general claim."""
from math import gcd, isqrt

N = 100_000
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
for d in (256, 9, 25, 7, 11, 13):
    residues = {(x*x + 1)**2 % d for x in range(d) if gcd(x, d) == 1}
    pool = [n for n in pool if moments[n] % d in residues]
    counts.append(len(pool))
    print(d, sorted(residues), len(pool))
squares = [n for n in pool if isqrt(moments[n])**2 == moments[n]]
if counts != [90407, 19348, 19209, 10708, 5908, 500, 255, 50] or squares:
    raise ArithmeticError((counts, squares))
print("Survivors:", pool)
