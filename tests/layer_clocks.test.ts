import { describe, expect, it } from 'vitest';
import { layerClocks, MAX_COLUMN } from '../src/lib/layerClocks';

describe('QST-0004 · previsão até o próximo quadrado', () => {
  it('inclui a base, separa as três leituras e preserva as exceções dos quadrados', () => {
    expect(layerClocks(1).arrivals.map(x => x.D)).toEqual([0, 0, 1]);
    expect(layerClocks(6)).toMatchObject({ exact: 90, local: 90, moving: 270, distance: 3 });
    expect(layerClocks(8)).toMatchObject({ local: 180, moving: 180, distance: 1 });
    expect(layerClocks(8).arrivals[0]).toEqual({ k: 9, D: 1, birth: true, joints: [] });
    expect(layerClocks(14)).toMatchObject({ exact: 150, local: 90, moving: 90 });
    expect(layerClocks(15)).toMatchObject({ local: 180, moving: 270, distance: 1 });
    expect(layerClocks(15).arrivals[0]).toEqual({ k: 16, D: 5, birth: true, joints: [2] });
    expect(layerClocks(24)).toMatchObject({ local: 180, moving: 90, distance: 1 });
    expect(layerClocks(712).arrivals[0]).toMatchObject({ D: 8, joints: [23] });
  });

  it('marca todas as chegadas com as esperas atuais', () => {
    const { waits, arrivals } = layerClocks(10);
    expect(waits).toEqual([2, 2]);
    expect(arrivals.map(x => x.joints)).toEqual([[], [2, 3], [], [2], [3], [2]]);
    expect(arrivals.filter(x => !x.D).map(x => x.k)).toEqual([11, 13]);
    expect(layerClocks(25).arrivals.filter(x => !x.D).map(x => x.k)).toEqual([29, 31]);
  });

  it('confere o custo de todas as chegadas previstas com giros por prefixo', () => {
    const costs: number[] = [];
    for (let k = 2; k <= 10_000; k++) {
      const m = Math.floor(Math.sqrt(k - 1));
      let d = Math.floor(Math.sqrt(k)) - m, extra = 0;
      for (let j = 2; j <= m; j++) {
        if (k % j === 0) extra++;
        d += [0, 2, 4, 2][extra % 4];
      }
      costs[k] = d;
    }
    let bad = 0;
    for (let n = 1; n < 10_000; n++) {
      const { arrivals, square, local } = layerClocks(n);
      if (arrivals.at(-1)?.k !== square || (local === 180) !== (square === n + 1)) bad++;
      for (const { k, D } of arrivals) if (D !== costs[k]) bad++;
    }
    expect(bad).toBe(0);
  });

  it('limita a partida e mostra o quadrado final', () => {
    for (const n of [0, 1.5, NaN, MAX_COLUMN + 1]) expect(() => layerClocks(n)).toThrow(RangeError);
    expect(layerClocks(MAX_COLUMN).arrivals.at(-1)?.k).toBe(317 ** 2);
  });
});
