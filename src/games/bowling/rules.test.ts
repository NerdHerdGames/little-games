import { describe, expect, it, vi } from 'vitest';
import { create } from './index';
import { Bowling, FRAMES, AIM_LIMIT } from './rules';
import { aimForTouch } from './art';

function roll(game: Bowling) {
  game.launch();
  game.advance(3);
}

describe('Bowling', () => {
  it('counts a chain reaction only once and leaves the standing pins for the spare', () => {
    const game = new Bowling();
    roll(game);
    expect(game.phase).toBe('aim');
    expect(game.roll).toBe(2);
    expect(game.total).toBe(8);
    expect(game.pins).toHaveLength(2);
    expect(game.scores).toEqual([]);
    roll(game);
    expect(game.message).toContain('Spare');
    expect(game.scores).toEqual([10]);
    expect(game.total).toBe(10);
    game.next();
    expect(game.frame).toBe(2);
    expect(game.roll).toBe(1);
    expect(game.standing).toBe(10);
    expect(game.total).toBe(10);
  });

  it('scores a strike in one roll, stops after five frames, and ignores extra rolls', () => {
    const game = new Bowling();
    for (let i = 0; i < FRAMES; i++) {
      game.aimAt(0.5);
      roll(game);
      expect(game.message).toContain('Strike');
      expect(game.total).toBe((i + 1) * 10);
      game.next();
    }
    roll(game);
    expect(game.frame).toBe(FRAMES);
    expect(game.scores).toEqual([10, 10, 10, 10, 10]);
    expect(game.phase).toBe('finished');
  });
  it('clamps aim, permits another roll after a miss and permits a new rack without penalty', () => {
    const game = new Bowling();
    game.aimAt(80);
    expect(game.aim).toBe(AIM_LIMIT);
    roll(game);
    expect(game.roll).toBe(2);
    expect(game.total).toBe(0);
    game.aimAt(-80);
    roll(game);
    expect(game.scores).toEqual([0]);
    game.next();
    expect(game.phase).toBe('aim');
    expect(game.standing).toBe(10);
  });
  it('uses fixed time steps and locks the launch while the ball rolls', () => {
    const single = new Bowling(),
      stepped = new Bowling();
    for (const game of [single, stepped]) {
      game.aimAt(-2.5);
      game.gentle = true;
      game.launch();
    }
    single.advance(3);
    stepped.advance(0.3);
    expect(stepped.standing).toBe(10);
    const z = stepped.ball.z;
    stepped.aimAt(4);
    stepped.launch();
    expect(stepped.ball.z).toBe(z);
    expect(stepped.aim).toBe(-2.5);
    for (let i = 0; i < 120; i++) stepped.advance(1 / 45);
    expect(stepped.total).toBe(single.total);
    expect(stepped.pins).toEqual(single.pins);
    expect(stepped.phase).toBe('aim');
  });
  it('gives symmetric aiming on the left and right of the lane', () => {
    expect(aimForTouch(0.5, 0.42)).toBe(0);
    expect(aimForTouch(0.59, 0.4)).toBeCloseTo(-aimForTouch(0.41, 0.4));
  });
  it('supports a complete muted, reduced-motion game with no animation ticks, including replay', () => {
    const ctx = {
      root: {} as HTMLElement,
      muted: true,
      reducedMotion: true,
      tone: vi.fn(),
      refresh: vi.fn(),
    };
    const activity = create();
    activity.point!(0.5, 0.42, 'start', ctx);
    activity.point!(0, 0, 'cancel', ctx);
    expect(activity.render(ctx)).toContain('Roll 1 of 2');
    for (let i = 0; i < FRAMES; i++) {
      activity.act('right', ctx);
      activity.act('roll', ctx);
      expect(activity.render(ctx)).toContain('Strike!');
      if (i < FRAMES - 1) activity.act('next', ctx);
    }
    expect(activity.render(ctx)).toContain('50 pins');
    expect(activity.render(ctx)).toContain('Play again');
    activity.act('again', ctx);
    expect(activity.render(ctx)).toContain('Frame 1 of 5');
    expect(activity.render(ctx)).toContain('>0 pins<');
    expect(ctx.tone).not.toHaveBeenCalled();
  });
});
