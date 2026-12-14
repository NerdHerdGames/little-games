import { describe, expect, it, vi } from 'vitest';
import { create } from './index';
import { buildWords } from '../../core/discoveryWords';
const ctx = {
  root: {} as HTMLElement,
  reducedMotion: true,
  muted: true,
  refresh: vi.fn(),
  tone: vi.fn(),
};

describe('Letter Factory', () => {
  it('offers a clue, keeps correct letters, and clears only the current board', () => {
    const game = create();
    game.act('letter0', ctx);
    game.act('letter2', ctx);
    expect(game.render(ctx)).toContain('Try “A”');
    expect(game.render(ctx)).not.toContain('data-action="letter0"');
    game.act('hint', ctx);
    expect(game.render(ctx)).toContain('lang-next');
    game.act('again', ctx);
    expect(game.render(ctx)).toContain('data-action="letter0"');
    expect(game.render(ctx)).not.toContain('lang-next');
  });
  it('accepts equivalent repeated letter cards in either order and refuses double use', () => {
    const game = buildWords([{ answer: 'TREE', symbol: '🌳', clue: 'A trunk with leaves.' }]);
    for (const id of [0, 1, 3, 3]) game.act('letter' + id, ctx);
    expect(game.render(ctx)).not.toContain('data-action="next"');
    game.act('letter2', ctx);
    expect(game.render(ctx)).toContain('TREE!');
    expect(game.render(ctx)).not.toContain('animateTransform');
    expect(game.render({ ...ctx, reducedMotion: false })).toContain('animateTransform');
  });
  it('completes every word and wraps with a fresh set of letters', () => {
    const game = create();
    const seen = new Set<string>();
    for (let round = 0; round < 16; round++) {
      const view = game.render(ctx);
      const tiles = Array.from(view.matchAll(/data-action="letter(\d+)" aria-label="([A-Z])"/g));
      expect(tiles.length).toBeGreaterThanOrEqual(3);
      const shuffled = tiles.map((tile) => tile[2]).join('');
      const word = tiles
        .sort((a, b) => Number(a[1]) - Number(b[1]))
        .map((tile) => tile[2])
        .join('');
      expect(word).not.toEqual(shuffled);
      seen.add(word);
      tiles.forEach((tile) => game.act('letter' + tile[1], ctx));
      expect(game.render(ctx)).toContain(word + '!');
      game.act('next', ctx);
    }
    expect(seen.size).toBe(16);
    expect(game.render(ctx)).toContain('I purr');
  });
});
