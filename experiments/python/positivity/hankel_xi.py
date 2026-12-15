"""Python 3 + python-flint 0.9.0. Aritmética de bolas Arb, sem tabela de zeros."""
from flint import arb, acb, arb_series, ctx
from time import perf_counter

def moments(r):
    ctx.cap=4*r+1
    s=arb_series([arb(1)/2,1])
    z=s.zeta()
    f=s*(s-1)*(s/2).gamma()*z/2 * (s*(-arb.pi().log()/2)).exp()
    assert all(f[2*j+1].contains(0) for j in range(2*r))
    ctx.cap=2*r+1
    F=arb_series([f[2*j] for j in range(2*r+1)])
    g=F.derivative()/F
    return [(-1)**j*g[j]*200**(j+1) for j in range(2*r)]

def pivots(m,r,shift):
    # Cholesky sem pivotamento. O primeiro pivô negativo certifica indefinição
    # se há um pivô positivo anterior. Pivô que contém zero é inconclusivo.
    L=[]
    for j in range(r):
        row=[]
        for k in range(j):
            row.append((m[j+k+shift]-sum(x*y for x,y in zip(row,L[k])))/L[k][k])
        p=m[2*j+shift]-sum(x*x for x in row)
        yield p
        if not p>0:return
        L.append(row+[p.sqrt()])

def inject(m,T,d):
    # F(z) vezes (1+wz)(1+conj(w)z), w=(T+i*d)^(-2)
    w=200/(acb(T,d)**2)
    return [v+2*(w**(j+1)).real for j,v in enumerate(m)]

def test(m,r):
    a=[]
    for h in [0,1]:
        P=list(pivots(m,r,h))
        last=P[-1]
        a.append((len(P),'+' if last>0 else '-' if last<0 else '?',last.str(6)))
    return a

if __name__=='__main__':
    import sys
    r=int(sys.argv[1]) if len(sys.argv)>1 else 48
    ctx.prec=int(sys.argv[2]) if len(sys.argv)>2 else 2304
    t=perf_counter()
    m=moments(r)
    print('ordem, bits',r,ctx.prec,'segundos para momentos',perf_counter()-t,flush=True)
    print('m0,m1',m[0].str(20),m[1].str(20),flush=True)
    print('xi',test(m,r),flush=True)
    for T in [10,20,50,100,200,500,1000]:
        for d in ['0.25','0.01','0.000001']:
            print(T,d,test(inject(m,T,arb(d)),r),flush=True)
