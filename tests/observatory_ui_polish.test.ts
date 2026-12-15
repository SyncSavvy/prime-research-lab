import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';

const root = resolve(process.cwd());

describe('Observatory UI polish & responsive viewport regressions', () => {
  it('gives DivisorGeometry a spacious 1:1 viewport with zoom, fullscreen, and keyboard-accessible points', () => {
    const src = readFileSync(
      resolve(root, 'src/components/visualizations/DivisorGeometry.tsx'),
      'utf8'
    );
    expect(src).toContain('const svgW = 560');
    expect(src).toContain('const svgH = 500');
    expect(src).toContain('prl-viz-stage-fullscreen');
    expect(src).toContain('role="button"');
    expect(src).toContain('tabIndex={0}');
    expect(src).toContain('clipPath');
  });

  it('gives SpectralExplorer a full-width primary spectrum, spacious eigenspace, and keyboard-accessible stems', () => {
    const src = readFileSync(
      resolve(root, 'src/components/visualizations/SpectralExplorer.tsx'),
      'utf8'
    );
    expect(src).toContain('const specW = 760');
    expect(src).toContain('const geoSize = 440');
    expect(src).toContain('prl-viz-stage-fullscreen');
    expect(src).toContain('role="button"');
    expect(src).toContain('tabIndex={0}');
    expect(src).toContain('Espectro {\'{ln n}\'} ≠ Hilbert–Pólya');
  });

  it('protects PrimeFactorization against mobile table overflow and BigInt precision loss', () => {
    const src = readFileSync(
      resolve(root, 'src/components/visualizations/PrimeFactorization.tsx'),
      'utf8'
    );
    expect(src).toContain('not-content');
    expect(src).toContain("overflowX: 'auto'");
    expect(src).toContain('BigInt(p) ** BigInt(e)');
    expect(src).toContain('htmlFor="prl-fact-n"');
  });

  it('defines keyboard focus-visible rings, fullscreen stage, and mobile responsive rules in custom.css', () => {
    const css = readFileSync(resolve(root, 'src/styles/custom.css'), 'utf8');
    expect(css).toContain(':focus-visible');
    expect(css).toContain('.prl-viz-stage-fullscreen');
    expect(css).toContain('@media (max-width: 640px)');
  });
});
