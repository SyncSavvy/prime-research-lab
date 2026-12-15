"""Issue #15. Ordered pairs, including the primitive sector and n = 1."""
from math import fsum, gcd, isqrt, log

N = 10_000
errors = [0.0, 0.0]
for n in range(1, N + 1):
    divisors = set()
    for d in range(1, isqrt(n) + 1):
        if n % d == 0:
            divisors.update((d, n // d))
    m = n
    p = 2
    predicted = [0.0, 0.0]
    squarefree = True
    while m > 1:
        if p*p > m:
            p = m
        a = 0
        while m % p == 0:
            m //= p
            a += 1
        squarefree &= a <= 1
        predicted[0] += a*(a+2)*log(p)**2 / 3
        predicted[1] += a*a*log(p)**2
        p += 1
    measured = []
    for i, domain in enumerate((divisors, {d for d in divisors if gcd(d, n//d) == 1})):
        values = [log(n / (d*d)) for d in domain]
        mean = fsum(values) / len(values)
        variance = fsum((v - mean)**2 for v in values) / len(values)
        measured.append(variance)
        errors[i] = max(errors[i], abs(variance - predicted[i]))
        if abs(mean) > 1e-12 or errors[i] > 1e-12:
            raise ArithmeticError((n, i, mean, variance))
    gap = measured[1] - measured[0]
    if gap < -1e-12 or (abs(gap) <= 1e-12) != squarefree:
        raise ArithmeticError((n, gap))
print(N, errors)
