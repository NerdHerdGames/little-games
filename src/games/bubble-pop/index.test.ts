import { expect, it, vi } from 'vitest';
import { create } from './index';

it('starts with large bubbles on a short screen and preserves the board across rotation', () => {
  const game = create();
  const root = { clientWidth: 900, clientHeight: 253 };
  const ctx = {
    root: root as HTMLElement,
    muted: true,
    reducedMotion: true,
    refresh: vi.fn(),
    tone: vi.fn(),
  };
  expect(game.render(ctx)).toContain('Little bubbles');
  game.point!(0.1, 0.25, 'start', ctx);
  root.clientHeight = 600;
  expect(game.render(ctx)).toContain('Little bubbles');
  for (let i = 1; i < 8; i++)
    game.point!(((i % 4) + 0.5) / 4, (Math.floor(i / 4) + 0.5) / 2, 'start', ctx);
  expect(game.render(ctx)).toContain('A quiet moment');
  game.act('more', ctx);
  expect(game.render(ctx)).toContain('Tap or sweep');
  game.act('size', ctx);
  expect(game.render(ctx)).toContain('Big bubbles');
  expect(create().render(ctx)).toContain('Big bubbles');
});
