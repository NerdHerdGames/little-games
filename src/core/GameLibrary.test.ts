import { describe, expect, it } from 'vitest';
import { CATEGORIES, GAMES, type CategoryId } from '../games/registry';
import { GameLibrary } from './GameLibrary';

function memory(initial: string | null = null) {
  let value = initial;
  return {
    getItem: () => value,
    setItem: (_key: string, data: string) => {
      value = data;
    },
  };
}

describe('Little Games town', () => {
  it('has populated destinations covering every game and no duplicates within a destination', () => {
    const library = new GameLibrary(memory());
    const found = new Set<string>();
    for (const id of Object.keys(CATEGORIES) as CategoryId[]) {
      const games = library.sections(id).flatMap((section) => section.games);
      expect(games.length).toBeGreaterThan(0);
      expect(new Set(games).size).toBe(games.length);
      games.forEach((game) => found.add(game.id));
    }
    expect(found).toEqual(new Set(GAMES.map((game) => game.id)));
    expect(library.sections('all')[0]?.games).toEqual(GAMES);
  });

  it('groups the space games into three sections without losing games', () => {
    const sections = new GameLibrary(memory()).sections('space');
    expect(sections.map((section) => section.heading)).toEqual([
      'Explore Space',
      'Space Adventures',
      'Space Puzzles',
    ]);
    expect(new Set(sections.flatMap((section) => section.games))).toEqual(
      new Set(GAMES.filter((game) => game.categories.includes('space'))),
    );
  });

  it('pages through the whole library six at a time and wraps both ways', () => {
    const library = new GameLibrary(memory());
    const first = library.page('all', 0);
    const last = library.page('all', 0, -1);
    expect(first.count).toBe(Math.ceil(GAMES.length / 6));
    expect(last.index).toBe(first.count - 1);
    expect(library.page('all', last.index, 1)).toEqual(first);
    const pages = Array.from({ length: first.count }, (_, index) => library.page('all', index));
    expect(pages.slice(0, -1).every((page) => page.items.length === 6)).toBe(true);
    expect(pages.flatMap((page) => page.items.map((item) => item.game))).toEqual(GAMES);
  });

  it('fills pages across space sections, keeping each game with its heading', () => {
    const library = new GameLibrary(memory());
    const first = library.page('space', 0);
    expect(first.items).toHaveLength(6);
    const items = Array.from({ length: first.count }, (_, index) =>
      library.page('space', index),
    ).flatMap((page) => page.items);
    for (const section of library.sections('space')) {
      expect(
        items.filter((item) => item.heading === section.heading).map((item) => item.game),
      ).toEqual(section.games);
    }
  });

  it('stays on a valid page when the last favorite on a page is removed', () => {
    const library = new GameLibrary(memory());
    expect(library.page('favorites', 0, -1)).toEqual({ index: 0, count: 1, items: [] });
    for (const game of GAMES.slice(0, 7)) library.toggleFavorite(game);
    const second = library.page('favorites', 0, 1);
    expect(second.items).toHaveLength(1);
    library.toggleFavorite(second.items[0]!.game);
    const remaining = library.page('favorites', second.index);
    expect(remaining.index).toBe(0);
    expect(remaining.count).toBe(1);
    expect(remaining.items).toHaveLength(6);
  });

  it('shares favorites across categories and remembers unique recent games in play order', () => {
    const storage = memory();
    const library = new GameLibrary(storage);
    const rocket = GAMES.find((game) => game.id === 'rocket-workshop')!;
    library.toggleFavorite(rocket);
    library.recordPlay(rocket);
    library.recordPlay(GAMES[0]!);
    library.recordPlay(rocket);
    const next = new GameLibrary(storage);
    expect(next.sections('favorites')[0]?.games).toEqual([rocket]);
    expect(next.sections('recent')[0]?.games).toEqual([rocket, GAMES[0]]);
    next.toggleFavorite(rocket);
    expect(new GameLibrary(storage).isFavorite(rocket)).toBe(false);
  });

  it('discards missing games, repeats and invalid local data', () => {
    const library = new GameLibrary(
      memory('{"favorites":["missing","color-lab","color-lab",null]}'),
    );
    expect(library.sections('favorites')[0]?.games.map((game) => game.id)).toEqual(['color-lab']);
    expect(new GameLibrary(memory('{')).sections('recent')[0]?.games).toEqual([]);
  });
});
