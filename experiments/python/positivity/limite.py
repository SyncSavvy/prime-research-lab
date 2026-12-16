from hankel_xi import *
def ortho(m,r,h):
    # Linhas de L^(-1) são os coeficientes ortonormais.
    L=[]
    for j in range(r):
        row=[]
        for k in range(j):
            row.append((m[j+k+h]-sum(x*y for x,y in zip(row,L[k])))/L[k][k])
        p=m[2*j+h]-sum(x*x for x in row)
        assert p>0
        L.append(row+[p.sqrt()])
    out=[]
    for j in range(r):
        P=[-sum(L[j][i]*out[i][0][k] for i in range(k,j))/L[j][j] for k in range(j)]+[1/L[j][j]]
        out.append((P,arb(1)))
    return out

def bound(pol,h,T):
    R=arb(200)/T**2
    # |Im w^a| <= (j+1+h)/T * R^a  (|delta|<=1/2)
    v=[(j+1+h)*R**j for j in range(len(pol))]
    return 2*R**(1+h)/T**2*sum(sum(abs(x)*y for x,y in zip(p,v))**2/n for p,n in pol)

if __name__=='__main__':
    ctx.prec=6144
    r=128
    m=moments(r)
    for h in [0,1]:
        pol=ortho(m,r,h)
        print(h,pol[-1][1].str(10))
        for T in [200,500,1000,2000,3000,5000,10000,100000,10**6]:
            print(T,bound(pol,h,T).str(8))
