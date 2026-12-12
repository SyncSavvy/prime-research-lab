# Artigo: Geometria Multiplicativa dos Inteiros Positivos

- **Arquivo fonte:** `main.tex`
- **Bibliografia compartilhada:** `../bibliography.bib`
- **IDs vinculados:** `DEF-0001`..`DEF-0004`, `THM-0001`, `THM-0002`, `LEM-0001`, `LEM-0002`, `CON-0001`, `INV-0001`, `INV-0002`

## Compilação Reproduzível

```bash
latexmk -pdf -interaction=nonstopmode -halt-on-error main.tex
```

Ou manualmente:

```bash
pdflatex -interaction=nonstopmode -halt-on-error main.tex
bibtex main
pdflatex -interaction=nonstopmode -halt-on-error main.tex
pdflatex -interaction=nonstopmode -halt-on-error main.tex
```
