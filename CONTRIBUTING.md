# CONTRIBUTING.md — Guia de Contribuição Científica e Técnica

## Fluxo de Trabalho com Git e Pull Requests

1. **Nunca escreva diretamente na branch `main`.** Crie uma branch descritiva:
   - Pesquisa / matemática: `research/<id>-<slug>` (ex.: `research/lem-0002-ultrametric`)
   - Engenharia / interface / CI: `feat/<slug>` ou `fix/<slug>`
2. Leia `prompt.txt`, `AGENTS.md`, `CONTEXT.md` e `STATE.json` antes de começar.
3. Preencha completamente `.github/pull_request_template.md` ao abrir o Pull Request.
4. **Proteção de branch recomendada (etapa manual administrativa no GitHub):**
   - Em *Settings → Branches → Branch protection rules* para `main`, habilite:
     - *Require a pull request before merging* (mínimo 1 aprovação humana de Mateus Nunes)
     - *Require status checks to pass* (`Registry, Lean Policy, Tests & Astro Build`, e `Lake Build` quando `formal/` for alterado)
     - *Do not allow force pushes*

## Regras de Rigor Científico

- Declare sempre domínio, quantificadores, hipóteses e conclusão.
- Diferencie fatos clássicos, reformulações, provas propostas, evidências computacionais finitas e provas formalmente verificadas em Lean 4.
- Nunca delete investigações refutadas — arquive contraexemplos em `research/refuted/` e atualize o status para `REFUTED`.
- Nenhum agente ou autor pode enfraquecer scripts de validação (`scripts/`, `.github/workflows/`) para aprovar seu próprio resultado.

## Submetendo Contribuições do ChatGPT

```bash
npm run ingest:chatgpt -- --title "Resumo da contribuição" --source "ChatGPT via Mateus" --file ./nota.md
```

Após arquivar em `research/inbox/`, extraia unidades atômicas para `research/registry.json`, verifique casos de fronteira e valide tudo com:

```bash
npm run check
npm test
npm run build
```
