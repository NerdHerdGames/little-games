import { button, type ActivityContext } from '../core/Activity';

export const ink = '#233251';
export const palette = [
  '#f96767',
  '#ffb943',
  '#ffe66c',
  '#60d995',
  '#42bbee',
  '#9662d5',
  '#ff8dc1',
  ink,
  '#fff9ea',
];
const names = ['Coral', 'Orange', 'Yellow', 'Mint', 'Blue', 'Violet', 'Pink', 'Navy', 'Cream'];
export const clamp = (n: number, min: number, max: number) => Math.max(min, Math.min(max, n));
export const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('');
export const swatches = (color: number, count = palette.length) =>
  repeat(count, (i) =>
    button(
      'paint' + i,
      `<span class="cr-dot" style="background:${palette[i]}">${color === i ? '✓' : ''}</span>`,
      color === i,
      names[i],
    ),
  );
export const choices = (id: string, items: readonly string[], selected: number) =>
  items.map((label, i) => button(id + i, label, i === selected)).join('');
export const scene = (art: string, note: string, tools: string, interactive = true, side = '') =>
  `<div class="cr-workspace"><div class="cr-stage"><div class="ag-note">${note}</div><svg class="cr-canvas" viewBox="0 0 720 384" ${interactive ? 'data-surface' : ''} aria-label="${note.replace(/<[^>]+>/g, '')}">${art}</svg></div><div class="cr-tray"><div class="ag-tools">${tools}</div>${side}</div></div>`;
export const update = (ctx: ActivityContext, id: string, html: string) => {
  const panel = ctx.root?.querySelector?.('.cr-' + id);
  if (panel) panel.innerHTML = html;
};
export const shape = (x: number, y: number, r: number, fill: string, stroke = ink, width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
export const word = (x: number, y: number, text: string, size = 25, fill = ink) =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-weight="bold" fill="${fill}" font-size="${size}">${text}</text>`;
export const star = (x: number, y: number, r: number, fill: string) =>
  `<path d="M0-1Q.14-.12 1 0Q.14.12 0 1Q-.14.12-1 0Q-.14-.12 0-1" transform="translate(${x} ${y}) scale(${r})" fill="${fill}"/>`;
export const sky = (top: string, bottom: string) =>
  `<defs><linearGradient id="cr-sky" x2="0" y2="1"><stop stop-color="${top}"/><stop offset="1" stop-color="${bottom}"/></linearGradient></defs><path d="M0 0H720V384H0Z" fill="url(#cr-sky)"/>`;
export const night = () =>
  sky('#191b4d', '#54438f') +
  repeat(74, (i) =>
    star((i * 137) % 720, (i * i * 51) % 384, 2 + (i % 5), i % 4 ? '#ffeed6' : '#8deeff'),
  );
export const meadow = (sunset = false) =>
  sky(sunset ? '#a492f7' : '#87d9fd', sunset ? '#ffc880' : '#fff5c5') +
  shape(584, 68, 42, '#fff3a7', '#fff7d2', 10) +
  `<path fill="#fff" opacity=".9" d="M76 87q-20-40 23-37q31-57 72 0q50 0 20 37ZM329 125q-9-34 20-31q21-35 50 3q29 0 24 28Z"/><path d="M0 260Q120 125 400 248Q625 140 720 216V384H0" fill="#69c49c"/><path d="M0 239Q235 335 430 253T720 254V384H0" fill="#aeeb95"/>` +
  repeat(
    28,
    (i) =>
      `<path transform="translate(${(i * 131) % 720} ${280 + ((i * 63) % 100)})" stroke="#5eb48d" stroke-width="4" fill="none" d="M-6-6L0 1 6-8"/>`,
  );
export const face = (x: number, y: number, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})" fill="${ink}"><circle cx="-18" r="5"/><circle cx="18" r="5"/><path d="M-9 5Q0 19 9 5" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round"/><g fill="#ff9095"><ellipse cx="-27" cy="10" rx="7" ry="4"/><ellipse cx="27" cy="10" rx="7" ry="4"/></g></g>`;
export const sound = (
  ctx: ActivityContext,
  midi: number,
  delay = 0,
  seconds = 0.34,
  wave: OscillatorType = 'sine',
) => ctx.tone(440 * 2 ** ((midi - 69) / 12), seconds, wave, delay);
export const undo = () => button('undo', '↶ Undo');
export const angle = (i: number, n: number) => (i * 2 * Math.PI) / n;
