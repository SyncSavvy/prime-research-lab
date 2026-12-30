import { expect, test } from 'vitest';

// Tabuleiro finito de configurações. Até 32 cruzamentos, nenhum lado pode exceder 32.
test('THM-0037 · custos mínimos e igualdades exatas em 1 a 32 cruzamentos', () => {
  const costs = new Map<number, number>();
  for (let a = 1; a <= 32; a++) {
    for (let b = 1; b <= 32; b++) {
      const n = a * b;
      if (n <= 32) costs.set(n, Math.min(costs.get(n) ?? Infinity, a + b));
    }
  }

  const primes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31];
  const squares = [1, 4, 9, 16, 25];
  expect(costs.size).toBe(32);
  for (const [n, v] of costs) {
    expect(v * v).toBeGreaterThanOrEqual(4 * n);
    expect(v).toBeLessThanOrEqual(n + 1);
    expect(v * v === 4 * n).toBe(squares.includes(n));
    expect(v === n + 1).toBe(n === 1 || primes.includes(n));
  }
  expect(costs.get(1)).toBe(2);
  expect(costs.get(12)).toBe(7);
  expect(costs.get(13)).toBe(14);
  expect(costs.get(16)).toBe(8);
});
