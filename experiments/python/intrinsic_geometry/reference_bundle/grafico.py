import numpy as np,matplotlib.pyplot as plt
d=np.genfromtxt('gauss_601.csv',delimiter=',',names=True)[-151:]
fig,ax=plt.subplots(figsize=(8.5,3.12))
for col,l,c,w in [('pi','Desvio real','#1a3350',1.6),('local5','5 pares locais','#d2772b',1.4),('Z300','300 pares de referência','#009983',1.0)]:
 ax.plot(d['N']/1000,d[col]-d['base'],label=l,color=c,lw=w)
ax.spines[:].set_visible(False);ax.grid(axis='y',alpha=.2);ax.legend(loc='lower center',bbox_to_anchor=(.5,1),frameon=False,ncol=3);ax.set_xlabel('N em milhares');ax.set_ylabel('Diferença para a base');ax.margins(x=.01);fig.tight_layout(pad=.45);fig.savefig('gauss.png',dpi=170)
