import { readFileSync, existsSync } from 'node:fs';
import { expect, test } from 'vitest';

test('homepage keeps the library, simulator and observatory accessible from main', () => {
  const root = 'src/content/docs/';
  const home = readFileSync(root + 'index.mdx', 'utf8');
  const panel = readFileSync('src/components/research/LabStatePanel.astro', 'utf8');
  expect(panel).toContain('href="/library/"');
  expect(panel).toContain('↗');
  for (const route of ['library', 'multiplicative-geometry/exponent-space', 'analytic-number-theory/intrinsic-geometry-observatory']) {
    expect(home).toContain('href="/' + route + '/');
    expect(existsSync(root + route + '.mdx')).toBe(true);
  }
  expect(existsSync('public/favicon.svg')).toBe(true);
});
