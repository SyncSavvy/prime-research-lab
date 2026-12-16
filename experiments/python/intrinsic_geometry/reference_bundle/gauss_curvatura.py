"""Python 3, numpy, scipy e mpmath. Sem arquivos de entrada. Leva cerca de um minuto."""
import numpy as np
import mpmath as mp
from scipy.special import expi, exp1
from math import isqrt
import csv

def mu_list(L):
    mu=[0,1]
    for n in range(2,L+1):
        mu.append(-sum(mu[d] for d in range(1,n) if n%d==0))
    return mu

def models(N,zeros):
    x=N+0.5
    u=np.log(x)
    M=int(max(N)).bit_length()-1
    mu=mu_list(M)
    base=np.zeros(len(N))
    waves=np.zeros((len(zeros),len(N)))
    for k in range(1,M+1):
        if not mu[k]:continue
        mask=N>=2**k
        t=u[mask]/k
        # Integral de x a infinito = soma E1(2j log x)
        I=sum(exp1(2*j*t) for j in range(1,29))
        base[mask]+=mu[k]/k*(expi(t)-np.log(2)+I)
        waves[:,mask]+=-2*mu[k]/k*expi(zeros[:,None]*t).real
    return expi(u),base,waves

def run(zeros):
    from espectro_local import estimate
    local=np.array([complex(z) for z in estimate()])
    print("estimativas locais e erros",local,abs(local-zeros[:len(local)]))
    N=np.unique(np.rint(np.geomspace(10000,1000000,601)).astype(int))
    a=np.ones(N[-1]+1,bool);a[:2]=False
    for p in range(2,isqrt(int(N[-1]))+1):
        if a[p]:a[p*p::p]=False
    pi=a.cumsum()[N]
    li,base,W=models(N,zeros)
    series={'li':li,'base':base}
    _,_,localW=models(N,local[:5])
    series["local5"]=base+localW.sum(axis=0)
    S=W.cumsum(axis=0)
    for k in (1,5,10,30,100,300):
        series['Z'+str(k)]=base+S[k-1]
    for label,y in series.items():
        e=pi-y
        print(label,'rmse, mae, max, ultimo',*[round(v,5) for v in (np.mean(e**2)**.5,np.mean(abs(e)),max(abs(e)),y[-1])])
    print('correlacao apos base',np.corrcoef(pi-base,S[-1])[0,1])
    print('rmse metades',[(np.mean((pi-base)[i:j]**2)**.5,np.mean((pi-series['Z300'])[i:j]**2)**.5) for i,j in [(0,300),(300,601)]])
    with open('gauss_601.csv','w',newline='') as f:
        w=csv.writer(f);w.writerow(['N','x','pi',*series]);w.writerows(zip(N,N+.5,pi,*series.values()))
    # Verificação da identidade de Hadamard por uma diferença de métricas.
    mp.mp.dps=32
    def V(s):
        return float(mp.diff(lambda z:mp.log(mp.zeta(z)),s,2))
    for s in (1.2,2.,4.):
        exact=V(s)-V(3.)
        for k in (10,100,300):
            z=zeros[:k]
            poles=1/(s-1)**2-1/4
            triv=sum((1/(s+2*j)**2-1/(3+2*j)**2) for j in range(1,100001))
            pred=poles-triv-2*np.real(np.sum(1/(s-z)**2-1/(3-z)**2))
            print('V(s)-V(3)',s,k,exact,pred,'erro',abs(exact-pred))
if __name__=='__main__':
    mp.mp.dps=20
    run(np.array([complex(mp.zetazero(i)) for i in range(1,301)]))
