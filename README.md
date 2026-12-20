# Prime Research Lab

**[Abrir o Prime Research Lab no navegador](https://syncsavvy.github.io/prime-research-lab/)** · [Biblioteca canônica](https://syncsavvy.github.io/prime-research-lab/library/) · [Investigações](https://syncsavvy.github.io/prime-research-lab/investigations/)

Laboratório científico aberto dedicado à investigação dos **números primos**, integrando documentação matemática interativa (**Astro Starlight + React + TypeScript + MDX + KaTeX**), registro canônico auditável, experimentação computacional exata, artigos científicos em **LaTeX**, formalização em **Lean 4 + Mathlib** e pesquisa assistida por inteligência artificial.

- **Repositório oficial:** https://github.com/SyncSavvy/prime-research-lab
- **Direção científica:** Mateus Nunes / SyncSavvy
- **Protocolo permanente:** [`prompt.txt`](./prompt.txt) e [`AGENTS.md`](./AGENTS.md)

---

## Como Iniciar Localmente (Windows e Linux)

Nenhuma chave de API paga é necessária para desenvolver, testar ou executar o orquestrador em modo `--dry-run`.

### Pré-requisitos
- **Node.js** `>= 20.11` (testado com Node `v24.13.1` / npm `11.8.0`)
- **Python 3** (para experimentos em `experiments/python/`)
- *Opcional — Formalização:* **Lean 4 (`elan` / `lake`)** — ver [`src/content/docs/formal-methods/lean4-mathlib.mdx`](./src/content/docs/formal-methods/lean4-mathlib.mdx)
- *Opcional — Artigos PDF:* **MiKTeX** (Windows) ou **TeX Live** (`latexmk` / `pdflatex`)

### Windows (PowerShell)
```powershell
git clone https://github.com/SyncSavvy/prime-research-lab.git
cd prime-research-lab
npm ci
npm run dev
```

### Linux / macOS
```bash
git clone https://github.com/SyncSavvy/prime-research-lab.git
cd prime-research-lab
npm ci
npm run dev
```

A interface Starlight abrirá localmente em `http://localhost:4321` (página principal de trabalho: `/investigations/`).

---

## Comandos Principais

| Comando | Descrição |
| :--- | :--- |
| `npm run dev` | Inicia o servidor de desenvolvimento Astro Starlight + React + KaTeX |
| `npm run check` | Executa validação do registro, política Lean zero-sorry, `astro check` e `tsc --noEmit` |
| `npm run build` | Gera o build estático de produção em `dist/` |
| `npm test` | Executa testes unitários (Vitest) de registro, matemática exata e orquestrador |
| `npm run validate:registry` | Valida `research/registry.json` contra JSON Schema, caminhos, DAG acíclico e gates |
| `npm run check:lean-policy` | Garante ausência de `sorry`, `admit`, `sorryAx` e `axiom` em `formal/PrimeLab/` |
| `npm run experiment:ts` | Executa `EXP-0001` (verificação exata do monoide e adição transportada $\oplus$) |
| `python experiments/python/divisor_and_dirichlet_exp.py` | Executa `EXP-0002` ($c(n)$, $k^2-h^2=4n$ e série de Dirichlet) |
| `npm run orchestrate -- --dry-run` | Executa o orquestrador de agentes em modo seguro (sem custo ou API externa) |
| `npm run dispatch -- --mode=AUTO` | Despacha 1 única tarefa pronta (modos `SCI`, `ENG`, `PUB`, `AUTO`; `--dry-run` por padrão) |
| `npm run ingest:chatgpt -- --title "..." --file nota.md` | Arquiva uma nova contribuição do ChatGPT em `research/inbox/` |

---

## Arquitetura do Monorepositório

- `src/content/docs/` — 12 linhas de pesquisa, painel **Investigations**, dossiês `INV-0001`..`INV-0004`, métodos formais e publicações.
- `src/components/` — 14 componentes científicos reutilizáveis (`Definition`, `Theorem`, `Lemma`, `Proof`, `Conjecture`, `OpenProblem`, `Counterexample`, `LeanProof`, `ResearchStatus`, `ResearchHistory`, `DependencyGraph`, `PrimeFactorization`, `MultiplicativeSpace`, `DivisorGeometry`).
- `research/` — Registro canônico (`registry.json`), JSON Schema (`schemas/`), `inbox/`, `pending/`, `refuted/`, `reviews/`, `sessions/`, `dependencies/`.
- `formal/` — Projeto **Lean 4 + Mathlib** (`v4.14.0`) com biblioteca certificada `PrimeLab`.
- `papers/` — Artigos científicos em **LaTeX** (`multiplicative-geometry/`, `divisor-geometry/`, `riemann-zeta/`) e `bibliography.bib`.
- `experiments/` — Experimentos reproduzíveis exatos em TypeScript e Python + saídas em `results/`.
- `agents/` — Papéis independentes (`orchestrator`, `researcher`, `experimentalist`, `formalizer`, `reviewer`, `publisher`) e prompts em `agents/prompts/`.
- `.github/` — Workflows CI (`ci-web-and-registry.yml`, `ci-lean.yml`, `ci-latex.yml`, `research-orchestrator.yml`) e templates de PR/Issue.

---

## Como Encaminhar Contribuições do ChatGPT

O ChatGPT atua como colaborador científico externo. Para incorporar novas conversas, conjecturas, demonstrações ou correções:

1. Salve o trecho relevante (sem dados pessoais ou segredos) em um arquivo de texto ou abra a issue usando o template `.github/ISSUE_TEMPLATE/chatgpt-ingestion.md`.
2. Execute `npm run ingest:chatgpt -- --title "Título" --file caminho.txt` para registrar em `research/inbox/<data>-INB-XXXX.md`.
3. Encaminhe o material ao agente de desenvolvimento/formalização em uma branch `research/<id>-<slug>`. Cada afirmação será analisada criticamente, testada contra contraexemplos, vinculada ao registro canônico e formalizada em Lean quando viável.

Consulte [`CONTRIBUTING.md`](./CONTRIBUTING.md) (incluindo a configuração obrigatória de **Branch Protection / Rulesets** no GitHub para bloquear merges com CI reprovado), [`RESEARCH.md`](./RESEARCH.md) e [`CONTEXT.md`](./CONTEXT.md) para detalhes de governança e continuidade.
