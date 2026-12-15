"""Sinal de (zeta * R)'/(zeta * R), delta=1/4, python-flint."""
from flint import arb,arb_series,ctx
ctx.prec=256
ctx.cap=2
def slope(n,T):
    s=arb_series([n,1]); t=s-arb(1)/2
    z=s.zeta()
    d=arb(1)/4
    a=2*(T*T-d*d)/(T*T+d*d)**2
    b=1/(T*T+d*d)**2
    q=1+a*t**2+b*t**4
    return z[1]/z[0],q[1]/q[0]+z[1]/z[0]
for T in (100,200,1000,3000,10000,10**6,10**12):
    S=(T*T-1).bit_length()+2
    results=[slope(n,T) for n in range(2,S+1)]
    assert all(v<0 for v,_ in results)
    first=next(i for i,(_,p) in enumerate(results) if p>0)
    assert all(p<0 for _,p in results[:first])
    assert results[-1][1]>0
    print(T,'primeiro s inteiro positivo',first+2,'cota',S,'valores nesse primeiro s',*[v.str(12) for v in results[first]])
