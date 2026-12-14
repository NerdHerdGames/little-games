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
