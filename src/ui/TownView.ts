import { pageCounter } from './PageCounter';
import type { PreferencesValue } from '../core/Preferences';
import type { GameLibrary, Shelf, ShelfPage } from '../core/GameLibrary';
import { CATEGORIES, TOWN, type CategoryId, type GameDefinition } from '../games/registry';
import './town.css';

// Source coordinates in LittleGameTownScreen-expanded.png. Keep each building and its sign
// in one target. The same bounds supply the individual tiles on narrow screens.
type Rect = [x: number, y: number, width: number, height: number];
const map: Rect = [16, 112, 1640, 728];
const buildings: Record<CategoryId, Rect> = {
  relax: [148, 122, 306, 245],
  space: [460, 122, 298, 245],
  art: [778, 122, 326, 245],
  music: [1137, 122, 288, 245],
  animals: [226, 368, 366, 210],
  town: [628, 368, 426, 210],
  building: [1123, 368, 374, 210],
  puzzles: [147, 579, 287, 241],
  feelings: [450, 579, 322, 241],
  learning: [786, 579, 341, 241],
  world: [1161, 579, 300, 241],
};

function artwork([x, y, width, height]: Rect): string {
  const sourceWidth = 1672;
  const sourceHeight = 941;
  return `background-size:${(100 * sourceWidth) / width}% ${(100 * sourceHeight) / height}%;
    background-position:${(100 * x) / (sourceWidth - width)}% ${(100 * y) / (sourceHeight - height)}%;
    --ratio:${width}/${height}`;
}

function destination(id: CategoryId): string {
  const [x, y, w, h] = buildings[id];
  const bounds = `left:${(100 * (x - map[0])) / map[2]}%;top:${(100 * (y - map[1])) / map[3]}%;
    --w:${(100 * w) / map[2]}%;--h:${(100 * h) / map[3]}%`;
  // On small screens use live text instead of the painted signs.
  return `<button data-action="${id}" class="town-place" aria-label="${TOWN[id]}" style="${bounds}">
    ${icon([x, y, w, h - 60])}<strong>${TOWN[id]}</strong></button>`;
}

function icon(rect: Rect): string {
  return `<span aria-hidden="true" class="town-art" style="${artwork(rect)}"></span>`;
}

const star = `<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M29 6 Q32 0 35 6 L43 22 60 24 Q64 25 61 29 L48 41 51 58 Q51 63 46 60 L32 52 17 60 Q12 63 13 57 L16 41 3 29 Q0 25 5 24 L21 22Z" stroke="currentColor" stroke-width="3.5" stroke-linejoin="round"/></svg>`;
const arrow = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m15 4-8 8 8 8" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

function sound(muted: boolean): string {
  return `<button data-action="mute" aria-label="Mute sound" aria-pressed="${muted}">
    <svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M3 13H10L20 5Q23 3 23 7V33Q23 37 20 35L10 27H3Q1 27 1 25V15Q1 13 3 13Z"/>
    <path d="${muted ? 'M28 15L38 25M38 15L28 25' : 'M28 14Q34 20 28 26M33 9Q44 20 33 31'}" stroke="currentColor" fill="none" stroke-width="4" stroke-linecap="round"/></svg></button>`;
}

const shortcuts = [
  ['favorites', 'Favorites', [198, 861, 66, 64]],
  ['recent', 'Recent', [559, 861, 66, 64]],
  ['surprise', 'Surprise Me', [890, 861, 65, 65]],
  ['all', 'All Games', [1245, 863, 62, 60]],
] as const;

export function townHome(muted: boolean): string {
  return `<div class="town-home">
    <header>
      <button data-action="library" aria-label="Library">${arrow}<span>Library</span></button>
      <h1 class="town-art" aria-label="Little Games" style="${artwork([596, 4, 460, 96])}"></h1>
      <div><button data-action="settings" aria-label="Settings">${icon([1482, 30, 46, 46])}</button>${sound(muted)}</div>
    </header>
    <nav aria-label="Explore the town" class="town-map town-art" style="${artwork(map)}">
      ${(Object.keys(TOWN) as CategoryId[]).map(destination).join('')}
    </nav>
    <nav class="town-shortcuts" aria-label="Shortcuts">
      ${shortcuts.map(([action, name, rect]) => `<button data-action="${action}">${icon([...rect])}${name}</button>`).join('')}
    </nav>
  </div>`;
}

const labels = {
  ...CATEGORIES,
  favorites: 'Favorites',
  recent: 'Recent',
  all: 'All Games',
  settings: 'Settings',
};

function heading(shelf: Shelf | 'settings', muted: boolean): string {
  return `<header><button data-action="back" aria-label="Back to town">${arrow}<span>Town</span></button>
    <h1>${labels[shelf]}</h1><div>${sound(muted)}</div></header>`;
}

export function townSettings({ muted, reducedMotion }: PreferencesValue): string {
  return `<div class="town-page">${heading('settings', muted)}
    <section class="town-options">
      <button data-action="mute-setting">Sound <strong>${muted ? 'Off' : 'On'}</strong></button>
      <button data-action="motion">Motion <strong>${reducedMotion ? 'Reduced' : 'Gentle'}</strong></button>
      <p>Your choices are saved on this device.</p>
    </section></div>`;
}

function card(game: GameDefinition, favorite: boolean, group: string): string {
  const image = game.icon
    ? `<img src="${import.meta.env.BASE_URL}${game.icon.path}" alt="">`
    : game.symbol;
  return `<article style="--accent:#${game.accentColor.toString(16).padStart(6, '0')}">
    <button class="town-play" data-action="play:${game.id}">
      <span class="town-thumbnail" aria-hidden="true">${image}</span>
      <span class="town-copy">${group ? `<span class="town-group">${group}</span>` : ''}
        <strong>${game.title}</strong><small>${game.description}</small></span>
    </button>
    <button class="town-star" data-action="star:${game.id}" aria-label="Favorite ${game.title}" aria-pressed="${favorite}">${star}</button>
  </article>`;
}

export function gameShelf(
  shelf: Shelf,
  { index, count, items }: ShelfPage,
  library: GameLibrary,
  muted: boolean,
): string {
  const header = heading(shelf, muted);
  if (!items.length) {
    const empty =
      shelf === 'favorites'
        ? 'Tap the star beside a game to save it here.'
        : 'Games you play will appear here.';
    return `<div class="town-page">${header}<section class="town-options"><p>${empty}</p>
      <button data-action="all">All Games</button></section></div>`;
  }

  const cards = items.map(({ game, heading }) => card(game, library.isFavorite(game), heading));
  return `<div class="town-page town-shelf">
    ${header}
    <div class="town-browser">
      ${count > 1 ? `<button class="town-turn" data-action="prev-page" aria-label="Previous page">${arrow}</button>` : ''}
      <div class="town-cards">${cards.join('')}</div>
      ${count > 1 ? `<button class="town-turn" data-action="next-page" aria-label="Next page">${arrow}</button>` : ''}
    </div>
    ${pageCounter(index, count)}
  </div>`;
}
