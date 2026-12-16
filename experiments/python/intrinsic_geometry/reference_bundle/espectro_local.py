"""Derivadas locais da métrica. Python 3 e mpmath. Sem entrada de zeros."""
import mpmath as m
from math import comb

def metric(N,M):
    # Euler para eta(2+h). Pesos binomiais reversos.
    w=0; c=[m.mpf(0)]*(N+1)
    for j in range(M,0,-1):
        w+=comb(M,j)
        z=(-1)**(j-1)*m.mpf(w)/2**M/j**2
        a=-m.log(j)
        for k in range(N+1):
            c[k]+=z
            z*=a/(k+1)
    d=[-m.mpf('.5')*(-m.log(2))**k/m.factorial(k) for k in range(N+1)]
    d[0]+=1
    def logder(f):
        y=[]
        for i in range(N):
            y.append(((i+1)*f[i+1]-m.fdot(y,f[i:0:-1]))/f[0])
        return y
    u,v=logder(c),logder(d)
    return [(j+1)*(u[j+1]-v[j+1]) for j in range(N-1)]

def fromK(V,dig=None):
    # Coeficientes de h^n. Reconstrução pela EDO.
    def div(A,B):
        C=[]
        for n,x in enumerate(A):
            C.append((x-m.fdot(C,B[n:0:-1]))/B[0])
        return C
    D=div([j*V[j] for j in range(1,len(V))],V)
    K=div([-2*j*D[j] for j in range(1,len(D))],V)
    if dig:
        K=[m.mpf(m.nstr(z,dig)) for z in K]
        V=[m.mpf(m.nstr(z,dig)) for z in V[:2]]
    Y=[V[0]]; U=[V[1]/V[0]]
    for j in range(len(K)):
        Y.append(m.fdot(Y,U[::-1])/(j+1))
        U.append(-m.fdot(K[:j+1],Y[j::-1])/(2*(j+1)))
    Y.append(m.fdot(Y,U[::-1])/len(Y))
    return Y

def estimate(n=100,d=12,prec=230,M=1050,dig=None):
    m.mp.dps=prec
    V=fromK(metric(n+2*d,M),dig)
    # P_k = sum (rho-2)^(-k) sobre os zeros não triviais
    P=[(-1)**k*(1-m.fsum(m.mpf(2*j)**(-k) for j in range(2,82)))-V[k-2]/(k-1) for k in range(n,n+2*d)]
    A=m.matrix([[P[i+j] for j in range(d)] for i in range(d)])
    b=m.matrix([-P[i+d] for i in range(d)])
    c=list(m.lu_solve(A,b))
    roots=m.polyroots([1]+c[::-1],maxsteps=500,extraprec=300)
    return sorted([2+1/r for r in roots if r.imag<0],key=abs)
if __name__=='__main__':
    for args in [(70,10,165,800),(100,12,230,1050)]:
        for z in estimate(*args): print(m.nstr(z,22))
