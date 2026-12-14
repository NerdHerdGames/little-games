import { button } from '../core/Activity';
export { button };
export type { Activity, ActivityContext } from '../core/Activity';

export function repeat(count: number, draw: (index: number) => string) {
  return Array.from({ length: count }, (_, i) => draw(i)).join('');
}

export function options(items: readonly string[], selected = -1, prefix = 'pick') {
  return items.map((label, i) => button(prefix + i, label, i === selected)).join('');
}

export function dots(total: number, count: number) {
  return `<div class="ds-dots" aria-label="${count} of ${total}">${repeat(total, (i) => `<span>${i < count ? '✓' : '·'}</span>`)}</div>`;
}

export function board(note: string, art: string, tools: string, below = '', extra = '') {
  return `<section class="ds-page">
  <p class="ag-note" role="status">${note}</p>
  <div class="ds-layout">
  <div class="ds-stage">${art}${below}</div>
  <div class="ds-tools ag-tools">${tools}</div>
  </div>${extra}</section>`;
}

export function canvas(art: string, label: string, touch = false) {
  return `<svg class="ds-canvas" viewBox="0 0 720 360" role="img" aria-label="${label}" ${touch ? 'data-surface' : ''} xmlns="http://www.w3.org/2000/svg">${art}</svg>`;
}

export function at(x: number, y: number, content: string, scale = 1) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">${content}</g>`;
}

export function text(x: number, y: number, content: string, size = 30, fill = '#183952') {
  return `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" font-weight="bold" fill="${fill}">${content}</text>`;
}
export function glyph(x: number, y: number, content: string, size = 66) {
  return `<text x="${x}" y="${y + size * 0.32}" text-anchor="middle" font-size="${size}" font-family="Segoe UI Emoji, Noto Color Emoji, Apple Color Emoji, sans-serif">${content}</text>`;
}

export function tag(x: number, y: number, content: string, width = 190) {
  return at(
    x,
    y,
    `<rect x="${-width / 2}" y="-24" width="${width}" height="48" rx="24" fill="#fffef2" stroke="#193b53" stroke-width="3"/>${text(0, 9, content, 26)}`,
  );
}

export function sky(from = '#92def8', to = '#fbf4cb') {
  return `<defs><linearGradient id="ds-sky" x2="0" y2="1"><stop stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><path fill="url(#ds-sky)" d="M0 0H720V360H0Z"/>`;
}

export type Season =
  | 'meadow'
  | 'polar'
  | 'desert'
  | 'jungle'
  | 'autumn'
  | 'sea'
  | 'spring'
  | 'grassland';
export function scene(kind: Season = 'meadow') {
  if (kind === 'sea')
    return (
      sky('#69ecf5', '#2469aa') +
      `<path fill="#fff" opacity=".22" d="M55 0L0 174V0M100 0L42 249L210 0M655 0L515 282L708 0"/>` +
      repeat(
        9,
        (i) =>
          `<circle cx="${23 + i * 84}" cy="${33 + ((i * 113) % 234)}" r="${5 + (i % 4) * 3}" fill="none" stroke="#ecffff" stroke-width="3"/>`,
      ) +
      `<path d="M0 296Q165 278 320 308T720 298V360H0Z" fill="#ffe498"/><path d="M0 325Q190 296 285 337T720 319V360H0Z" fill="#f8c171"/>` +
      glyph(42, 272, '🌿', 104) +
      glyph(663, 288, '🪸', 102)
    );
  const colors = {
    meadow: ['#81c6a0', '#92d36d', '#5cb575', '🌳', '🌼'],
    jungle: ['#329478', '#66be73', '#309767', '🌴', '🌿'],
    desert: ['#eca369', '#ffdc8c', '#f7b262', '🌵', '🪨'],
    polar: ['#92b6de', '#fafcff', '#bce4f7', '🌲', '❄️'],
    autumn: ['#f7ab5c', '#ffd981', '#eda25f', '🍁', '🍂'],
    spring: ['#5cc097', '#bde676', '#60bf86', '🌸', '🌷'],
    grassland: ['#d1b36c', '#ffe584', '#c2be62', '🌳', '🌾'],
  } as const;
  const [hills, grass, front, tree, shrub] = colors[kind];
  return (
    sky(kind === 'polar' ? '#b8cdf7' : '#8fdffe', kind === 'autumn' ? '#ffbe8a' : '#fffbd5') +
    `<circle cx="601" cy="65" r="42" fill="#ffdf59"/><circle cx="601" cy="65" r="52" fill="none" stroke="#ffe596" stroke-width="5"/>
 <g fill="#ffffffdf"><path d="M65 83a24 24 0 1 1 8-45 39 39 0 0 1 73 6 23 23 0 1 1 9 39Z"/><path d="M384 67a14 14 0 0 1 4-28 29 29 0 0 1 55 1 18 18 0 1 1 11 27Z"/></g>
 <path d="M0 166Q105 91 274 190Q495 75 720 179V360H0Z" fill="${hills}"/>
 <path d="M0 197Q170 167 342 202T720 187V360H0Z" fill="${grass}"/>
 <path d="M0 294Q182 338 395 303T720 311V360H0Z" fill="${front}"/>` +
    glyph(44, 157, tree, 149) +
    glyph(655, 170, tree, 116) +
    glyph(80, 307, shrub, 68) +
    glyph(635, 324, shrub, 65) +
    repeat(
      14,
      (i) =>
        `<ellipse fill="#174c511c" rx="8" ry="3" cx="${(i * 93) % 700}" cy="${225 + ((i * 17) % 128)}"/>`,
    )
  );
}

export function shuffle<T>(items: readonly T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

export function pickIndex(action: string, prefix = 'pick') {
  if (!action.startsWith(prefix)) return -1;
  return Number(action.slice(prefix.length));
}
