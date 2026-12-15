import mpmath as m
from espectro_local import estimate
m.mp.dps=40
ref=[m.zetazero(j) for j in range(1,7)]
for dig in [60,100,130,140,150,160,180,200]:
    try:
        z=estimate(dig=dig)
        print(dig,len(z),*[m.nstr(min(abs(r-u) for u in z),4) for r in ref])
    except Exception as e:
        print(dig,str(e))
