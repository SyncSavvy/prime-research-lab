# AGENTS.md — Regras Específicas de Formalização (`formal/`)

1. **Biblioteca Certificada (`formal/PrimeLab/**`):**
   - Proibido qualquer uso de `sorry`, `admit`, `sorryAx` ou declaração `axiom` customizada.
   - Verificado automaticamente por `npm run check:lean-policy` e pelo workflow `.github/workflows/ci-lean.yml`.
2. **Esboços Incompletos:**
   - Qualquer tentativa parcial com `sorry` deve ficar isolada fora de `formal/PrimeLab/` (por exemplo, em `formal/Sketches/`) e nunca pode ser importada por `PrimeLab.lean`.
3. **Promoção de Status no Registro (`research/registry.json`):**
   - Um item só pode passar para `formalizationStatus: "VERIFIED"` e `status: "FORMALLY_VERIFIED"` após execução real de `lake build`, inspeção de `#print axioms` e auditoria independente de correspondência semântica pelo `Reviewer`.
4. **Reprodutibilidade:**
   - Mantenha `lean-toolchain` e a tag `rev` do Mathlib em `lakefile.toml` sincronizadas (`v4.14.0`).
