"""SES-0039. Python 3.10+, NumPy. Counts all pairs, not just consecutive primes."""
from math import isqrt
import numpy as np


def sieve(N):
    p = np.ones(N+1, dtype=bool)
    p[:2] = False
    for d in range(2, isqrt(N)+1):
        if p[d]:
            p[d*d::d] = False
    return p


def contrast(X):
    # Delta(k) = sum_{d|k} (5*tau(d^2)-1)/(4d) for odd k.
    t = np.ones(X+1,dtype=np.int64)
    for p in np.flatnonzero(sieve(X)):
        power, j = int(p), 1
        while power <= X:
            t[power::power] = (t[power::power]//(2*j-1))*(2*j+1)
            power *= int(p)
            j += 1
    delta = np.zeros(X+1)
    for d in range(1,X+1,2):
        delta[d::2*d] += (5*int(t[d])-1)/(4*d)
    def F(h):
        return sum((sum(d*d%i == 0 for i in range(1,d*d+1))-1)/d
                   for d in range(1,h+1) if h%d == 0)
    for k in range(1,min(X+1,52),2):
        assert abs(delta[k]-(F(4*k)-F(2*k))) < 1e-10
    return delta[1::2]


def density(X,a):
    # Gauss-Legendre quadrature, t = p/X, v = k/X.
    z, weight = np.polynomial.legendre.leggauss(40)
    t = 1.5+z[:,None]/2
    v = .5+z[None,:]/2
    return weight @ (1/(np.log(X*t)*np.log(X*(t+a*v)))) @ weight / 4


def large_gaps(X):
    # Cross-correlation on odd integers. Wrap-around cannot touch queried shifts.
    p = sieve(6*X)
    odd = p[1::2].astype(float)
    base = np.zeros_like(odd)
    base[X//2:X] = odd[X//2:X]
    k = np.arange(1,X+1,2)
    delta = contrast(X)
    def cross(a,b):
        return np.fft.irfft(np.fft.rfft(a).conj()*np.fft.rfft(b),n=len(a))
    C = cross(base,odd)
    assert np.max(abs(C-np.rint(C))) < 1e-5
    C = np.rint(C).astype(np.int64)
    idx = np.flatnonzero(base)
    for i in [1,3,5,7,X//2-1,X-1]:
        for j in [i,2*i]:
            assert C[j] == np.sum(p[2*(idx+j)+1])
    weights = np.log(np.arange(1,6*X,2))
    L = cross(base*weights,odd*weights)
    print('density prediction %.9f' % (density(X,4)/density(X,2)))
    print(X, 'base',int(C[k].sum()),'double',int(C[2*k].sum()),
          'raw %.9f weighted %.9f log-weighted %.9f' % (
              C[2*k].sum()/C[k].sum(),delta@C[2*k]/(delta@C[k]),
              delta@L[2*k]/(delta@L[k])))


def small_gaps():
    p = sieve(100_000_000)
    delta = contrast(1024)
    for lo, hi in [(1_000_000,10_000_000),(10_000_000,50_000_000),(50_000_000,100_000_000)]:
        bits = int.from_bytes(np.packbits(p[lo+1:hi+1:2],bitorder='little').tobytes(),'little')
        base = bits & ((1<<((hi-lo-4096)//2))-1)
        def pairs(j):
            return (base & (bits>>j)).bit_count()
        A = np.array([pairs(j) for j in range(1,1025,2)])
        B = np.array([pairs(2*j) for j in range(1,1025,2)])
        for i in (0,1,2,511):
            for a,C in [(2,A),(4,B)]:
                h = a*(2*i+1)
                assert C[i] == np.count_nonzero(p[lo+1:hi-4096+1] & p[lo+1+h:hi-4096+1+h])
        print(lo,hi,'wins',sum(B>A),'ties',sum(B==A),
              'weighted %.9f' % (delta@B/(delta@A)),'examples',list(zip(A[:3].tolist(),B[:3].tolist())))


if __name__ == '__main__':
    if not __debug__:
        raise RuntimeError("Enable assertions")
    for X in [10000,100000,1000000]:
        large_gaps(X)
    small_gaps()
