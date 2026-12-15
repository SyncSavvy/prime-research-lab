import React, { useMemo, useState } from 'react';
import {
  cFunction,
  factorize,
  floorInvC,
  formatFactorization,
  getDivisorPairs,
  isPrime,
  tauCount,
} from '../../lib/math';

export const PrimeFactorization: React.FC<{ initialN?: number }> = ({ initialN = 30 }) => {
  const [inputVal, setInputVal] = useState<string>(String(initialN));

  const parsed = useMemo(() => {
    const n = Number(inputVal);
    if (!Number.isInteger(n) || n < 1 || n > 1_000_000_000_000) {
      return { error: 'Informe um inteiro positivo entre 1 e 10¹².' };
    }
    const vec = factorize(n);
    const tau = tauCount(n);
    const c = cFunction(n);
    const f = floorInvC(n);
    const pairs = n <= 10_000_000 ? getDivisorPairs(n) : [];
    return { error: null, n, vec, tau, c, f, pairs, prime: isPrime(n) };
  }, [inputVal]);

  const presets = [1, 2, 4, 12, 20, 30, 36, 97, 100, 360];

  return (
    <div className="prl-viz-card not-content">
      <div className="prl-viz-controls">
        <label htmlFor="prl-fact-n" style={{ fontSize: '0.85rem', fontWeight: 700 }}>
          Inteiro positivo n:
        </label>
        <input
          id="prl-fact-n"
          type="number"
          min={1}
          max={1000000000000}
          className="prl-input"
          style={{ width: '140px' }}
          value={inputVal}
          onChange={(e) => setInputVal(e.target.value)}
        />
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.35rem' }}>
          {presets.map((p) => (
            <button
              key={p}
              type="button"
              className={`prl-btn ${parsed.n === p ? 'prl-btn-primary' : ''}`}
              onClick={() => setInputVal(String(p))}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {parsed.error ? (
        <p style={{ color: 'var(--prl-err)', fontSize: '0.85rem', margin: 0 }}>{parsed.error}</p>
      ) : (
        <div style={{ display: 'grid', gap: '0.75rem', fontSize: '0.88rem' }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.6rem', alignItems: 'center' }}>
            <span>
              <strong>Fatoração canônica:</strong>{' '}
              <code>
                {parsed.n} = {formatFactorization(parsed.vec!)}
              </code>
            </span>
            <span className={`prl-pill ${parsed.prime ? 'prl-pill-ok' : parsed.n === 1 ? 'prl-pill-warn' : ''}`}>
              {parsed.prime ? 'Primo (p ∈ ℙ)' : parsed.n === 1 ? 'Unidade (não primo!)' : 'Composto'}
            </span>
          </div>

          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '1.1rem', fontSize: '0.84rem' }}>
            <span>
              τ(n) = <strong>{parsed.tau}</strong>
            </span>
            <span>
              c(n) = ⌈τ(n)/2⌉ = <strong>{parsed.c}</strong>
            </span>
            <span>
              ⌊1/c(n)⌋ = <strong>{parsed.f}</strong>
              {parsed.n === 1 && (
                <span style={{ color: 'var(--prl-con)', marginLeft: '0.35rem' }}>
                  (atenção: n = 1 ativa o filtro sem ser primo!)
                </span>
              )}
            </span>
          </div>

          <div style={{ overflowX: 'auto' }}>
            <table className="prl-table" style={{ marginTop: 0 }}>
              <thead>
                <tr>
                  <th>Primo p ∈ supp(n)</th>
                  <th>Coordenada ν_p(n)</th>
                  <th>Potência p^(ν_p(n))</th>
                </tr>
              </thead>
              <tbody>
                {Object.keys(parsed.vec!).length === 0 ? (
                  <tr>
                    <td colSpan={3}>Suporte vazio: v(1) = 0 ∈ ℕ^(ℙ) (origem do monoide).</td>
                  </tr>
                ) : (
                  Object.entries(parsed.vec!)
                    .map(([p, e]) => [Number(p), e] as const)
                    .sort((a, b) => a[0] - b[0])
                    .map(([p, e]) => (
                      <tr key={p}>
                        <td><code>{p}</code></td>
                        <td><code>{e}</code></td>
                        <td><code>{p}^{e} = {(BigInt(p) ** BigInt(e)).toString()}</code></td>
                      </tr>
                    ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};
