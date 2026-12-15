import { describe, expect, it, vi } from 'vitest';
import { ACTIVITIES, GAMES } from '../games/registry';
import { GameLibrary } from './GameLibrary';
import { tiles } from './engineering';
import { ride } from '../games/train-track-builder';
import { driven } from '../games/gear-factory';
import { drop } from '../games/block-builder';
import { create as musicMaker } from '../games/little-music-maker';

describe('Town activity selection', () => {
  it('offers each selected activity in its shelf and All Games', () => {
    const expected = {
      art: ['symmetry-painter', 'paper-snowflakes', 'sticker-world', 'stained-glass-studio'],
      music: ['little-music-maker'],
      building: ['train-track-builder', 'gear-factory', 'block-builder'],
      relax: ['bubble-pop', 'water-ripples', 'magnetic-particles', 'rock-paper-scissors'],
      town: ['ice-cream-parlor', 'pizza-maker', 'bowling'],
      feelings: ['expression-match', 'feelings-explorer'],
      learning: [
        'number-trail',
        'counting-garden',
        'letter-factory',
        'pattern-train',
        'clock-workshop',
        'little-shopkeeper',
        'build-a-sentence',
        'more-or-less',
      ],
    } as const;
    const library = new GameLibrary({ getItem: () => null, setItem: () => {} });
    for (const key of Object.keys(expected) as (keyof typeof expected)[]) {
      const games = library
        .sections(key)
        .flatMap((s) => s.games)
        .filter((game) => game.sceneKey === 'Activity');
      expect(games.map((game) => game.id)).toEqual(expected[key]);
    }
    const ids = ACTIVITIES.map((game) => game.id);
    expect(ids.sort()).toEqual(Object.values(expected).flat().sort());
    expect(
      GAMES.filter((game) => game.sceneKey === 'Activity')
        .map((game) => game.id)
        .sort(),
    ).toEqual(ids);
  });

  it('filters saved entries for games no longer offered', () => {
    const library = new GameLibrary({
      getItem: () =>
        JSON.stringify({
          favorites: ['my-aquarium', 'paper-snowflakes'],
          recent: ['bubble-pop', 'water-works'],
        }),
      setItem: () => {},
    });
    expect(library.sections('favorites')[0]?.games.map((game) => game.id)).toEqual([
      'paper-snowflakes',
    ]);
    expect(library.sections('recent')[0]?.games.map((game) => game.id)).toEqual(['bubble-pop']);
  });
});

describe('Workshop and music rules', () => {
  it('turns the train at a switch and stops at the end', () => {
    const track = tiles({ 0: 'Station', 1: 'Switch', 2: 'Track', 7: 'Track' });
    expect(ride(track, 0)).toEqual([0, 1, 2]);
    track[1] = 'Turn';
    expect(ride(track, 0)).toEqual([0, 1, 7]);
  });
  it('requires matching gear spacing to drive a fan', () => {
    expect(driven(tiles({ 6: 'Motor', 7: 'Large', 8: 'Fan' })).has(8)).toBe(true);
    expect(driven(tiles({ 6: 'Motor', 7: 'Small', 8: 'Fan' })).has(8)).toBe(false);
  });
  it('rolls cylinders down a ramp and leaves blocks on it', () => {
    const columns = [['Ramp R'], [], [], [], [], []];
    expect(drop(columns, 0, 'Cylinder').col).toBe(1);
    expect(drop(columns, 0, 'Block').col).toBe(0);
  });
  it('plays an added note and lets a second tap remove it', () => {
    const tone = vi.fn();
    const ctx = {
      root: {} as HTMLElement,
      muted: false,
      reducedMotion: true,
      refresh: vi.fn(),
      tone,
    };
    const activity = musicMaker();
    activity.point!(0.14, 0.1, 'start', ctx);
    activity.act('play', ctx);
    expect(tone).toHaveBeenCalledTimes(2);
    activity.act('play', ctx);
    activity.point!(0.14, 0.1, 'start', ctx);
    activity.act('play', ctx);
    for (let i = 0; i < 40; i++) activity.tick!(0.1, ctx);
    expect(tone).toHaveBeenCalledTimes(2);
  });
});
