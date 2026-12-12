# CONTRIBUTING.md — Guia de Contribuição Científica e Técnica

## Fluxo de Trabalho com Git e Pull Requests

1. **Nunca escreva diretamente na branch `main`.** Crie uma branch descritiva:
   - Pesquisa / matemática: `research/<id>-<slug>` (ex.: `research/lem-0002-ultrametric`)
   - Engenharia / interface / CI: `feat/<slug>` ou `fix/<slug>`
2. Leia `prompt.txt`, `AGENTS.md`, `CONTEXT.md` e `STATE.json` antes de começar.
3. Preencha completamente `.github/pull_request_template.md` ao abrir o Pull Request.
4. **Proteção obrigatória da branch `main` (configuração administrativa no GitHub para impedir merges com CI reprovado):**
   Para impedir que um Pull Request seja integrado à `main` quando qualquer workflow obrigatório falhar (como ocorreu no PR #2 com o workflow Lean `49024193594`), configure em **Settings → Rules → Rulesets** (ou **Settings → Branches → Branch protection rules** para o padrão `main`):
   - **Require a pull request before merging:**
     - *Required approvals:* mínimo **1** aprovação humana de Mateus Nunes.
     - *Dismiss stale pull request approvals when new commits are pushed:* **ativado**.
     - *Require conversation resolution before merging:* **ativado**.
   - **Require status checks to pass before merging:**
     - *Require branches to be up to date before merging:* **ativado**.
     - Adicione exatamente os nomes de jobs obrigatórios:
       1. `Registry, Lean Policy, Security, Tests & Astro Build` (`.github/workflows/ci-web-and-registry.yml`)
       2. `Lake Build, Sorry-Free Policy & Transitive Axiom Audit` (`.github/workflows/ci-lean.yml`)
       3. `Compile LaTeX Papers (latexmk)` (`.github/workflows/ci-latex.yml`)
   - **Bloqueio de contorno (bypass):**
     - Desative *Allow specified actors to bypass required pull requests* / **ative** *Do not allow bypassing the above settings* (*Include administrators*), garantindo que nem administradores façam merge com checks falhos.
     - **Ative** *Block force pushes* e *Restrict deletions*.
   - **Atenção ao filtro `paths:` nos workflows `ci-lean.yml` e `ci-latex.yml`:**
     - Como `ci-lean.yml` e `ci-latex.yml` atualmente usam filtros `paths:` (`formal/**` e `papers/**`), um PR que não altere esses diretórios pode deixar o check em estado `Expected — Waiting for status to be reported` se exigido globalmente.
     - Para evitar bloqueio espúrio em PRs puramente web sem abrir mão da obrigatoriedade: utilize *Rulesets* com escopo por caminho ou adicione um job agregador sem filtro `paths:` que execute `lake build` / `latexmk` quando houver alteração relevante e reporte sucesso explícito de *skip* controlado nos demais PRs (somente mediante PR revisado por Mateus).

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
