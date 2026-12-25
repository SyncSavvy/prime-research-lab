"""python experiments/python/qst0004_rigidity.py [N] > results.json"""
import json
import sys
from collections import Counter
from math import isqrt

XY = [(1, 0), (0, 1), (-1, 0), (0, -1)]


def trace(headings, rotation=0):
    x = y = 0
    edges = set()
    for h in headings:
        dx, dy = XY[(h + rotation) % 4]
        end = x + dx, y + dy
        edges.add(tuple(sorted(((x, y), end))))
        x, y = end
    return edges


def audit(N):
    if N < 2:
        raise ValueError('N >= 2')
    tau = [0] * (N + 1)
    for a in range(1, N + 1):
        for b in range(a, N + 1, a):
            tau[b] += 1
    offset = [sum(a*a//j-j for j in range(1, a)) for a in range(isqrt(N)+1)]
    old = [0]
    px, py = 1, 0
    hist = Counter()
    tips, shapes, samples = [], [], {}
    joints = square = primes = total = 0
    for n in range(2, N + 1):
        birth = int(isqrt(n) > len(old))
        d = formula = birth
        headings = []
        x = y = turns = count = 0
        for j in range(1, isqrt(n)+1):
            turns += n//j - j
            h = (turns - offset[j]) % 4
            headings.append(h)
            u, v = XY[h]
            x += u
            y += v
            if j <= len(old):
                r, s = XY[old[j-1]]
                d += (u+s)**2 + (v-r)**2
                count += int(j > 1 and n % j == 0)
                formula += (0, 2, 4, 2)[count % 4]
                assert (h-old[j-1]-1-count) % 4 == 0
        assert d == formula and (d == 0) == (tau[n] == 2)
        assert count == tau[n]//2 - 1 and d % 2 == birth
        assert (d == 1) == (tau[n] == 3)
        m = isqrt(n)
        twins = n == m*(m+2) and tau[m] == tau[m+2] == 2
        assert (d == 2) == (n in (6, 8) or twins)
        joints += count
        total += d
        square += birth
        if d:
            hist[d] += 1
            if not birth and (x, y) == (-py, px):
                tips.append(n)
                if trace(old, 1) == trace(headings):
                    shapes.append(n)
        else:
            primes += 1
        if n in (4, 6, 8, 9, 10, 12, 14, 15, 16, 713, 2803, 5297, 5301, 51664, 89104):
            samples[n] = dict(D=d, joints=count, expected=[-py, px], actual=[x, y])
        old, px, py = headings, x, y
    assert 2*joints == sum(tau) - isqrt(N) - 2*(N-1)
    return dict(N=N, primes=primes, composites=sum(hist.values()), squares=square,
                sum_D=total, joints=joints, histogram=dict(sorted(hist.items())),
                tip_matches_non_square_composites=tips, same_tip_and_edges=shapes,
                samples=samples)


if __name__ == '__main__':
    print(json.dumps(audit(int(sys.argv[1]) if len(sys.argv)>1 else 100000), indent=2))
