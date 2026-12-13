# Prompt de Entrada — Antigravity Task Dispatcher (`Issue #21`)

> **Aviso de governança:** Este dispatcher é uma ferramenta local sob demanda (**`--dry-run` por padrão**). Ele **não** instala scheduler autônomo em segundo plano, **não** habilita API paga, **não** autoaprova demonstrações e **não** faz merge na `main` sem revisão humana de Mateus Nunes.

---

## 1. Como Mateus Aciona o Antigravity (Comandos Prontos)

### Modo `AUTO` (seleciona 1 única tarefa pronta, alternando `SCI`/`ENG` em empate)
> Execute 1 ciclo do Task Dispatcher do Prime Research Lab no modo **AUTO** (`npm run dispatch -- --mode=AUTO`). Siga integralmente `prompt.txt`, `AGENTS.md` e `agents/prompts/dispatcher.md`: sincronize `origin/main`, selecione apenas **uma** tarefa `ready`, trabalhe em branch/worktree dedicada, rode os testes obrigatórios, abra um PR independente (sem merge na `main`) e encerre o ciclo sem iniciar investigações adicionais.

### Modo somente Engenharia (`ENG` — UI, bugs, visualizações, infraestrutura)
> Execute 1 ciclo do Task Dispatcher no modo **ENG** (`npm run dispatch -- --mode=ENG`). Selecione apenas 1 tarefa `[ENG]` pronta (ex.: Issues #18, #19, #20), sem iniciar investigação científica, rode os testes/build e abra um PR independente.

### Modo somente Ciência (`SCI` — teoremas, experimentos, Lean 4, revisão)
> Execute 1 ciclo do Task Dispatcher no modo **SCI** (`npm run dispatch -- --mode=SCI`). Selecione apenas 1 tarefa `[SCI]` pronta (ex.: Issue #15), respeitando `research/registry.json`, zero `sorry` e sem autoaprovação.

### Modo somente Publicação (`PUB` — resumos humanos, diário científico, catálogo)
> Execute 1 ciclo do Task Dispatcher no modo **PUB** (`npm run dispatch -- --mode=PUB`). Selecione apenas 1 tarefa `[PUB]` pronta sem alterar resultados científicos.

### Modo exclusivo Engenharia + Publicação (`ENG_PUB` — estabilização sem tocar `SCI`)
> Execute 1 ciclo do Task Dispatcher no modo **ENG_PUB** (`npm run dispatch -- --mode=ENG_PUB`). Seleciona exclusivamente 1 tarefa `[ENG]` ou `[PUB]` pronta (ignorando `[SCI]` e `[OPS]`), ideal para ciclos de estabilização de interface, visualização e catálogo.

---

## 2. Convenção de Metadados nas GitHub Issues

| Dimensão | Valores Canônicos | Exemplos |
| :--- | :--- | :--- |
| **Prefixo de faixa** | `[SCI]`, `[ENG]`, `[PUB]`, `[OPS]` | `#15` → `SCI`, `#16` → `PUB`, `#18`–`#20` → `ENG`, `#21` → `OPS` |
| **Prioridade** | `[P0]`, `[P1]`, `[P2]`, `[P3]` (ou label `P0`–`P3`) | `P0` crítica > `P1` alta > `P2` padrão > `P3` baixa |
| **Estado operacional** | `ready`, `in-progress`, `blocked`, `review`, `done` | Issue com PR aberto vinculado é tratada automaticamente como `review` |
| **Dependências** | `Depende de #NN` / `Depends on THM-XXXX` no corpo da issue | Tarefa permanece inelegível até dependência estar `done` / verificada |

---

## 3. Comando Local do CLI

```bash
# Inspecionar seleção determinística em modo seguro (dry-run, padrão)
npm run dispatch -- --mode=AUTO
npm run dispatch -- --mode=ENG
npm run dispatch -- --mode=SCI
npm run dispatch -- --mode=PUB

# Priorizar explicitamente um conjunto de issues em um ciclo local
npm run dispatch -- --mode=AUTO --prioritize-issues=18,19,20 --max-steps=12 --max-minutes=30

# Registrar início de execução local explícita no checkpoint
npm run dispatch -- --mode=AUTO --prioritize-issues=18,19,20 --execute-local

# Recuperação após interrupção (retomar ou recolocar na fila)
npm run dispatch -- --mode=AUTO --recover=resume
npm run dispatch -- --mode=AUTO --recover=requeue --execute-local
```

---

## 4. Contrato Obrigatório de Cada Ciclo (1 Tarefa por Vez)

1. **Sincronizar e ler contexto:** `git fetch origin`, verificar `origin/main`, ler `prompt.txt`, `AGENTS.md`, `CONTEXT.md`, `STATE.json`, `research/registry.json` e `research/pending/dispatcher-state.json`.
2. **Deduplicação e conflito de arquivos:** Nunca duplicar tarefa já em revisão (PR aberto vinculado) e nunca executar PR concorrente tocando o mesmo arquivo sem coordenação (`CONCURRENT_PR_FILE_CONFLICT`).
3. **Orçamento e checkpoint:** Limite rígido de **1 tarefa por ciclo**, máximo de `maxSteps` passos e `maxMinutes` minutos. Ao atingir limite ou bloqueio, registrar motivo real em `dispatcher-state.json` e encerrar com checkpoint limpo.
4. **Qualidade e entrega:** Criar branch/worktree dedicada, rodar `validate:registry`, `check:lean-policy`, `npm test`, `npm run check`, `npm run build` (e `lake build` se tocar em `formal/`), publicar PR independente sem merge na `main` e encerrar.
