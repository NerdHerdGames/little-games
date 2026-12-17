import { pageCounter } from '../../ui/PageCounter';
import {
  CATALOGUE_DATE,
  MOON_SYSTEMS,
  moonPage,
  MOONS_PER_PAGE,
  type MoonSystem,
  type MoonData,
  systemFact,
  moonFact,
} from './systems';

export type Panel = 'info' | 'facts' | 'moons';
export const WORLD_PAGE_SIZE = 6;
export const needsWorldPages = (width: number, height: number) =>
  width < 800 || height < 460 || width <= height;
export const escapeHtml = (text: string): string =>
  text.replace(
    /[&<>"']/g,
    (char) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[char]!,
  );
export const button = (action: string, label: string) =>
  `<button type="button" data-action="${action}">${escapeHtml(label)}</button>`;

function grid(cards: string, page: number, count: number, prefix: string) {
  if (count === 1) return `<div class="moon-grid">${cards}</div>`;
  return `<div class="moon-pages">
 <button type="button" data-action="${prefix}:previous" aria-label="Previous page">‹</button>
 <div class="moon-grid">${cards}</div>
 <button type="button" data-action="${prefix}:next" aria-label="Next page">›</button>
 ${pageCounter(page, count)}</div>`;
}

export function worldPicker(page: number, paged: boolean) {
  const start = page * WORLD_PAGE_SIZE;
  const worlds = paged ? MOON_SYSTEMS.slice(start, start + WORLD_PAGE_SIZE) : MOON_SYSTEMS;
  const cards = worlds
    .map(
      (system) => `<button type="button" data-action="world:${system.id}" class="moon-world">
 <img src="${import.meta.env.BASE_URL}${system.spritePath}" alt=""/>
 <strong>${escapeHtml(system.name)}</strong>
 <span>${system.moons.length} ${system.moons.length === 1 ? 'moon' : 'moons'} · ${system.dwarf ? 'Dwarf planet' : 'Planet'}</span></button>`,
    )
    .join('');
  return `<main class="moon-picker">${grid(cards, page, paged ? Math.ceil(MOON_SYSTEMS.length / WORLD_PAGE_SIZE) : 1, 'worlds')}</main>`;
}

export function panelContent(
  panel: Panel,
  system: MoonSystem,
  moon: MoonData | undefined,
  page: number,
  fallback: boolean,
  muted: boolean,
) {
  const close = button('close', 'Close');
  if (panel === 'moons') {
    const cards = moonPage(system, page)
      .map((m) => button('view:moon:' + m.id, m.name))
      .join('');
    return `<section class="moon-catalogue"><header>${button('view:system', 'All together')}${button('view:planet', system.name)}${close}</header>
 ${grid(cards, page, Math.ceil(system.moons.length / MOONS_PER_PAGE), 'moons')}</section>`;
  }
  if (panel === 'info')
    return `<section class="solar-orbit-card"><h2>Moon Explorer</h2>
 <p>Mercury, Venus, and Ceres have no known moons. Moon counts can change with new discoveries.</p>
 <p>All catalogued moons appear together in the 3D overview. Sizes and orbits are adjusted to help you see them.</p>
 <small>Moon names from NASA / JPL · Checked ${CATALOGUE_DATE}. Worlds by NASA VTAD and Earth Observatory. Mars courtesy NASA/JPL-Caltech. Moon imagery by NASA.</small><footer>${close}</footer></section>`;
  const note = fallback
    ? 'Illustrated picture view.'
    : system.id === 'earth'
      ? 'Surface imagery from NASA.'
      : moon
        ? 'Illustrated moon surface.'
        : 'NASA model with illustrative details.';
  return `<section class="solar-orbit-card"><h2>Meet ${escapeHtml(moon?.name ?? system.name)}</h2>
 <p>${escapeHtml(moon ? moonFact(system, moon) : systemFact(system))}</p><small>${note}</small>
 <footer>${button('read', muted ? 'Sound off' : 'Read to me')}${close}</footer></section>`;
}
