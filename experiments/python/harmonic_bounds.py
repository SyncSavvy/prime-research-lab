"""INV-0007. Enclosures using integer arithmetic. Run with Python >= 3.10."""
from fractions import Fraction as F
from math import isqrt

S = 10**24
H = 60_000


def up(n, d):
    return -(-n // d)


def log_bounds(lo, hi):
    """Input interval for S*x, output interval for S*log(1+x)."""
    if not 0 <= lo <= hi <= S//10:
        raise ValueError((lo, hi))
    # Alternating series, even partial sum below, odd above.
    a, b = lo, hi
    lower = upper = 0
    for j in range(1, 22):
        if j % 2:
            if j < 21:
                lower += a//j
            upper += up(b, j)
        else:
            lower -= up(b, j)
            upper -= a//j
        a, b = a*lo//S, up(b*hi, S)
    return lower, upper


def cosine(q, r):
    """Bounds for S*cos(2πr/q) by exact special angles."""
    r = min(r, q-r)
    if r == 0:
        return S, S
    if q in (2, 3, 4, 6):
        x = {2: [-2], 3: [-1], 4: [0, -2], 6: [1, -1, -2]}[q][r-1]*S//2
        return x, x
    if q == 5:
        a = isqrt(5*S*S)
        return ((a-S)//4, up(a+1-S, 4)) if r == 1 else ((-a-1-S)//4, up(-a-S, 4))
    if q == 7:
        # Three distinct roots cos(2πr/7), ordered by decreasing cosine.
        def poly(a):
            return 8*a**3 + 4*a*a*S - 4*a*S*S - S**3
        l, h = [(S//2, S), (-S//2, 0), (-S, -S//2)][r-1]
        assert poly(l)*poly(h) < 0
        while h-l > 1:
            mid = (l+h)//2
            if poly(l)*poly(mid) <= 0:
                h = mid
            else:
                l = mid
        return l, h
    if q == 8:
        a = isqrt(2*S*S)
        return [(a//2, up(a+1, 2)), (0, 0), ((-a-1)//2, -a//2), (-S, -S)][r-1]
    raise ValueError(q)


def signal(stop):
    """S*4L_2(n), by direct unordered divisor pairs."""
    M = [0]*stop
    for a in range(1, isqrt(len(M)-1)+1):
        for b in range(max(a, up(H, a)), (len(M)-1)//a+1):
            M[a*b] += (a*a+b*b)**2
    for n in range(H, len(M)):
        m = M[n]
        if m < (n*n+1)**2:
            raise ArithmeticError(n)
        # 4L_2 = 2 log(1 + (sqrt(M)-1-n²)/n²)
        a = isqrt(m*S*S) - (n*n+1)*S
        lo, hi = log_bounds(a//(n*n), up(a+1, n*n))
        yield n, 2*lo, 2*hi


def samples():
    for n, lo, hi in signal(3*H-1):
        weight = H-abs(n-(2*H-1))
        yield n, weight*lo, weight*hi


def run():
    bins = {q: [[0, 0] for _ in range(q)] for q in range(2, 9)}
    for n, lo, hi in samples():
        for q, rows in bins.items():
            cell = rows[n % q]
            cell[0] += lo
            cell[1] += hi
    print('q,lower_R,upper_R,classification')
    for q, rows in bins.items():
        low = high = 0
        for r, cell in enumerate(rows):
            products = [x*y for x in cell for y in cosine(q, r)]
            low += min(products)
            high += max(products)
        # ln(3H) <= bit_length(3H). Bound is for 4A_2, before scaling.
        error = (3*(5+(3*H).bit_length()) + F(q*q, 4))/(H*H)
        obs = [F(x, S*S*H*H) + sign*error for x, sign in [(low,-1),(high,1)]]
        denom = log_bounds(S//q**4, up(S, q**4))
        values = [q*S*x/y for x in obs for y in denom]
        lower, upper = min(values), max(values)
        threshold = 1-F(1, 20*q*q)
        if lower > threshold:
            label = 'primo'
        elif upper < threshold:
            label = 'composto'
        else:
            label = 'inconclusivo'
        # Outward rounding of printed decimal endpoints.
        def fmt(m):
            return ('-' if m < 0 else '') + f'{abs(m)//10**9}.{abs(m)%10**9:09d}'
        a = lower*10**9
        b = upper*10**9
        print(q, fmt(a.numerator//a.denominator), fmt(up(b.numerator, b.denominator)), label, sep=',')


if __name__ == '__main__':
    run()
