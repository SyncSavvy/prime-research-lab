"""Finite check using Table 8 of Oliveira e Silva, Herzog & Pardi (2014)."""
from fractions import Fraction
from math import isqrt
from itertools import pairwise


def prime_flags(limit):
    flags = bytearray([1]) * (limit+1)
    flags[:2] = b'\0\0'
    for p in range(2, isqrt(limit)+1):
        if flags[p]:
            flags[p*p::p] = bytes((limit-p*p)//p+1)
    return flags


def direct(q, flags):
    lo, stop = q*q, q**3
    alive = bytearray([1])*(stop-lo)
    for p in range(2, q):
        if flags[p]:
            offset = (-lo) % p
            alive[offset::p] = bytes(1+(len(alive)-1-offset)//p)
    # Both endpoints must belong to the window. Offset zero is q^2.
    assert alive[0]
    gaps = (b-a for a,b in pairwise(i for i,v in enumerate(alive) if v))
    return max(gaps)


def audit():
    # Each row: inclusive q limits, exclusive bound for the starting prime,
    # largest prime gap before that bound, transcribed from Table 8.
    records = [(151,199,17051707,154), (200,320,47326693,210),
               (321,1394,3842610773,320), (1395,1587401,4*10**18,1476)]
    top = records[-1][1]
    assert top**3 < 4*10**18 < (top+1)**3
    flags = prime_flags(top)
    assert not flags[150]
    small = [(Fraction(direct(q,flags),2*q),q)
             for q in range(5,150) if flags[q]]
    assert len(small) == 33 and max(small) == (Fraction(9,17),17)
    print('direct', len(small), max(small))
    count, start = len(small), 151
    for lo, hi, cutoff, bound in records:
        assert start == lo and hi**3 < cutoff and 17*bound < 18*lo
        total = sum(flags[lo:hi+1])
        print(lo, hi, hi**3, bound, total)
        count += total
        start = hi+1
    assert count == sum(flags[5:])
    print('all', count, 'last prime', flags.rfind(b'\x01'))
    for a in range(-100,101):
        for b in range(-100,101):
            s, t = a+b, a-b
            assert (s-t)%2 == 0 and (s+t,s-t) == (2*a,2*b)
            assert s*s+t*t == 2*(a*a+b*b)
            assert s*s-t*t == 4*a*b
    print('lattice points', 201**2)


if __name__ == '__main__':
    audit()
