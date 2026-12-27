# Prime Research Lab — Collected Papers (Volume Científico Consolidado)

Este diretório contém o código-fonte LaTeX completo, o estilo editorial, as 10 figuras vetoriais em TikZ/PGFPlots, a bibliografia unificada e o volume compilado `Prime_Research_Lab_Collected_Papers.pdf` (78 páginas), consolidando todos os artigos, demonstrações, revisões independentes, experimentos e formalizações em Lean 4 do repositório `SyncSavvy/prime-research-lab` (base canônica `main`, commit `4cd89bf`, 27 de dezembro de 2026).

## Estrutura dos arquivos

- `Prime_Research_Lab_Collected_Papers.tex` — documento mestre (`book`, A4, pt-BR).
- `Prime_Research_Lab_Collected_Papers.pdf` — volume compilado e validado (0 erros, 0 avisos de referências/citações/BibTeX).
- `styles/primelab-book.sty` — capa institucional, paletas semânticas e caixas `tcolorbox` para os 4 níveis epistêmicos (`FORMALLY_VERIFIED`, `VERIFIED_INFORMALLY`, `PROOF_PROPOSED`, `OPEN`/`CONJECTURED`).
- `bibliography.bib` — bibliografia unificada (56 referências verificadas).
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
