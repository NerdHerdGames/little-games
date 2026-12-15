import type { PuzzleMap, MapShape } from '../../core/mapPuzzle';
import { STATES } from './data';
import credits from './CREDITS.md?raw';
export const FULL_MAP = '-65 4 1032 612';

// Park labels for small states in the space around the coastline. The original
// centers still drive placement, hints, and the labels in the closer view.
const callouts: Record<string, [number, number]> = {
  VT: [823, 88],
  NH: [868, 70],
  MA: [944, 156],
  RI: [946, 196],
  CT: [926, 224],
  NJ: [911, 252],
  DE: [900, 282],
  MD: [890, 312],
  HI: [356, 583],
};

function mapLabel({ id, abbreviation, center: { x, y } }: MapShape) {
  const outside = callouts[abbreviation!];
  const [a, b] = outside ?? [x, y];
  const line = outside ? `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>` : '';
  return `<g data-label="${id}" hidden>${line}<text x="${x}" y="${y}" transform="translate(${a - x} ${b - y})">${abbreviation}</text></g>`;
}

// Keep the bundled attribution and license readable one page at a time.
const paragraphs = credits
  .trim()
  .replace(/^#+ /gm, '')
  .replaceAll('`', '')
  .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1 ($2)')
  .split(/\r?\n\r?\n/)
  .map((p) => p.replace(/\s+/g, ' '));
export const infoPages = [
  'Drag the state onto the map or tap its outline. Use Hint to find the question mark. Zoom in for a closer look, or choose By name to find a state in the list.',
  paragraphs.slice(0, 2).join('\n\n'),
  paragraphs[2]!,
  paragraphs.slice(3, -1).join('\n\n'),
  paragraphs.at(-1)!,
];

export const statesMap: PuzzleMap = {
  title: 'United States Puzzle',
  noun: 'state',
  shapes: STATES,
  viewBox: FULL_MAP,
  success: 'You built the United States!',
  infoPages,
  label: mapLabel,
};
