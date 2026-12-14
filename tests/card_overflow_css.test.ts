import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';

const cssPath = path.resolve(process.cwd(), 'src', 'styles', 'custom.css');

function extractRuleBlock(css: string, selector: string): string {
  const escaped = selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const re = new RegExp(`${escaped}\\s*\\{([^}]*)\\}`, 'm');
  const match = css.match(re);
  return match ? match[1] : '';
}

describe('Issue #18 — Investigation card overflow protection (.prl-inv-grid / .prl-inv-card)', () => {
  const css = fs.readFileSync(cssPath, 'utf8');

  it('uses safe responsive grid track minmax(min(100%, 290px), 1fr) on .prl-inv-grid', () => {
    const block = extractRuleBlock(css, '.prl-inv-grid');
    expect(block).toContain('minmax(min(100%, 290px), 1fr)');
  });

  it('allows .prl-inv-card and its children to shrink without overflowing adjacent grid columns', () => {
    const card = extractRuleBlock(css, '.prl-inv-card');
    expect(card).toContain('min-width: 0');
    expect(card).toContain('max-width: 100%');
    expect(card).toContain('box-sizing: border-box');

    const children = extractRuleBlock(css, '.prl-inv-card > *');
    expect(children).toContain('min-width: 0');
    expect(children).toContain('max-width: 100%');
  });

  it('allows long status pills inside .prl-inv-card to wrap cleanly without altering global .prl-pill', () => {
    const invPill = extractRuleBlock(css, '.prl-inv-card .prl-pill');
    expect(invPill).toContain('white-space: normal');
    expect(invPill).toContain('overflow-wrap: anywhere');
    expect(invPill).toContain('max-width: 100%');
    expect(invPill).toContain('min-width: 0');
    expect(invPill).toContain('box-sizing: border-box');

    // Preserve global .prl-pill style for other components
    const globalPill = extractRuleBlock(css, '.prl-pill');
    expect(globalPill).toContain('white-space: nowrap');
  });
});
