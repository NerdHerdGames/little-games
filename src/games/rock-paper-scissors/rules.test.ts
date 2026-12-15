import { describe, expect, it, vi } from 'vitest';
import { create } from './index';
import { BEAT, MOVES, result } from './rules';

const context = () => ({
  root: {} as HTMLElement,
  muted: false,
  reducedMotion: false,
  tone: vi.fn(),
  clip: vi.fn(),
  refresh: vi.fn(),
});

describe('Rock, Paper, Scissors', () => {
  it('scores all nine matchups', () => {
    const tie = "It's a tie!";
    const win = 'You win!';
    const loss = 'Computer wins!';
    expect(MOVES.map((player) => MOVES.map((cpu) => result(player, cpu).title))).toEqual([
      [tie, loss, win],
      [win, tie, loss],
      [loss, win, tie],
    ]);
  });

  it('chooses once and keeps both moves secret until the spoken Shoot beat', () => {
    const ctx = context();
    const random = vi.fn(() => 0.5);
    const game = create(random);
    game.act('Rock', ctx);
    game.act('Scissors', ctx);
    game.act('again', ctx);
    expect(random).toHaveBeenCalledOnce();
    for (const word of MOVES) {
      const board = game.render(ctx);
      expect(board).toContain(`<h2>${word}</h2>`);
      expect(board.match(/data-move="hidden"/g)).toHaveLength(2);
      expect(board).not.toContain('rps-art');
      game.tick!(BEAT, ctx);
    }
    const reveal = game.render(ctx);
    expect(reveal).toContain('Shoot!');
    expect(reveal).toContain('data-move="Rock"');
    expect(reveal).toContain('data-move="Paper"');
    expect(ctx.clip.mock.calls).toEqual([0, 1, 2, 3].map((i) => [i * BEAT, BEAT]));
    game.tick!(BEAT, ctx);
    expect(game.render(ctx)).toContain('Paper covers rock.');
    game.act('again', ctx);
    expect(game.render(ctx)).toContain('Pick your move!');
    game.act('Paper', ctx);
    expect(random).toHaveBeenCalledTimes(2);
  });

  it('keeps the visual rhythm when muted and honors mute changes during a round', () => {
    const ctx = context();
    ctx.reducedMotion = true;
    const game = create(() => 0.9999);
    game.act('Scissors', ctx);
    ctx.muted = true;
    for (let i = 0; i < 50; i++) game.tick!(0.08, ctx);
    expect(ctx.clip).toHaveBeenCalledOnce();
    expect(ctx.refresh).toHaveBeenCalledTimes(4);
    expect(game.render(ctx)).toContain("It's a tie!");
  });
});
