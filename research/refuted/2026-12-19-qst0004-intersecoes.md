# QST-0004 · Interseções inteiras espúrias

## 1. Multiplicidade 2 ($n = 66$, `SES-0037`)

Para $n = 66$ ($m = c(66) = 4$, somas $\{67, 35, 25, 17\}$), os círculos de somas $(67, 25)$ e $(35, 17)$ passam pelo ponto inteiro $(1, 26)$ (e por $(26, 1)$), com $1 \cdot 26 = 26 \neq 66$. De fato:
$$(27 - 67)(27 - 25) = (27 - 35)(27 - 17) = -80 = 2(26 - 66).$$
Isso refuta a heurística de selecionar todos os cruzamentos inteiros (ou mesmo cruzamentos de multiplicidade $\ge 2$) como pontos da hipérbole $xy = n$.

## 2. Multiplicidade 3 ($n = 360$, `REV-0017` / `EXP-0013`)

Busca adversarial sistemática em $1 \le n \le 1000$ (`experiments/python/qst0004_diagonal_audit.py`) identificou o menor contraexemplo inteiro de **multiplicidade espúria 3**: para $n = 360$ ($m = c(360) = 12$), o ponto inteiro $(12, 50)$ (e $(50, 12)$, com $x + y = 62$ e $xy = 600 \neq 360$) pertence simultaneamente a **três** circunferências diagonais com pares de índices dois a dois disjuntos:
- $(182, 66)$: $(62 - 182)(62 - 66) = (-120)(-4) = 480 = 2(600 - 360)$,
- $(94, 77)$: $(62 - 94)(62 - 77) = (-32)(-15) = 480 = 2(600 - 360)$,
- $(42, 38)$: $(62 - 42)(62 - 38) = (20)(24) = 480 = 2(600 - 360)$.

Outros casos de multiplicidade espúria 3 surgem em $n = 720, 840, 936, 960$. Isso refuta também qualquer heurística do tipo "multiplicidade $\ge 3$" e confirma a nitidez estrutural do teorema de multiplicidade máxima ($m - 1 > \lfloor m/2 \rfloor$ para $m \ge 3$): a seleção dos pontos da hipérbole requer a família completa e o critério de multiplicidade máxima $m - 1$, não um limiar fixo. Ambos os contraexemplos (`n = 66` e `n = 360`) foram formalizados em `formal/PrimeLab/Geometry/DiagonalCircles.lean` (`spurious_counterexample_66`, `spurious_mult3_counterexample_360`).

