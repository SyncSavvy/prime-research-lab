"""Finite certificate for THM-0031. No floating point or external packages."""
from math import gcd, isqrt, lcm

L = lcm(*range(1, 45))
assert gcd(3229, L) == 1
assert all(3229 % j for j in range(2, isqrt(3229) + 1))


def walk(n, extra):
    x = y = 0
    edges = set()
    word = ''
    for a in range(1, 45):
        # Count turns strictly after the birth of this arrow.
        k = extra + sum(n//j - a*a//j for j in range(1, a+1))
        word += 'RULD'[k % 4]
        u, v = [(1,0),(0,1),(-1,0),(0,-1)][k % 4]
        edges.add(tuple(sorted(((x,y),(x+u,y+v)))))
        x, y = x+u, y+v
        if a == 15:
            assert (x,y) == (0,1)
    return word, (x,y), edges


before, after = walk(51663, 1), walk(51664, 0)
assert before[1:] == after[1:]
assert before[0] != after[0] and before[0][15:] == after[0][15:]
print(L, before[0], after[0], before[1], len(before[2]))
