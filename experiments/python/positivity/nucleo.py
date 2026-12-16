"""Certificado racional para 0 <= a <= 2/100² e 0 <= b <= 1/100⁴.
Python 3 + sympy. Execute sem -O. Nenhum zero da zeta entra aqui.
"""
import sympy as s
x,a,b,y=s.symbols('x a b y')
Q=s.Rational
A,B=Q(2,100**2),Q(1,100**4)
def D(f):
    return x*s.diff(f,x)
def E(f):
    return s.expand(2*D(f)+(Q(1,2)-2*x)*f)
p=2*x*x-3*x
P=p+a*E(E(p))+b*E(E(E(E(p))))
U=Q(21,10)*x*x*sum(((x-3)/20)**j/s.factorial(j) for j in range(5))
def lower(c):
    return sum(C if l+m==0 else min(C,0)*A**l*B**m
               for (l,m),C in s.Poly(c,a,b).terms())
def check(name,f,upper=False):
    poly=s.Poly(f,x)
    n=poly.degree()
    # [3,40) via x=(3+40y)/(1+y); [40,infinito) via x=40+y.
    finite=sum(c*(3+40*y)**j*(1+y)**(n-j) for (j,),c in poly.terms())
    coeff=[lower(c) for c in s.Poly(finite,y).all_coeffs()]
    assert min(coeff)>=0
    if upper:
        tail=[lower(c) for c in s.Poly(f.subs(x,y+40),y).all_coeffs()]
    else:
        tail=s.Poly(f.subs(x,y+40),y,a,b).coeffs()
    assert min(tail)>=0
    print(name,'grau',n,'minimo finito',min(coeff),'minimo cauda',min(tail))
check('inferior',P-Q(99,100)*x*x)
check('superior',U-P,True)
check('derivada',D(P))
check('inclinacao',7*P-D(P))
check('curvatura',x*P**2/2-P*D(D(P))+D(P)**2)
def exp_lower(t):
    return sum(t**j/s.factorial(j) for j in range(41))
X=Q(31,10)
u2=Q(210,99)*16*(3*X+7)**2/exp_lower(Q(19,20)*3*X-(X-3)/20)
ratio=(Q(3,2)**4)*(Q(8,3)**2)/exp_lower(Q(19,20)*5*X)
assert u2<Q(132,100) and ratio<Q(1,1000)
assert u2/(1-ratio)<Q(133,100)
print('U2, razao e soma, cotas arredondadas para exibicao',*[v.evalf(12) for v in (u2,ratio,u2/(1-ratio))])
print('OK',s.__version__)
