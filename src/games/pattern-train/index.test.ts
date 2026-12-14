import { expect, it, vi } from 'vitest';
import { create } from './index';
const ctx = {
  root: {} as HTMLElement,
  reducedMotion: true,
  muted: true,
  refresh: vi.fn(),
  tone: vi.fn(),
};

it('Pattern Train gives an accessible hint after a miss and still accepts the correct piece', () => {
  const game = create();
  game.act('pick0', ctx);
  expect(game.render(ctx)).toContain('3 gaps. Next is Circle');
  game.act('pick1', ctx);
  expect(game.render(ctx)).toContain('2 gaps. Next is Triangle');
  game.act('pick0', ctx);
  game.act('pick1', ctx);
  expect(game.render(ctx)).toContain('All aboard!');
  expect(game.render(ctx)).not.toContain('animateTransform');
  expect(game.render({ ...ctx, reducedMotion: false })).toContain('animateTransform');
});
it('allows all ten patterns including repeated shapes to be extended and replayed', () => {
  const game = create();
  for (const sequence of ['101', '002', '012', '012', '011', '002', '012', '010', '012', '011']) {
    for (const number of sequence) {
      expect(game.render(ctx)).toContain('data-action="pick' + number + '"');
      game.act('pick' + number, ctx);
    }
    expect(game.render(ctx)).toContain('Next train');
    game.act('next', ctx);
  }
  expect(game.render(ctx)).toContain('Triangle, Circle, Triangle, Circle, Triangle');
});
