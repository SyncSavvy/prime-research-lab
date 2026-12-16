"""INV-0009, Parte VI. Python 3 + python-flint 0.9.0. Rodar sem -O.
O limite externo usado na prova vem de Platt e Trudgian, não é recalculado.
"""
from flint import arb, acb, ctx, arb_series
from limite import ortho

T = 2*10**12
d = 128
U = arb(9)/4

def xi(t):
    s=acb(arb(1)/2,t)
    return (s*(s-1)*(-s*arb.pi().log()/2).exp()*(s/2).gamma()*s.zeta()/2).real

def bracket(t):
    # Só a mudança de sinal é usada na prova de existência.
    lo,hi=t-arb('1e-6'),t+arb('1e-6')
    assert xi(lo)*xi(hi)<0
    return lo.union(hi)

def interpolate():
    ctx.prec=160
    assert xi(arb(14))*xi(arb(15))<0
    nodes=[]
    last=10**9
    for j in range(1,d+1):
        height=arb(44000)/(2*j-1)
        k=min(int(height.zeta_nzeros().unique_fmpz()),last-1)
        assert k>0
        last=k
        g=bracket(acb.zeta_zero(k).imag)
        assert 15<g and g<45000
        if nodes: assert nodes[-1]>g
        nodes.append(g)
    B=arb(0)
    for i,x in enumerate(nodes):
        b=x*x+U
        for j,y in enumerate(nodes):
            if i!=j: b*=((x*x+U)/(x*x-y*y))**2
        B+=b
    R=1/(arb(T)**2-1)
    M=B*(1+R*(45000**2+U))**(2*(d-1))
    eps=6*arb(T).log()/T
    assert M<3300000000 and M*eps<arb('0.29')
    print('128 intervalos disjuntos. B, M, eps, M eps:',*[x.str(13) for x in (B,M,eps,M*eps)])
    assert (1-arb(2)/198)**2/228-eps*(1+2*R)**2>arb(1)/250
    # cota de erro multiplicada por 250 * 228^k, no primeiro índice
    # e limite de sua razão sucessiva, d0 > 9/10.
    base=250*30*18*arb(10)**(-arb(54)/10)
    ratio=arb(29)/18*912*arb(10)**(-arb(36)/10)
    assert base<1 and ratio<1
    print('erro normalizado, cota inicial e razao:',base.str(10),ratio.str(10))

def gram():
    # Controle no centro 9/4, independente da escolha dos 128 nós.
    ctx.prec=6144
    ctx.cap=2*d+2
    z=arb_series([U,-200])
    s=z.sqrt()+arb(1)/2
    f=s*(s-1)*(s/2).gamma()*(-s*arb.pi().log()/2).exp()*s.zeta()/2
    g=-f.derivative()/f
    P=ortho([g[j] for j in range(2*d)],d,0)
    ctx.prec=192
    radius=200/(arb(T)**2-1)
    B=sum(sum(abs(c)*radius**j for j,c in enumerate(p))**2 for p,_ in P)
    assert B<66
    print('Norma de avaliacao ao quadrado, cota no centro 9/4:',B.str(15))

if __name__=='__main__':
    interpolate()
    gram()
