# QST-0004 · O sinal de 270° na última seta

Hipótese de INB-0041. A camada seguinte nasce se e somente se a última seta visível aponta para baixo. Considerar estados finais da cadeia móvel completa.

- A última seta **local** ainda é a mais recente apenas enquanto a fase exata pertence a $[0,\pi]$. Ela chega a 180° na coluna anterior ao nascimento.
- A última **móvel**, observada antes do passo, marca 270° em 6 sem nascimento em 7. Em 8 marca 180° apesar do nascimento em 9.
- Observada após o passo, a mesma móvel antiga marca 270° em 11 sem nascimento. Em 16 marca 90° apesar do nascimento. A recém-nascida começa em 0°.
- A extensão local retida da **futura** camada 3 marca 270° em 6, 7 e 8. Essa direção não seleciona a coluna 8 entre as três.

Os exemplos estão em <code>moving_examples</code> e a extensão em <code>future_plateau</code> de [LayerClocks.lean](../../formal/PrimeLab/Geometry/LayerClocks.lean). Ver [THM-0034](../theorems/THM-0034.md) e [EXP-0019](../../experiments/results/qst0004_layer_clocks.json).
