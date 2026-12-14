import { expect, it, vi } from 'vitest';
import { create } from './index';
const ctx = {
  root: {} as HTMLElement,
  reducedMotion: true,
  muted: true,
  refresh: vi.fn(),
  tone: vi.fn(),
};

it('More or Less handles zero and eight fruit and leaves the target basket untouched', () => {
  const game = create();
  for (let i = 0; i < 10; i++) game.act('remove', ctx);
  expect(game.render(ctx)).toContain('Left basket has 0. Right basket has 4.');
  for (let i = 0; i < 10; i++) game.act('add', ctx);
  expect(game.render(ctx)).toContain('Left basket has 8. Right basket has 4.');
});
it('can solve and revisit all filling challenges', () => {
  const game = create();
  for (const steps of [3, 2, -3, -4, 3, -2, 5, 3, -3, -1, 1, 5]) {
    expect(game.render(ctx)).not.toContain('data-action="next"');
    for (let i = 0; i < Math.abs(steps); i++) game.act(steps > 0 ? 'add' : 'remove', ctx);
    expect(game.render(ctx)).toContain('data-action="next"');
    game.act('next', ctx);
  }
  expect(game.render(ctx)).toContain('Left basket has 1. Right basket has 4.');
});
it('offers comparison practice with gentle hints and a way back to filling', () => {
  const game = create();
  game.act('mode', ctx);
  game.act('left', ctx);
  expect(game.render(ctx)).toContain('Count the fruit');
  for (const choice of ['right', 'right', 'same', 'left']) {
    game.act(choice, ctx);
    expect(game.render(ctx)).toContain('data-action="next"');
    game.act('next', ctx);
  }
  game.act('mode', ctx);
  expect(game.render(ctx)).toContain('data-action="add"');
});
