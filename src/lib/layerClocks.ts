/** Settled moving chain. Departure n, compared with subsequent columns up to the next birth. */
export const MAX_COLUMN = 100_000;

export function layerClocks(n: number) {
  if (!Number.isInteger(n) || n < 1 || n > MAX_COLUMN) throw new RangeError('Coluna fora do intervalo');
  const a = Math.floor(Math.sqrt(n));
  const tick = n - a * a;
  const distance = 2 * a + 1 - tick;
  const square = (a + 1) ** 2;
  const window = Array.from({ length: distance }, (_, i) => ({
    k: n + i + 1, birth: i + 1 === distance, joints: [] as number[],
  }));
  const waits: number[] = [];
  let moving = 0;
  for (let j = 1; j <= a; j++) {
    moving += Math.floor(n / j) - Math.floor(a * a / j);
    if (j === 1) continue;
    const w = j - n % j;
    waits.push(w);
    for (let h = w; h <= distance; h += j) window[h - 1].joints.push(j);
  }
  return {
    a, distance, square, waits,
    exact: 90 * tick / a, local: 90 * Math.floor(tick / a), moving: 90 * (moving % 4),
    arrivals: window.map(({ k, birth, joints }) => {
      // Between successive joints, the relative rotation is constant.
      let D = Number(birth);
      joints.forEach((j, i) => {
        D += ((joints[i + 1] ?? a + 1) - j) * [2, 4, 2, 0][i % 4];
      });
      return { k, birth, joints, D };
    }),
  };
}
