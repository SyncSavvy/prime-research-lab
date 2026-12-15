"""Prova numérica de Q0>0 por 1.000 inteiros e cota de cauda.
Não chama a zeta nem um gerador de zeros. python-flint 0.9.0.
"""
from flint import arb, arb_series, ctx
from ponte import atoms

def certify():
    ctx.prec=256
    ctx.cap=4
    v=arb_series([0,1])
    y=(9-4*v).sqrt()/2
    s=y+arb(1)/2
    arch=-(s/2).lgamma().derivative()-arb.pi().log()/(4*y)
    q=arch[0]-4*arch[1]+4*arch[2]
    for n,p in atoms(1000):
        u=arb(n).log()
        q-=arb(p).log()*(18*u*u-72*u+33)/(243*n*n)
    t=arb(1000).log()
    assert t>6
    tail=(18*t**3-18*t**2-3*t-3)/243000
    assert q-tail>arb('0.00459') and q<arb('0.02538')
    print('Q0(1000)',q.str(18))
    print('Cauda no máximo',tail.str(18))
    print('Limite inferior', (q-tail).str(18))
if __name__=='__main__':
    certify()
