"""INV-0011. Python 3.10+, exact integers. Run without -O."""
from collections import Counter
from math import gcd, isqrt

N = 1_000_000
K = 3000


def sieve(limit):
    flags = bytearray([1]) * (limit + 1)
    flags[0:2] = b'\0\0'
    for p in range(2, isqrt(limit) + 1):
        if flags[p]:
            flags[p*p::p] = bytes((limit - p*p)//p + 1)
    return flags


def reference():
    # Unbounded knapsack, ascending primes. Exclude singletons in lo.
    f, lo, hi = [1] + [10**30]*K, [10**30]*(K+1), [1]+[0]*K
    for p in range(2, K+1):
        if not any(p % d == 0 for d in range(2, isqrt(p)+1)):
            for i in range(p, K+1):
                if i >= p+2:
                    lo[i] = min(lo[i], p*f[i-p])
                f[i] = min(f[i], p*f[i-p])
                hi[i] = max(hi[i], p*hi[i-p])
    for i in range(4, K+1):
        r = (2*i) % 3
        assert hi[i] == 2**r * 3**((i-2*r)//3), (i,hi[i],r)
    return lo


def solve(n, primes, f):
    j = len(primes)-1
    q = primes[j]
    g = n-q
    greedy = best = q*f[g]
    winner = q
    while j:
        j -= 1
        p = primes[j]
        if n >= 8 and 4*best < n*n:
            if 2*p <= n or p*(n-p) >= best:
                break
        cost = p*f[n-p]
        if cost < best:
            best, winner = cost, p
    return best, g, best < greedy, winner


def main():
    assert __debug__
    ref = reference()
    flags = sieve(N)
    primes, f = [], [1, None, 2, 3]
    stats, gaps, examples = Counter(), Counter(), {}
    train = [Counter(), Counter(), Counter()]
    errors = [0.0]*3
    count = 0
    for n in range(4, N+1):
        if flags[n-2]:
            primes.append(n-2)
        best, g, fail, winner = solve(n, primes, f)
        c = f[g]
        if n > 4*c*c:
            assert fail == any(flags[n-h] and f[h] < c for h in range(g+1, c))
        if n <= K:
            assert best == ref[n]
        if n >= 7:
            assert (best == 2*(n-2)) == bool(flags[n-2])
        if n >= 141 and g in (2, 4, 6, 8, 10):
            assert not fail
        if n >= 141 and g == 12:
            assert best == (33*(n-14) if flags[n-14] else 35*(n-12))
            assert fail == bool(flags[n-14])
            gaps[fail] += 1
            examples.setdefault((fail, flags[n]), (n, winner, best))
        if n >= 8 and (g == 4 or flags[g]):
            assert not fail
        # Keys use only earlier information. Reveal the target after solving.
        residue = n % 30
        keys = [(residue,), (residue, g), (residue, g, fail)]
        y = flags[n]
        f.append(n if y else best)
        if n >= 5:
            stats.update(dict(total=1, failures=int(fail), primes=y, exceptions=fail*y))
        if n in (3000, 100000, 500000, N):
            print(n, dict(stats))
        if n < 301 or gcd(n, 30) > 1:
            continue
        if n <= N//2:
            for table, key in zip(train, keys):
                table[key, 0] += 1
                table[key, 1] += y
        else:
            count += 1
            pred = 0.5
            for i, (table, key) in enumerate(zip(train, keys)):
                k = table[key, 0]
                if k:
                    pred = (table[key, 1]+20*pred)/(k+20)
                errors[i] += (pred-y)**2
    print('gap12', gaps, examples)
    print('test', count, 'Brier', [round(x/count, 9) for x in errors])


if __name__ == '__main__':
    main()
