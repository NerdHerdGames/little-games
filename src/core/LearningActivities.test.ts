import { describe, expect, it, vi } from 'vitest';
import { pointAt, strokeLength } from '../games/alphabet-tracing/rules';
import { create as numberTrail } from '../games/number-trail';
import { digits } from '../games/number-trail/digits';
import { create as garden } from '../games/counting-garden';
import { create as shop } from '../games/little-shopkeeper';
import { create as clock, clockMark, clockTime } from '../games/clock-workshop';
import type { Activity, PointPhase } from './Activity';

function play(game: Activity) {
  const ctx = {
    root: { querySelector: () => null } as unknown as HTMLElement,
    muted: false,
    reducedMotion: true,
    tone: vi.fn(),
    refresh: vi.fn(),
  };
  return {
    tap: (...ids: string[]) => ids.forEach((id) => game.act(id, ctx)),
    touch: (x: number, y: number, phase: PointPhase = 'start') =>
      game.point!(x / 720, y / 360, phase, ctx),
    view: () => game.render(ctx),
  };
}

describe('Number Trail', () => {
  it('can follow every path, including loops and multi-stroke numbers', () => {
    const game = play(numberTrail());
    for (const digit of digits) {
      game.tap('pick' + digit.letter);
      for (const stroke of digit.strokes) {
        const length = strokeLength(stroke);
        for (let i = 0; i <= 100; i++) {
          const { x, y } = pointAt(stroke, (length * i) / 100);
          game.touch(x, y, i ? 'move' : 'start');
        }
        game.touch(0, 0, 'end');
      }
      expect(game.view()).toContain('You traced ' + digit.name + '!');
    }
  });
  it('retains a cancelled stroke and accepts ordinary release at 90%', () => {
    const game = play(numberTrail());
    const stroke = digits[1]!.strokes[0]!;
    const at = (i: number, phase: PointPhase) => {
      const { x, y } = pointAt(stroke, (strokeLength(stroke) * i) / 100);
      game.touch(x, y, phase);
    };
    for (let i = 0; i <= 90; i += 5) at(i, i ? 'move' : 'start');
    at(90, 'cancel');
    expect(game.view()).not.toContain('You traced');
    at(90, 'start');
    at(90, 'end');
    expect(game.view()).toContain('You traced one!');
  });
  it('counts each star only once and lets the child retry', () => {
    const game = play(numberTrail());
    const random = vi.spyOn(Math, 'random').mockReturnValue(0.25);
    try {
      game.tap('switch');
    } finally {
      random.mockRestore();
    }
    game.tap('pick1');
    game.touch(295, 179);
    game.touch(295, 179);
    expect(game.view()).toContain('Keep counting');
    game.touch(425, 179);
    expect(game.view()).toContain('Now choose');
    game.tap('pick2');
    expect(game.view()).toContain('Yes, two!');
  });
});

describe('Counting Garden', () => {
  it('only harvests after planting, watering and counting the right number', () => {
    const game = play(garden());
    for (const n of [3, 1, 5, 2, 6, 4]) {
      expect(game.view()).toContain('Plant ' + n + ' seed');
      for (let i = 0; i < 2 * n; i++) game.tap('help');
      game.tap('count' + (n === 1 ? 2 : 1));
      expect(game.view()).toContain('Count the flowers again');
      game.tap('count' + n);
      for (let i = 0; i < n; i++) game.tap('help');
      expect(game.view()).toContain('You picked ' + n);
      game.tap('next');
    }
    expect(game.view()).toContain('Plant 3 seeds');
  });
});

describe('Little Shopkeeper', () => {
  it('allows corrections and exact payment on every order', () => {
    const game = play(shop());
    game.tap('item1');
    expect(game.view()).toContain('Look for the apples');
    const orders = [
      [3, 6],
      [4, 12],
      [5, 25],
      [2, 8],
      [6, 18],
      [4, 20],
    ] as const;
    orders.forEach(([quantity, total], i) => {
      for (let j = 0; j < quantity; j++) game.tap('item' + i);
      game.tap('coin1', 'clear');
      expect(game.view()).toContain('Paid 0');
      if (i === 0) {
        game.tap('coin10');
        expect(game.view()).toContain('extra');
        game.tap('undo');
      }
      let due: number = total;
      for (const value of [10, 5, 1])
        while (due >= value) {
          game.tap('coin' + value);
          due -= value;
        }
      expect(game.view()).toContain('Just right!');
      game.tap('next');
    });
    expect(game.view()).toContain('3 apples');
  });
});

describe('Clock Workshop', () => {
  const mark = (n: number) =>
    [187 + 116 * Math.sin((n * Math.PI) / 6), 180 - 116 * Math.cos((n * Math.PI) / 6)] as const;
  it('reads all twelve positions and ignores taps beyond the dial', () => {
    expect(clockMark(0.9, 0.5)).toBe(-1);
    expect(clockMark(187 / 720, 0.5)).toBe(-1);
    for (let i = 0; i < 12; i++) {
      const [x, y] = mark(i);
      expect(clockMark(x / 720, y / 360)).toBe(i);
    }
    expect(clockTime(-5)).toBe('11:55');
    expect(clockTime(720)).toBe('12:00');
  });
  it('carries the hour in both directions when dragged through twelve', () => {
    const game = play(clock());
    game.tap('minute');
    game.touch(...mark(11));
    game.touch(...mark(0), 'move');
    expect(game.view()).toContain('Clock showing 7:00');
    game.touch(...mark(11), 'move');
    expect(game.view()).toContain('Clock showing 6:55');
    game.touch(...mark(11), 'cancel');
    game.touch(...mark(0));
    expect(game.view()).toContain('Clock showing 6:00');
  });
  it('can match each time using just the hands', () => {
    const game = play(clock());
    for (const minutes of [420, 450, 600, 0, 135, 255, 390, 510]) {
      game.tap('hour');
      game.touch(...mark(Math.floor(minutes / 60)));
      game.touch(0, 0, 'end');
      game.tap('minute');
      game.touch(...mark((minutes % 60) / 5));
      game.touch(0, 0, 'end');
      expect(game.view()).toContain('You matched the clock');
      game.tap('next');
    }
  });
});
