# Prime Research Lab — Collected Papers (Volume Científico Consolidado)

Este diretório reúne o código-fonte LaTeX, o estilo, 10 figuras vetoriais e a bibliografia. A compilação da main em `de76fd0` (28/12/2026) gerou 83 páginas. Os PDFs estão nos [artefatos do workflow LaTeX](https://github.com/SyncSavvy/prime-research-lab/actions/runs/52341061142). O [procedimento de conferência](../../research/PUBLICATION.md) distingue os enunciados certificados das propostas e sínteses.

## Estrutura dos arquivos

- `Prime_Research_Lab_Collected_Papers.tex` — documento mestre (`book`, A4, pt-BR).
- `Prime_Research_Lab_Collected_Papers.pdf` — volume compilado e validado (0 erros, 0 avisos de referências/citações/BibTeX).
- `styles/primelab-book.sty` — capa institucional, paletas semânticas e caixas `tcolorbox` para os 4 níveis epistêmicos (`FORMALLY_VERIFIED`, `VERIFIED_INFORMALLY`, `PROOF_PROPOSED`, `OPEN`/`CONJECTURED`).
- `bibliography.bib` — bibliografia unificada (61 entradas bibliográficas).
- `chapters/00-frontmatter.tex` a `12-indice-cientifico.tex` — abertura, 9 capítulos temáticos, 2 apêndices técnicos (Lean 4 e certificados/contraexemplos) e índice mestre dos 103 registros canônicos.
- `figures/` — 10 figuras vetoriais puras em TikZ e PGFPlots (sem dependências externas).

## Como compilar localmente

Requer `pdflatex` e `bibtex` (MiKTeX ou TeX Live com `tcolorbox`, `tikz`, `pgfplots`, `lmodern`, `babel-portuges`, `booktabs`, `longtable`, `hyperref`):

```bash
cd papers/collected-papers
pdflatex -interaction=nonstopmode -halt-on-error Prime_Research_Lab_Collected_Papers.tex
bibtex Prime_Research_Lab_Collected_Papers
pdflatex -interaction=nonstopmode -halt-on-error Prime_Research_Lab_Collected_Papers.tex
pdflatex -interaction=nonstopmode -halt-on-error Prime_Research_Lab_Collected_Papers.tex
```
