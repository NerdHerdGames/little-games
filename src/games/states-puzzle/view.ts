import { button } from '../../core/Activity';
import { STATES, type StateShape } from './data';
import credits from './CREDITS.md?raw';

const icon = (s: string) =>
  '<svg aria-hidden="true" viewBox="0 0 40 40" stroke="currentColor" stroke-width="2.7" stroke-linejoin="round" stroke-linecap="round" fill="none">' +
  s +
  '</svg>';
const back = icon('<path d="M27 4L11 20L27 36" stroke-width="6"/>');
const star = icon(
  '<path fill="#ffd252" d="M20 2L26 14L39 16L29 25L31 38L20 32L9 38L11 25L1 16L14 14Z"/>',
);
const info = icon(
  '<circle cx="20" cy="20" r="17" fill="#c8eaff"/><path stroke-width="4" d="M18 19h3v10m-4 0h8"/><circle fill="currentColor" cx="20" cy="11" r="1"/>',
);
export const soundIcon = (muted: boolean) =>
  icon(
    '<path fill="currentColor" d="M2 15h7L19 6V34L9 25H2Z"/><path d="' +
      (muted ? 'M25 13L38 27M38 13L25 27' : 'M26 14Q32 20 26 26M32 8Q44 20 32 32') +
      '" stroke-width="3.5"/>',
  );
const hint = icon(
  '<path fill="#ffce37" d="M15 28C15 23 8 23 8 14A12 12 0 0 1 32 14C32 23 25 23 25 28Z"/><path d="M15 32H25M18 36H22M20 28V18L16 15M20 18L24 15"/><path d="M14 13Q14 9 19 8" stroke="white"/>',
);
const hear = icon(
  '<path fill="#ffc792" d="M10 21C6 12 12 3 21 3C35 3 38 18 29 24L25 28Q24 37 17 37Q9 37 10 28Z"/><path d="M15 15C16 5 29 9 27 16Q26 19 22 21M15 15Q22 14 20 20L16 24Q14 28 18 29"/>',
);
const zoom = icon(
  '<path stroke-width="8" d="M25 25L35 35"/><path stroke="#E78056" stroke-width="3" d="M25 25L35 35"/><circle cx="16" cy="16" r="13" fill="#fff"/><path d="M16 10V22M10 16H22" stroke-width="3.5"/>',
);
const names = icon(
  '<rect x="3" y="5" width="34" height="30" rx="5" fill="white"/><path d="M17 13H30M17 20H30M17 27H30"/><path stroke-width="4" stroke="#8353c2" d="M10 13h.1M10 20h.1M10 27h.1"/>',
);
const hand = icon(
  '<path fill="#ffda86" d="M14 23V6a3 3 0 0 1 6 0v11q3-5 6 0q4-3 6 2q6-2 5 6l-3 12H16L5 24q-1-7 5-5Z"/><path d="M20 17v5M26 17v5M32 19v4"/>',
);

const close = icon('<path d="M10 10L30 30M30 10L10 30" stroke-width="5"/>');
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

function mapLabel({ id, abbreviation, center: { x, y } }: StateShape) {
  const outside = callouts[abbreviation];
  const [a, b] = outside ?? [x, y];
  const line = outside ? `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}"/>` : '';
  return `<g data-label="${id}" hidden>${line}<text x="${x}" y="${y}" transform="translate(${a - x} ${b - y})">${abbreviation}</text></g>`;
}

export function board() {
  const prompt = 'Drag the state or tap its outline.';
  return `<header class="states-header">
    ${button('library', back + '<span>Games</span>', undefined, 'Games')}
    <h1>United States Puzzle</h1>
    <p class="states-compact" data-feedback role="status">${prompt}</p>
    <div class="states-progress"><b>${star}<span data-progress></span></b>
    <progress max="50" value="0" aria-label="States placed"></progress></div>
    ${button('info', info, undefined, 'Map information and credits')}
    ${button('mute', '', false, 'Mute sound')}
  </header>
  <aside class="states-toolbox" aria-label="State toolbox">
    <div data-toolbox></div>
    <div class="states-tools">
      ${button('hint', hint + 'Hint')}
      ${button('hear', hear + 'Hear it', undefined, 'Hear state name')}
      ${button('zoom', zoom + '<span>Zoom</span>', false)}
      ${button('slots', names + 'By name', undefined, 'Choose a slot by name')}
    </div>
  </aside>
  <div class="states-map-panel">
    <svg class="states-map" data-placement-map viewBox="${FULL_MAP}" aria-label="Map of the United States with state-shaped slots">
      <g>${STATES.map((state) => `<path data-state="${state.id}" d="${state.path}" fill-rule="evenodd" class="state-slot"><title>${state.name} slot</title></path>`).join('')}</g>
      <g class="states-map-labels" aria-hidden="true">${STATES.map(mapLabel).join('')}</g>
      <path data-hint-shape class="state-hint" fill-rule="evenodd" hidden></path>
      <g data-hint-marker hidden aria-hidden="true"><circle r="18"></circle><text y="7">?</text></g>
    </svg>
    <p class="states-feedback" role="status">${hand}<span data-feedback>${prompt}</span></p>
  </div>`;
}

export function pieceArt(shape: StateShape): string {
  const { x, y, width, height } = shape.bounds;
  const longName = shape.name.split(' ').some((word) => word.length > 10);
  return `<button type="button" class="states-piece" data-action="piece" data-piece="${shape.id}" aria-label="${shape.name} puzzle piece. Drag to its outline, or tap a slot.">
      <svg viewBox="${x - 6} ${y - 6} ${width + 12} ${height + 12}" aria-hidden="true"><path d="${shape.path}" fill="${shape.color}" stroke="#102f4c" stroke-width="2.7" vector-effect="non-scaling-stroke" fill-rule="evenodd"/></svg>
      <strong${longName ? ' class="states-long-name"' : ''}>${shape.name}</strong><small>${shape.abbreviation} · Drag me</small></button>`;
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

export const replayButton = button('replay', star + 'Play again');

export function pageDialog(title: string, content: string, index: number, count: number) {
  return `<div class="states-card">
    <header><h2 role="status">${title}</h2>${button('close', close, undefined, 'Close')}</header>
    ${content}
    <footer>${count > 1 ? button('previous', back, undefined, 'Previous page') : ''}
      <strong aria-live="polite">Page ${index + 1} / ${count}</strong>
      ${count > 1 ? button('next', back, undefined, 'Next page') : ''}
    </footer>
  </div>`;
}

export function completion() {
  return `<div class="states-card states-completion">${star}<h2>You built the United States!</h2>
    <p>All 50 states are home!</p>
    <div>${button('close', 'See map')}${button('replay', 'Play again')}${button('library', 'Games')}</div>
  </div>`;
}
