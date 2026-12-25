"""Exact finite certificates for three changes of order with identical directed edges."""
from collections import Counter
from math import isqrt

V = ((1, 0), (0, 1), (-1, 0), (0, -1))


def tail(t, p, rotation):
    x = y = 0
    edges = Counter()
    turns = []
    for a in range(p, p + 8):
        b = a*a
        h = rotation + sum(t//j - b//j for j in range(1, a+1))
        dx, dy = V[h % 4]
        edges[(x, y), (x+dx, y+dy)] += 1
        x += dx
        y += dy
        turns.append(h)
    assert (x, y) == (0, 0)
    return turns, edges


def verify(p):
    q = p + 16
    n = p*q
    assert p > 24 and all(t % j for t in (p, q) for j in range(2, isqrt(t)+1))
    assert isqrt(n-1) == isqrt(n) == p+7
    before, old = tail(n-1, p, 1)
    after, new = tail(n, p, 0)
    assert all(b == a+1 for a,b in zip(before, after))
    assert old == new == Counter((u,v) for w in V for u,v in [((0,0), w), (w,(0,0))])
    print(p, q, n)
    for line in (before, after):
        print(''.join('RULD'[h % 4] for h in line), *line)


if __name__ == '__main__':
    for prime in (329587, 759553, 993121):
        verify(prime)
