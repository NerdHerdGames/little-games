import { GAMES, type CategoryId, type GameDefinition } from '../games/registry';
import type { KeyValueStorage } from './Preferences';

export type Shelf = CategoryId | 'favorites' | 'recent' | 'all';
export interface GameSection {
  heading: string;
  games: readonly GameDefinition[];
}

const PAGE_SIZE = 6;

export interface ShelfPage {
  index: number;
  count: number;
  items: { game: GameDefinition; heading: string }[];
}

const KEY = 'little-games-library-v1';
const byId = new Map(GAMES.map((game) => [game.id, game]));

function savedGames(value: unknown): GameDefinition[] {
  if (!Array.isArray(value)) return [];
  return [...new Set<unknown>(value)].flatMap((id) => {
    const game = typeof id === 'string' && byId.get(id);
    return game ? [game] : [];
  });
}

export class GameLibrary {
  private favorites: GameDefinition[] = [];
  private recent: GameDefinition[] = [];

  constructor(private readonly storage: KeyValueStorage = localStorage) {
    try {
      const data = JSON.parse(storage.getItem(KEY) ?? '{}') as {
        favorites?: unknown;
        recent?: unknown;
      };
      this.favorites = savedGames(data.favorites);
      this.recent = savedGames(data.recent);
    } catch {
      // Keep the library usable if local data is damaged or storage is disabled.
    }
  }

  isFavorite(game: GameDefinition): boolean {
    return this.favorites.includes(game);
  }

  toggleFavorite(game: GameDefinition): void {
    if (this.isFavorite(game)) this.favorites = this.favorites.filter((item) => item !== game);
    else this.favorites.push(game);
    this.save();
  }

  recordPlay(game: GameDefinition): void {
    this.recent = [game, ...this.recent.filter((item) => item !== game)].slice(0, 8);
    this.save();
  }

  private save(): void {
    try {
      this.storage.setItem(
        KEY,
        JSON.stringify({
          favorites: this.favorites.map((game) => game.id),
          recent: this.recent.map((game) => game.id),
        }),
      );
    } catch {
      // Changes still apply for this session.
    }
  }

  page(shelf: Shelf, requestedIndex: number, turn: -1 | 0 | 1 = 0): ShelfPage {
    const items = this.sections(shelf).flatMap(({ heading, games }) =>
      games.map((game) => ({ game, heading })),
    );
    // The last page can disappear when a favorite is removed.
    const count = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
    const current = Math.max(0, Math.min(requestedIndex, count - 1));
    const index = (current + turn + count) % count;
    const start = index * PAGE_SIZE;
    return { index, count, items: items.slice(start, start + PAGE_SIZE) };
  }

  sections(shelf: Shelf): GameSection[] {
    if (shelf === 'favorites' || shelf === 'recent') return [{ heading: '', games: this[shelf] }];
    if (shelf === 'all') return [{ heading: '', games: GAMES }];
    const games = GAMES.filter((game) => game.categories.includes(shelf));
    if (shelf !== 'space') return [{ heading: '', games }];

    const adventures = [
      'astronaut-academy',
      'rocket-workshop',
      'star-collector',
      'asteroid-patrol',
    ];
    return [
      {
        heading: 'Explore Space',
        games: games.filter(
          (game) => !game.categories.includes('puzzles') && !adventures.includes(game.id),
        ),
      },
      { heading: 'Space Adventures', games: games.filter((game) => adventures.includes(game.id)) },
      {
        heading: 'Space Puzzles',
        games: games.filter((game) => game.categories.includes('puzzles')),
      },
    ];
  }
}
