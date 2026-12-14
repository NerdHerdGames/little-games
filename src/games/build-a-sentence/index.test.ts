import { expect, it, vi } from 'vitest';
import { create } from './index';
const ctx = {
  root: {} as HTMLElement,
  reducedMotion: true,
  muted: true,
  refresh: vi.fn(),
  tone: vi.fn(),
};

it('Build a Sentence keeps placed cards through a miss and reads the assembled story', () => {
  const game = create();
  game.act('letter0', ctx);
  game.act('letter2', ctx);
  expect(game.render(ctx)).toContain('Try “dog”');
  for (const i of [1, 2, 3, 4]) game.act('letter' + i, ctx);
  const result = game.render(ctx);
  expect(result).toContain('The dog finds a ball.');
  expect(result).toContain('Next story');
  expect(result).not.toContain('animateTransform');
  expect(game.render({ ...ctx, reducedMotion: false })).toContain('animateTransform');
  game.act('next', ctx);
  expect(game.render(ctx)).toContain('A home for eggs');
});
it('offers all 12 stories, keeps gestures optional and never requires sound', () => {
  const game = create();
  const seen = new Set<string>();
  for (let round = 0; round < 12; round++) {
    const words = Array.from(
      game.render(ctx).matchAll(/data-action="letter(\d+)" aria-label="(\w+)"/g),
    ).sort((a, b) => Number(a[1]) - Number(b[1]));
    expect(words.length).toBeGreaterThanOrEqual(4);
    words.forEach((w) => game.act('letter' + w[1], ctx));
    const phrase = words.map((w) => w[2]).join(' ') + '.';
    expect(game.render(ctx)).toContain(phrase);
    seen.add(phrase);
    game.act('next', ctx);
  }
  expect(seen.size).toBe(12);
  expect(game.render(ctx)).toContain('Look what the dog found!');
});
