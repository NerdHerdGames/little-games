/** Six columns of four squares. Directions run clockwise from east. */
export const count = 24;
export const cells = Array.from({ length: count }, (_, i) => i);
export const x = (i: number) => (i % 6) * 100 + 50;
export const y = (i: number) => Math.floor(i / 6) * 100 + 50;
export const clamp = (n: number, low: number, high: number) => Math.max(low, Math.min(high, n));

export function beside(i: number, dir: number) {
  const next = i + [1, 6, -1, -6][dir]!;
  if (next < 0 || next >= count || Math.abs((next % 6) - (i % 6)) > 1) return -1;
  return next;
}

export function near(i: number): number[] {
  return [0, 1, 2, 3].map((d) => beside(i, d)).filter((j) => j >= 0);
}

export function cell(action: string) {
  if (!/^cell-\d+$/.test(action)) return -1;
  const i = Number(action.slice(5));
  return i < count ? i : -1;
}

export function tiles(entries: Record<number, string>) {
  return cells.map((i) => entries[i] ?? '');
}

/** Shortest hop counts. Branches in one wave start together. */
export function wave(starts: number[], next: (n: number) => number[]) {
  const times = new Map<number, number>();
  const q = [...starts];
  for (const i of q) times.set(i, 0);
  for (const i of q)
    for (const j of next(i)) {
      if (!times.has(j)) {
        times.set(j, times.get(i)! + 1);
        q.push(j);
      }
    }
  return times;
}

export interface Point {
  x: number;
  y: number;
}
export function center(index: number): Point {
  return { x: x(index), y: y(index) };
}
export const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
export function path(points: Point[]) {
  return 'M' + points.map((p) => `${p.x.toFixed(2)} ${p.y.toFixed(2)}`).join('L');
}
export function route(steps: number[]) {
  return path(steps.map(center));
}
export const inc = (n: number, total: number) => (n + 1) % total;
