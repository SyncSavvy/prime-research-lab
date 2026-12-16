"""INV-0009 VII. Python 3.10+, biblioteca padrão. Modelo, sem dados da zeta."""
from fractions import Fraction as F
from math import prod

def check(r=128):
    U, H, delta = F(9, 4), 10**13, F(1, 4)
    y = [F(44000, 2*j-1)**2 for j in range(1, r+1)]
    R = 1/(H**2-delta**2)
    L = 1/(max(y)+U)
    B = sum((v+U)*prod((v+U)/(v-t) for t in y if t != v)**2 for v in y)
    M = B*(1+R/L)**(2*r-2)
    if not (0 < R < L and 0 < M < 3300000000 and 2*R*M < F(7,10**17)):
        raise ArithmeticError('limite uniforme')
    print('ordem',r,'M < 3300000000, 2RM < 7e-17')
    # w = 1/(a+(H-i delta)^2). Pares de racionais representam complexos.
    def mul(z,v):
        x,b=z
        u,d=v
        return x*u-b*d,x*d+b*u
    for a in (F(0),F(1),U):
        A,D=a+H**2-delta**2,2*H*delta
        w=A/(A*A+D*D),D/(A*A+D*D)
        q=(F(1),F(0))
        for v in y:
            q=mul(q,(w[0]-1/(a+v),w[1]))
        C=mul(w,mul(q,q))
        for k in range(8):
            u=mul(C,w)
            det=4*(C[0]*mul(u,w)[0]-u[0]**2)
            if not (det == -4*(C[0]**2+C[1]**2)*w[1]**2 < 0):
                raise ArithmeticError((a,k))
            C=u
        print('a =',a,'k = 0..7, determinante negativo na ordem',r+2)
if __name__=='__main__':
    check()
