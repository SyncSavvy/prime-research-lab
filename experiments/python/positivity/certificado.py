"""Checagem independente da atualização de posto 2. Requer python-flint==0.9.0."""
from limite import ortho,bound
from hankel_xi import moments,ctx,arb,acb
import sys

def detect(pol,h,T,d):
    z=acb(200)/(acb(T,d)**2)
    A=B=C=arb(0)
    for j,(p,_) in enumerate(pol):
        q=acb(0)
        for x in reversed(p): q=q*z+x
        u=q*(z.sqrt() if h==0 else z)
        a,b=u.real,u.imag
        A+=a*a; B+=b*b; C+=a*b
        D=(1+2*A)*(1-2*B)+4*C*C
        if D<0: return j+1
        if not D>0: raise ArithmeticError('Intervalo inclui zero')
    return 'passa'

ctx.prec=int(sys.argv[1]) if len(sys.argv)>1 else 6144
r=128
m=moments(r)
for h in (0,1):
    pol=ortho(m,r,h)
    theta=bound(pol,h,3000)
    print('bits, h, B(3000), 26 B(3000)',ctx.prec,h,theta.str(15),(26*theta).str(15))
    assert 26*theta < 1
    for T in (10,20,50,100,150,175,200,500,1000):
        print(T,*[detect(pol,h,T,arb(d)) for d in ('0.25','0.01','0.000001')],flush=True)
