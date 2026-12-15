"""Experimento independente, Python 3 + mpmath. Execute python curvatura_primos.py."""
import mpmath as m
from fractions import Fraction
from math import comb, factorial

def curv(v, d, dd):
    return -2*(v*dd-d*d)/v**3

def todos(s, N):
    # Derivadas da soma finita. Nenhuma lista de primos.
    L=[-m.log(i) for i in range(1,N+1)]
    W=[1/m.mpf(i)**s for i in range(1,N+1)]
    z=m.fsum(W)
    a,b,c,d=[m.fsum(w*l**k for w,l in zip(W,L))/z for k in range(1,5)]
    return curv(b-a*a,c-3*a*b+2*a**3,d-4*a*c-3*b*b+12*a*a*b-6*a**4)

def parcial(s,P):
    v=d=dd=0
    for p in P:
        l=m.log(p); x=1/m.mpf(p)**s
        v+=l**2*x/(1-x)**2
        d-=l**3*x*(1+x)/(1-x)**3
        dd+=l**4*x*(1+4*x+x*x)/(1-x)**4
    return curv(v,d,dd)

def recuperar(K,s,h,limite):
    # A escala s é conhecida. O primeiro par é estimado sem sementes.
    A,B=K
    if A+4>=0 or B+4>=0: return [],[]
    lam=m.log((B+4)/(A+4))/h
    C=-(A+4)*m.exp(-lam*s)
    r=(1+m.sqrt(1+4*m.sqrt(C/2)))/2
    a=lam/(2-r)
    if not (0<a<m.log(limite)):return [],[]
    est=[m.exp(a),m.exp(a*r)]
    P=[int(m.nint(x)) for x in est]
    if not 1<P[0]<P[1]<=limite:return [],est
    while len(P)<limite:
        u=A-parcial(s,P); v=B-parcial(s+h,P)
        if u>=0 or v>=0: break
        q=P[0]**2*m.exp(m.log(u/v)/h)
        est.append(q)
        n=int(m.nint(q))
        if n<=P[-1] or n>limite: break
        P.append(n)
    return P,est

def racional(s,limite):
    # Zeta(2j) dividida por pi^(2j), calculada em Q.
    b=[Fraction(1)]
    for j in range(1,s+5):
        b.append(-sum(comb(j+1,k)*b[k] for k in range(j))/Fraction(j+1))
    def R(j): return abs(b[j])*2**(j-1)/factorial(j)
    def D(j):return R(j-2)*R(j+2)/R(j)**2
    X,Y=D(s),D(s+2)
    P=[]
    while len(P)<limite:
        if X<=1 or Y<=1:break
        t=(X-1)/(Y-1)
        from math import isqrt
        n=isqrt(t.numerator//t.denominator)
        n+=int(4*t>=(2*n+1)**2)
        if n>limite or n<2 or (P and n<=P[-1]):break
        P.append(n)
        def F(j):return 1-Fraction(1,n**j)
        def G(j):return F(j-2)*F(j+2)/F(j)**2
        X*=G(s);Y*=G(s+2)
    return P

if __name__=='__main__':
    # Controle externo só para medir acertos. Nunca entra no estimador.
    ref=[n for n in range(2,101) if all(n%d for d in range(2,n))]
    def prefix(P):
        return next((j for j,(p,q) in enumerate(zip(P,ref)) if p!=q),min(len(P),len(ref)))
    for s in (40,80,160,320):
        h=8
        m.mp.dps=800
        K=[todos(t,512) for t in (s,s+h)]
        P,E=recuperar(K,s,h,100)
        print('s',s,'prefixo',prefix(P),'estimativas',*[m.nstr(x,11) for x in E[-3:]])
        if s==80:
            for dig in (100,160):
                with m.workdps(dig):
                    Q,_=recuperar([+k for k in K],s,h,100)
                    print("s=80",dig,Q)
                    if dig==160: assert Q==ref
        if s==320:
            print('K',*[m.nstr(x,12) for x in K])
            print(P)
            assert P==ref
            print('erro maximo',m.nstr(max(abs(x-p) for x,p in zip(E,P)),9))
            for dig in (16,50,100,200,300,400,500,600):
                with m.workdps(dig):
                    Q,_=recuperar([+k for k in K],s,h,100)
                    print('precisao',dig,'prefixo',prefix(Q))
            U=[todos(t,1024) for t in (s,s+h)]
            assert recuperar(U,s,h,100)[0]==P
    Q=racional(1024,100)
    print('via Bernoulli',Q)
    assert Q==ref
