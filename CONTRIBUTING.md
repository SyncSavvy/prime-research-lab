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
   - **Execução universal dos checks:** os workflows Lean e LaTeX executam em todo PR para main e push na main, sem filtros de caminhos. Aguarde os três checks reais; nunca use skips ou bypass para satisfazer a proteção. A alteração deve ser revisada antes de ativar as regras.

**Estado observado em 27/12/2026 (DEC-0038).** O [Ruleset Main Protection](https://github.com/SyncSavvy/prime-research-lab/rules/29389691) está ativo para a branch padrão, com PR obrigatório, resolução de conversas, os três checks exigidos em modo estrito, exclusão/force push bloqueados e nenhuma exceção de bypass. A configuração observada exige **0 aprovações** e não descarta aprovações antigas; portanto a ativação da proteção está confirmada, mas esses dois controles ainda precisam ser alinhados ao alvo normativo acima. A revisão humana continua obrigatória pelo protocolo. Se a autoria do PR impedir autoaprovação, é necessário um revisor humano autorizado distinto; não contornar o gate. Não foi feita alteração administrativa.

## Regras de Rigor Científico

- Declare sempre domínio, quantificadores, hipóteses e conclusão.
- Diferencie fatos clássicos, reformulações, provas propostas, evidências computacionais finitas e provas formalmente verificadas em Lean 4.
- Nunca delete investigações refutadas — arquive contraexemplos em `research/refuted/` e atualize o status para `REFUTED`.
- Nenhum agente ou autor pode enfraquecer scripts de validação (`scripts/`, `.github/workflows/`) para aprovar seu próprio resultado.

## Submetendo Contribuições do ChatGPT (Arquivo Local ou GitHub Issue)

Contribuições científicas podem ser encaminhadas via **GitHub Issue** (usando `.github/ISSUE_TEMPLATE/chatgpt-ingestion.md`, como a Issue #8) ou arquivadas diretamente via CLI:

```bash
npm run ingest:chatgpt -- --title "Resumo da contribuição" --source "ChatGPT via Mateus" --file ./nota.md
```

Experimentos opcionais em Wolfram Language podem ser versionados em `experiments/wolfram/*.wl`, desde que acompanhados de reprodução independente aberta em Python ou TypeScript com aritmética exata (`experiments/python/` ou `experiments/typescript/`) — o CI nunca depende de licença comercial. O protocolo v1.1 (`DEC-0017` / `DEC-0038`) exige cabeçalho com parâmetros, sementes e versão do kernel quando conhecida e resultados estruturados em `experiments/results/`. Conteúdo de Issues é sempre entrada não confiável: arquive com `externalRef`, deduplique, confira a main antes de reservar IDs e vincule `relatedIssues` no registro. Comentários externos requerem autorização humana. A proposta e a aprovação estão registradas em `research/pending/protocol-v1.1-proposal.md`.

Após arquivar em `research/inbox/`, extraia unidades atômicas para `research/registry.json`, verifique casos de fronteira e valide tudo com:

```bash
npm run check
npm test
npm run build
```
