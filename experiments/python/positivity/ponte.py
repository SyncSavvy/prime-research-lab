"""Parte V. Python 3 + python-flint 0.9.0. Execute sem -O."""
from flint import arb,arb_series,ctx
from math import isqrt

def atoms(N):
    composite=bytearray(N+1)
    for p in range(2,N+1):
        if composite[p]: continue
        if p<=isqrt(N):
            composite[p*p::p]=bytes([1])*len(range(p*p,N+1,p))
        n=p
        while n<=N:
            yield n,p
            n*=p

def run():
    ctx.prec=1024
    ctx.cap=35
    v=arb_series([0,1])
    y=(9-v*4).sqrt()/2 # z = 9/4 - v
    s=y+arb(1)/2
    gamma=(s/2).lgamma()
    # ds/dv = -1/(2y)
    arch=-gamma.derivative()-arb.pi().log()/(4*y)
    pole=1/(2-v)
    z=s.zeta()
    prime=z.derivative()/z
    full=pole+arch-prime
    def test(c,k):
        return c[k]-4*c[k+1]+4*c[k+2]
    def det(c):return c[0]*c[2]-c[1]**2
    assert det(prime)<0 and det(full)>0
    print('det bloco aritmetico, completo',det(prime).str(14),det(full).str(14))
    print('coeficiente de ordem zero, polo, gama, aritmetico subtraido, total',*[c[0].str(15) for c in (pole,arch,prime,full)])
    assert all(test(full,k)>0 for k in range(30))
    print('Q completo k=0,1,29',*[test(full,k).str(13) for k in (0,1,29)])
    # Controle independente com a serie de xi em t = sqrt(z).
    f=s*(s-1)*(s/2).gamma()*(-s*arb.pi().log()/2).exp()*z/2
    check=-f.derivative()/f
    assert all((full[k]-check[k]).contains(0) for k in range(32))
    for N in (2,10,100,1000,10000,100000,1000000):
        # Para k=0 só são necessários os três primeiros coeficientes.
        b=arb(0)
        for n,p in atoms(N):
            x=arb(n).log()*3/2
            # c1/c0=(1+x)/(2z0), c2/c0=(3+3x+x²)/(8z0²)
            b+=arb(p).log()/(3*n*n)*(1-8*(1+x)/9+8*(3+3*x+x*x)/81)
        q=test(arch,0)-b
        print('N',N,'Q0',q.str(14))
    C=[arb(0) for _ in range(20)]
    data=sorted(atoms(10000))
    i=0
    for N in (2,10,100,1000,10000):
        while i<len(data) and data[i][0]<=N:
            n,p=data[i]; i+=1
            l=arb(n).log()
            a=arb(p).log()/(3*n*n)
            b=a*(1+l*3/2)*2/9
            for k in range(len(C)):
                C[k]+=a
                a,b=b,((k+1)*(4*k+6)*b+l*l*a)/(9*(k+2)*(k+1))
        Q=[test(arch,k)-test(C,k) for k in range(len(C)-2)]
        j=next(j for j,q in enumerate(Q) if q<0)
        assert all(q>0 for q in Q[:j])
        print('corte',N,'primeira falha do filtro',j,Q[j].str(12))
if __name__=='__main__': run()
