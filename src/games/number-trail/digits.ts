import type { Letter, Point } from '../alphabet-tracing/letters';

const names = ['zero', 'one', 'two', 'three', 'four', 'five', 'six', 'seven', 'eight', 'nine'];

// Keep strokes in the same coordinate system as the alphabet tracing rules.
function line(...pairs: number[]): Point[] {
  return Array.from({ length: pairs.length / 2 }, (_, i) => ({
    x: pairs[i * 2]!,
    y: pairs[i * 2 + 1]!,
  }));
}
function arc(
  cx: number,
  cy: number,
  rx: number,
  ry: number,
  start: number,
  sweep: number,
): Point[] {
  return Array.from({ length: 37 }, (_, i) => {
    const a = ((start + (i * sweep) / 36) * Math.PI) / 180;
    return { x: cx + rx * Math.cos(a), y: cy + ry * Math.sin(a) };
  });
}
const paths = [
  [arc(230, 180, 94, 125, -90, -360)],
  [line(152, 113, 230, 55, 230, 305)],
  [[...arc(224, 132, 86, 77, 180, 221), ...line(138, 305, 320, 305)]],
  [[...arc(223, 118, 86, 63, 210, 240), ...arc(223, 243, 92, 62, -90, 232)]],
  [line(263, 55, 128, 222, 328, 222), line(263, 55, 263, 305)],
  [[...line(303, 55, 159, 55, 149, 174), ...arc(224, 221, 98, 84, -141, 299)]],
  [[...line(282, 55, 224, 99, 183, 143), ...arc(230, 222, 92, 83, 216, -360)]],
  [line(139, 55, 327, 55, 181, 305)],
  [[...arc(230, 117, 81, 62, 90, 360), ...arc(230, 242, 91, 63, -90, -360)]],
  [[...arc(230, 135, 90, 80, 34, -360), ...line(268, 235, 183, 305)]],
];
export const digits: Letter[] = paths.map((strokes, i) => ({
  letter: String(i),
  strokes,
  name: names[i]!,
  sound: '',
  example: '',
}));
