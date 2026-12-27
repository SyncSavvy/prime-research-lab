"""Compare a sieve step with uniform deletion, using rational bounds (Python 3.10+)."""
from fractions import Fraction as Q
from itertools import pairwise, combinations
from math import comb
from qst0004_mapa_lacunas import forecast, prime


def energy(xs):
    return sum((b-a)**2 for a, b in pairwise(xs))


def expected_bounds(xs, d, order=6):
    """Bounds on the expected increment, not on the final energy."""
    g = [b-a for a, b in pairwise(xs)]
    n = len(xs)-2
    assert 0 <= d <= n and order >= 1
    p, lower = Q(1), Q(0)
    for h in range(1, min(order, d)+1):
        p *= Q(d-h+1, n-h+1)
        lower += 2*p*sum(a*b for a, b in zip(g, g[h:]))
    if d <= order:
        return lower, lower
    r = Q(d-order, n-order)
    if r == 1:
        return lower, Q((xs[-1]-xs[0])**2-energy(xs))
    return lower, lower + 2*energy(xs)*p*r/(1-r)


def verify():
    for seq in ([0,1,3,5,9,10], [2,5,7,11,13,17,19,23,29,31]):
        n = len(seq)-2
        for d in range(n+1):
            total = sum(energy([x for x in seq if x not in dropped])-energy(seq)
                        for dropped in combinations(seq[1:-1], d))
            exact = Q(total, comb(n, d))
            assert expected_bounds(seq, d, n) == (exact, exact)
            for k in range(1, n+1):
                lo, hi = expected_bounds(seq, d, k)
                assert lo <= exact <= hi


def measure(q, left, stop):
    # Nearest survivors of the updated sieve outside [left,stop).
    a, b = left-1, stop
    while not forecast(a, a, q):
        a -= 1
    while not forecast(b, b, q):
        b += 1
    old = [a] + forecast(left, stop-1, q-1) + [b]
    new = [a] + forecast(left, stop-1, q) + [b]
    assert old[0] == new[0] == a and old[-1] == new[-1] == b
    n, d = len(old)-2, len(old)-len(new)
    assert n > d and set(old)-set(new) == {
        q*r for r in range(q, q*q) if left <= q*r < stop and prime(r)}
    inc = energy(new)-energy(old)
    lo, hi = expected_bounds(old, d)
    label = 'above' if inc > hi else 'below' if inc < lo else 'tie' if lo == hi == inc else 'undecided'
    removed = set(old)-set(new)
    adjacent = sum(x in removed and y in removed for x,y in pairwise(old))
    isolated = sum(2*(x-u)*(v-x) for u,x,v in zip(old,old[1:],old[2:]) if x in removed)
    baseline = expected_bounds(old, d, 1)[0]
    assert inc >= isolated and (inc == isolated) == (adjacent == 0)
    return n,d,inc,lo,hi,label,adjacent,isolated,baseline,int(old[1] in removed and old[-2] in removed)


if __name__ == '__main__':
    verify()
    print('q,window,n,d,delta,lower,upper,result,adjacent,isolated,baseline,position,wrap')
    for q in range(5, 150):
        if not prime(q):
            continue
        candidates = forecast(q*q, q**3-1, q-1)
        max_gap = max(b-a for a, b in pairwise(candidates))
        assert 17*max_gap <= 18*q  # finite audit only, 5 <= q <= 149
        if q == 17:
            assert max_gap == 18
        del candidates
        r = q+1
        while not prime(r):
            r += 1
        for name, left, stop in [('A',q*q,r*r), ('B',r*r,q**3), ('all',q*q,q**3)]:
            n,d,inc,lo,hi,label,adj,iso,base,wrap = measure(q,left,stop)
            print(q,name,n,d,inc,float(lo),float(hi),label,adj,iso,float(base),
                  'above' if iso > base else 'below' if iso < base else 'tie',wrap,sep=',')
