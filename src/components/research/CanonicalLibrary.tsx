import { readingLink } from '../../lib/proofLibrary';
import { ReviewTrail } from './ReviewTrail';
import { type FC, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  DEFAULT_LIBRARY_FILTERS,
  filterLibraryRecords,
  parseLibraryStateFromParams,
  serializeLibraryStateToParams,
  type CanonicalLibraryFilters,
  type CanonicalLibraryRecord,
  type CanonicalLibrarySnapshot,
} from '../../lib/canonicalLibrary';

interface CanonicalLibraryProps {
  snapshot: CanonicalLibrarySnapshot;
}


function getStatusPillTone(status: CanonicalLibraryRecord['item']['status']): string {
  if (status === 'FORMALLY_VERIFIED') return 'prl-pill-ok';
  if (status === 'VERIFIED_INFORMALLY') return 'prl-pill-info';
  if (status === 'INVESTIGATING') return 'prl-pill-inv';
  if (status === 'OPEN' || status === 'CONJECTURED') return 'prl-pill-qst';
  if (status === 'PROOF_PROPOSED' || status === 'UNDER_REVIEW') return 'prl-pill-warn';
  if (status === 'REFUTED' || status === 'SUPERSEDED' || status === 'BLOCKED') return 'prl-pill-err';
  return '';
}

function getFormalPillTone(state: CanonicalLibraryRecord['item']['formalizationStatus']): string {
  if (state === 'VERIFIED') return 'prl-pill-ok';
  if (state === 'IN_PROGRESS') return 'prl-pill-warn';
  if (state === 'FAILED') return 'prl-pill-err';
  return '';
}

export const CanonicalLibrary: FC<CanonicalLibraryProps> = ({ snapshot }) => {
  const validIds = useMemo(
    () => new Set(snapshot.records.map((r) => r.item.id)),
    [snapshot.records]
  );
  const recordById = useMemo(
    () => new Map(snapshot.records.map((r) => [r.item.id, r])),
    [snapshot.records]
  );

  const [filters, setFilters] = useState<CanonicalLibraryFilters>(DEFAULT_LIBRARY_FILTERS);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [navStack, setNavStack] = useState<string[]>([]);
  const [isMobileView, setIsMobileView] = useState<boolean>(false);

  const listRef = useRef<HTMLDivElement | null>(null);
  const savedScrollRef = useRef<number>(0);
  const detailHeadingRef = useRef<HTMLHeadingElement | null>(null);

  // Hydrate initial state from URL query params (or hash)
  useEffect(() => {
    const { filters: parsedFilters, selectedId: parsedId } = parseLibraryStateFromParams(
      window.location.search,
      validIds
    );
    const hashId = window.location.hash.replace(/^#/, '');
    const initialSelected = parsedId ?? (validIds.has(hashId) ? hashId : null);
    setFilters(parsedFilters);
    setSelectedId(initialSelected);

    const checkMobile = () => setIsMobileView(window.innerWidth < 1180);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, [validIds]);

  // Sync URL query params cleanly without polluting browser history on every keystroke
  useEffect(() => {
    const nextSearch = serializeLibraryStateToParams(filters, selectedId);
    const nextUrl = `${window.location.pathname}${nextSearch}`;
    if (`${window.location.pathname}${window.location.search}` !== nextUrl) {
      window.history.replaceState(null, '', nextUrl);
    }
  }, [filters, selectedId]);

  const filteredRecords = useMemo(
    () => filterLibraryRecords(snapshot.records, filters),
    [snapshot.records, filters]
  );

  const activeRecord = useMemo(() => {
    if (selectedId && recordById.has(selectedId)) {
      return recordById.get(selectedId) ?? null;
    }
    if (!isMobileView && filteredRecords.length > 0) {
      return filteredRecords[0];
    }
    return null;
  }, [selectedId, recordById, isMobileView, filteredRecords]);

  const hasActiveFilters =
    filters.query.trim().length > 0 ||
    filters.category !== 'all' ||
    filters.status !== 'all' ||
    filters.formalization !== 'all';

  const openRecord = useCallback(
    (id: string, pushHistory = false) => {
      if (isMobileView && !selectedId) {
        const y = window.scrollY;
        savedScrollRef.current = y;
      }
      if (pushHistory && selectedId && selectedId !== id) {
        setNavStack((prev) => [...prev.slice(-12), selectedId]);
      } else if (!pushHistory) {
        setNavStack([]);
      }
      setSelectedId(id);
      if (isMobileView) {
        document.querySelector('.prl-lib-shell')?.scrollIntoView();
      }
      requestAnimationFrame(() => {
        detailHeadingRef.current?.focus({ preventScroll: true });
      });
    },
    [isMobileView, selectedId]
  );

  const handleBackToList = useCallback(() => {
    if (navStack.length > 0) {
      const prevId = navStack[navStack.length - 1];
      setNavStack((prev) => prev.slice(0, -1));
      setSelectedId(prevId);
      return;
    }
    setSelectedId(null);
    const targetY = savedScrollRef.current;
    requestAnimationFrame(() => {
      window.scrollTo({ top: targetY, behavior: 'auto' });
    });
  }, [navStack]);

  // Esc closes detail view on mobile
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isMobileView && selectedId) {
        handleBackToList();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isMobileView, selectedId, handleBackToList]);

  const handleCopyDirectLink = async (rec: CanonicalLibraryRecord) => {
    const url = `${window.location.origin}${rec.directHref}`;
    try {
      await navigator.clipboard.writeText(url);
      setCopiedId(rec.item.id);
      setTimeout(() => setCopiedId((curr) => (curr === rec.item.id ? null : curr)), 2000);
    } catch {
      // Fallback: focus URL in address bar via replaceState already done
    }
  };

  const resetSelection = () => {
    setSelectedId(null);
    setNavStack([]);
  };

  const clearFilters = () => {
    resetSelection();
    setFilters(DEFAULT_LIBRARY_FILTERS);
  };

  const showMobileDetail = isMobileView && Boolean(selectedId && activeRecord);

  return (
    <div className="prl-lib-shell">
      {/* Filter Toolbar (always visible unless mobile detail sheet is open) */}
      {!showMobileDetail && (
        <section
          className="prl-lib-toolbar" onChangeCapture={resetSelection}
          aria-label="Busca e filtros da biblioteca canônica"
        >
          <div className="prl-lib-search-row">
            <label htmlFor="prl-lib-search" className="prl-sr-only">
              Buscar registro canônico por ID ou título
            </label>
            <input
              id="prl-lib-search"
              type="search"
              className="prl-input prl-lib-search-input"
              placeholder="Buscar por ID ou título"
              value={filters.query}
              onChange={(e) => setFilters((prev) => ({ ...prev, query: e.target.value }))}
            />
            {hasActiveFilters && (
              <button type="button" className="prl-btn" onClick={clearFilters}>
                Limpar filtros
              </button>
            )}
          </div>

          <div className="prl-lib-filter-row">
            <select
              className="prl-input"
              aria-label="Filtrar por categoria"
              value={filters.category}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  category: e.target.value as CanonicalLibraryFilters['category'],
                }))
              }
            >
              <option value="all">Categoria: Todas ({snapshot.total})</option>
              {snapshot.categories.map((c) => (
                <option key={c.key} value={c.key}>
                  {c.label} ({c.count})
                </option>
              ))}
            </select>

            <select
              className="prl-input"
              aria-label="Filtrar por estado científico"
              value={filters.status}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  status: e.target.value as CanonicalLibraryFilters['status'],
                }))
              }
            >
              <option value="all">Estado científico: Todos</option>
              {snapshot.statuses.map((s) => (
                <option key={s.key} value={s.key}>
                  {s.label} ({s.count})
                </option>
              ))}
            </select>

            <select
              className="prl-input"
              aria-label="Filtrar por formalização Lean 4"
              value={filters.formalization}
              onChange={(e) =>
                setFilters((prev) => ({
                  ...prev,
                  formalization: e.target.value as CanonicalLibraryFilters['formalization'],
                }))
              }
            >
              <option value="all">Lean 4: Todos</option>
              {snapshot.formalizations.map((f) => (
                <option key={f.key} value={f.key}>
                  {f.label} ({f.count})
                </option>
              ))}
            </select>

            <span className="prl-lib-count" role="status" aria-live="polite">
              Exibindo <strong>{filteredRecords.length}</strong> de <strong>{snapshot.total}</strong>{' '}
              registros canônicos
            </span>
          </div>
        </section>
      )}

      {/* Main Master-Detail Observatory Workspace */}
      <div className={`prl-lib-workspace ${showMobileDetail ? 'is-mobile-detail' : ''}`}>
        {/* Left List Rail (hidden on mobile when inspecting a record) */}
        {!showMobileDetail && (
          <div
            ref={listRef}
            className="prl-lib-list"
            role="listbox"
            aria-label="Lista de registros científicos canônicos"
          >
            {filteredRecords.length === 0 ? (
              <div className="prl-lib-empty">
                <p style={{ margin: '0 0 0.6rem 0', fontWeight: 600 }}>
                  Nenhum registro encontrado para os filtros atuais.
                </p>
                <p style={{ margin: '0 0 0.75rem 0', fontSize: '0.84rem', color: 'var(--prl-text-muted)' }}>
                  Experimente buscar por código (ex.: <code>QST-0005</code>, <code>THM-0001</code>)
                  ou limpar os filtros combinados.
                </p>
                <button type="button" className="prl-btn prl-btn-primary" onClick={clearFilters}>
                  Limpar busca e filtros
                </button>
              </div>
            ) : (
              filteredRecords.map((rec) => {
                const isSelected = activeRecord?.item.id === rec.item.id;
                return (
                  <button
                    key={rec.item.id}
                    type="button"
                    role="option"
                    aria-selected={isSelected}
                    className={`prl-lib-row ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => openRecord(rec.item.id)}
                  >
                    <div className="prl-lib-row-top">
                      <span className="prl-id-badge">{rec.item.id}</span>
                      <span className="prl-lib-row-type">{rec.typeLabel}</span>
                      <span className={`prl-pill prl-lib-pill ${getStatusPillTone(rec.item.status)}`}>
                        {rec.statusLabel}
                      </span>
                    </div>
                    <div className="prl-lib-row-title">{rec.item.title}</div>
                    <div className="prl-lib-row-meta">
                      <span>{rec.domainLabel}</span>
                      <span>·</span>
                      <span>Lean: {rec.formalLabel}</span>
                    </div>
                  </button>
                );
              })
            )}
          </div>
        )}

        {/* Right Reading Sheet (always visible on desktop; dedicated view on mobile) */}
        {(!isMobileView || showMobileDetail) && (
          <article className="prl-lib-sheet" aria-label="Ficha do registro canônico">
            {showMobileDetail && (
              <div className="prl-lib-mobile-back">
                <button type="button" className="prl-btn" onClick={handleBackToList}>
                  ← {navStack.length > 0 ? `Voltar para ${navStack[navStack.length - 1]}` : 'Voltar à lista (mantém filtros)'}
                </button>
              </div>
            )}

            {!activeRecord ? (
              <div className="prl-lib-empty">
                Selecione um registro na lista ao lado para inspecionar seu enunciado, estado de
                validação, dependências e fontes.
              </div>
            ) : (
              <>
                <header className="prl-lib-sheet-head">
                  <div className="prl-lib-sheet-badges">
                    <span className="prl-id-badge">{activeRecord.item.id}</span>
                    <span className="prl-pill prl-lib-pill">{activeRecord.typeLabel}</span>
                    <span
                      className={`prl-pill prl-lib-pill ${getStatusPillTone(activeRecord.item.status)}`}
                    >
                      {activeRecord.statusLabel}
                    </span>
                    <span className="prl-pill prl-lib-pill">
                      Originalidade: {activeRecord.originalityLabel}
                    </span>
                  </div>

                  <h2
                    ref={detailHeadingRef}
                    tabIndex={-1}
                    className="prl-lib-sheet-title"
                  >
                    {activeRecord.item.title}
                  </h2>

                  <div className="prl-lib-sheet-actions">
                    {readingLink(activeRecord.item) && (
                      <a className="prl-btn prl-btn-primary" href={readingLink(activeRecord.item)!}>
                        Ler demonstração →
                      </a>
                    )}
                    <button
                      type="button"
                      className="prl-btn"
                      onClick={() => handleCopyDirectLink(activeRecord)}
                    >
                      {copiedId === activeRecord.item.id ? 'Link copiado ✓' : 'Copiar link direto'}
                    </button>
                    {activeRecord.dossierHref && (
                      <a className="prl-btn" href={activeRecord.dossierHref}>
                        Abrir dossiê completo →
                      </a>
                    )}
                    <a className="prl-btn" href={activeRecord.graphHref}>
                      Ver no grafo de dependências
                    </a>
                  </div>
                </header>

                {/* Statement & Assumptions */}
                <section className="prl-lib-section">
                  <h3>Enunciado / Descrição Canônica</h3>
                  <p className="prl-lib-statement">{activeRecord.item.statement}</p>

                  {activeRecord.item.assumptions.length > 0 && (
                    <div style={{ marginTop: '0.75rem' }}>
                      <strong style={{ fontSize: '0.82rem' }}>Hipóteses e domínio:</strong>
                      <ul className="prl-lib-ul">
                        {activeRecord.item.assumptions.map((a, idx) => (
                          <li key={idx}>{a}</li>
                        ))}
                      </ul>
                    </div>
                  )}
                </section>

                {/* Independent Validation Matrix */}
                <section className="prl-lib-section">
                  <h3>Situação de Revisão e Formalização (Dimensões Independentes)</h3>
                  <div className="prl-lib-status-grid">
                    <div className="prl-lib-kv">
                      <span className="prl-lib-k">Estado científico</span>
                      <span className={`prl-pill prl-lib-pill ${getStatusPillTone(activeRecord.item.status)}`}>
                        {activeRecord.statusLabel}
                      </span>
                    </div>
                    <div className="prl-lib-kv">
                      <span className="prl-lib-k">Revisão independente</span>
                      <span className="prl-pill prl-lib-pill">{activeRecord.reviewLabel}</span>
                    </div>
                    <div className="prl-lib-kv">
                      <span className="prl-lib-k">Formalização Lean 4</span>
                      <span
                        className={`prl-pill prl-lib-pill ${getFormalPillTone(activeRecord.item.formalizationStatus)}`}
                      >
                        {activeRecord.formalLabel}
                      </span>
                    </div>
                    <div className="prl-lib-kv">
                      <span className="prl-lib-k">Domínio / Editorial</span>
                      <span className="prl-lib-v">
                        {activeRecord.domainLabel} · <code>{activeRecord.item.editorialStatus}</code>
                      </span>
                    </div>
                  </div>
                </section>

                {/* Navigable Dependencies & Dependents */}
                <section className="prl-lib-section">
                  <h3>Dependências Lógicas Navegáveis</h3>
                  <div className="prl-lib-dep-row">
                    <div>
                      <span className="prl-lib-k">Depende de ({activeRecord.item.dependencies.length}):</span>
                      <div className="prl-chip-list" style={{ marginTop: '0.35rem' }}>
                        {activeRecord.item.dependencies.length === 0 ? (
                          <span className="prl-lib-gap">Nenhuma dependência lógica anterior (base).</span>
                        ) : (
                          activeRecord.item.dependencies.map((depId) => (
                            <button
                              key={depId}
                              type="button"
                              className="prl-chip prl-lib-dep-btn"
                              onClick={() => openRecord(depId, true)}
                            >
                              {depId}
                            </button>
                          ))
                        )}
                      </div>
                    </div>

                    <div>
                      <span className="prl-lib-k">Usado por ({activeRecord.dependents.length}):</span>
                      <div className="prl-chip-list" style={{ marginTop: '0.35rem' }}>
                        {activeRecord.dependents.length === 0 ? (
                          <span className="prl-lib-gap">Nenhum registro dependente direto.</span>
                        ) : (
                          activeRecord.dependents.map((depId) => (
                            <button
                              key={depId}
                              type="button"
                              className="prl-chip prl-lib-dep-btn"
                              onClick={() => openRecord(depId, true)}
                            >
                              {depId}
                            </button>
                          ))
                        )}
                      </div>
                    </div>
                  </div>
                </section>

                <section className="prl-lib-section">
                  <h3>Histórico de revisões independentes</h3>
                  <ReviewTrail item={activeRecord.item} />
                </section>
                {/* Proof, Lean 4 Code, Experiments & Explicit Gaps */}
                <section className="prl-lib-section">
                  <h3>Demonstração, Código Lean 4 e Experimentos</h3>
                  <div className="prl-lib-sources">
                    <div>
                      <strong>Demonstração registrada:</strong>{' '}
                      {activeRecord.proofUrl ? (
                        <a href={activeRecord.proofUrl} target="_blank" rel="noopener noreferrer">
                          {activeRecord.item.proofPath} ↗
                        </a>
                      ) : (
                        <span className="prl-lib-gap">
                          Lacuna registrada: nenhuma demonstração textual vinculada em <code>proofPath</code>.
                        </span>
                      )}
                    </div>

                    <div>
                      <strong>Formalização Lean 4:</strong>{' '}
                      {activeRecord.item.formalization ? (
                        <div style={{ marginTop: '0.25rem' }}>
                          <a href={activeRecord.leanFileUrl ?? '#'} target="_blank" rel="noopener noreferrer">
                            <code>{activeRecord.item.formalization.file}</code> ↗
                          </a>{' '}
                          · declaração <code>{activeRecord.item.formalization.declaration}</code>
                          {activeRecord.item.formalization.verifiedCommit ? (
                            <span>
                              {' '}
                              · commit certificado{' '}
                              <code>{activeRecord.item.formalization.verifiedCommit.slice(0, 7)}</code>
                            </span>
                          ) : (
                            <span className="prl-lib-gap">
                              {' '}
                              (sem commit certificado — não promovido a FORMALLY_VERIFIED)
                            </span>
                          )}
                          {activeRecord.item.formalization.notes && (
                            <p style={{ margin: '0.3rem 0 0 0', fontSize: '0.82rem', color: 'var(--prl-text-muted)' }}>
                              {activeRecord.item.formalization.notes}
                            </p>
                          )}
                        </div>
                      ) : (
                        <span className="prl-lib-gap">
                          Lacuna registrada: sem módulo Lean 4 associado ({activeRecord.formalLabel}).
                        </span>
                      )}
                    </div>

                    <div>
                      <strong>Experimentos computacionais:</strong>{' '}
                      {activeRecord.item.experiments && activeRecord.item.experiments.length > 0 ? (
                        <ul className="prl-lib-ul">
                          {activeRecord.item.experiments.map((exp) => (
                            <li key={exp}>
                              <a
                                href={`https://github.com/SyncSavvy/prime-research-lab/blob/main/${exp}`}
                                target="_blank"
                                rel="noopener noreferrer"
                              >
                                <code>{exp}</code> ↗
                              </a>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <span className="prl-lib-gap">Nenhum script experimental vinculado a este registro.</span>
                      )}
                    </div>

                    {activeRecord.item.counterexamples && activeRecord.item.counterexamples.length > 0 && (
                      <div>
                        <strong>Contraexemplos / Casos de fronteira:</strong>
                        <ul className="prl-lib-ul">
                          {activeRecord.item.counterexamples.map((cx, i) => (
                            <li key={i}>
                              <strong>{cx.summary}</strong> — <code>{cx.witness}</code>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>

                {/* Evolution History & Attribution */}
                <section className="prl-lib-section">
                  <h3>Histórico, Atribuição e Fontes</h3>
                  <div className="prl-lib-sources">
                    <div>
                      <strong>Atribuição canônica:</strong> {activeRecord.item.origin.attribution}
                    </div>
                    <div>
                      <strong>Evolução:</strong> Revisão <code>{activeRecord.item.revision}</code> ·
                      Criado em <code>{activeRecord.item.createdAt.slice(0, 10)}</code> ·
                      Atualizado em <code>{activeRecord.item.updatedAt.slice(0, 10)}</code>
                      {activeRecord.item.supersedes && (
                        <>
                          {' '}· Substitui{' '}
                          <button
                            type="button"
                            className="prl-chip prl-lib-dep-btn"
                            onClick={() => openRecord(activeRecord.item.supersedes!, true)}
                          >
                            {activeRecord.item.supersedes}
                          </button>
                        </>
                      )}
                      {activeRecord.item.supersededBy && (
                        <>
                          {' '}· Substituído por{' '}
                          <button
                            type="button"
                            className="prl-chip prl-lib-dep-btn"
                            onClick={() => openRecord(activeRecord.item.supersededBy!, true)}
                          >
                            {activeRecord.item.supersededBy}
                          </button>
                        </>
                      )}
                    </div>
                    {activeRecord.item.sourceRefs.length > 0 && (
                      <div>
                        <strong>Referências:</strong>
                        <ul className="prl-lib-ul">
                          {activeRecord.item.sourceRefs.map((ref, idx) => (
                            <li key={idx}>
                              {ref.startsWith('http') ? (
                                <a href={ref} target="_blank" rel="noopener noreferrer">
                                  {ref} ↗
                                </a>
                              ) : (
                                <span>{ref}</span>
                              )}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>
                </section>
              </>
            )}
          </article>
        )}
      </div>
    </div>
  );
};
