import { button } from '../core/Activity';

export const row = (...items: string[]) => `<div class="ag-tools">${items.join('')}</div>`;
export const note = (text: string) => `<p class="ag-note" role="status">${text}</p>`;
export const choices = (labels: readonly string[], prefix: string, selected?: number) =>
  row(
    ...labels.map((label, i) =>
      button(prefix + i, label, selected === undefined ? undefined : selected === i),
    ),
  );
export const panel = (main: string, side: string) =>
  `<div class="adv-panel"><div class="adv-main">${main}</div><aside>${side}</aside></div>`;
export const stage = (scene: string, label: string, surface = false) =>
  `<div class="ag-board adv-stage"><svg viewBox="0 0 800 440" aria-label="${label}" role="img" ${surface ? 'data-surface' : ''}>${scene}</svg></div>`;
export const icon = (x: number, y: number, symbol: string, size = 72) =>
  `<text x="${x}" y="${y + size * 0.32}" text-anchor="middle" font-family="Segoe UI Emoji, Noto Color Emoji, sans-serif" font-size="${size}" font-weight="normal">${symbol}</text>`;
export const caption = (x: number, y: number, text: string, size = 27, fill = '#142f4b') =>
  `<text x="${x}" y="${y}" text-anchor="middle" font-size="${size}" fill="${fill}" font-weight="bold">${text}</text>`;
export const landscape = (sky = '#b4e5fa', grass = '#a9de96') =>
  `<rect width="800" height="440" fill="${sky}"/><circle cx="680" cy="82" r="46" fill="#ffdc71"/><path d="M-20 240 Q160 120 440 225 T820 190V440H-20" fill="#75bfad"/><path d="M-20 260 Q150 205 394 240 T820 198V440H-20" fill="${grass}"/><path d="M420 230Q260 265 414 321T310 465H550Q650 362 465 315T440 230Z" fill="#ffe4ad"/>${icon(95, 207, '🌳', 133)}${icon(743, 225, '🌲', 118)}${icon(209, 90, '☁️', 95)}${icon(56, 390, '🌼', 48)}${icon(660, 357, '🌷', 50)}`;
export function shuffle<T>(items: readonly T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j]!, copy[i]!];
  }
  return copy;
}
