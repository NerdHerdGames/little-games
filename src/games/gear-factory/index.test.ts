import { describe, expect, it, vi } from 'vitest';
import type { PointPhase } from '../../core/Activity';
import { x, y } from '../../core/engineering';
import { create } from './index';

function workshop() {
  const game = create();
  const ctx = {
    root: {} as HTMLElement,
    muted: true,
    reducedMotion: true,
    refresh: vi.fn(),
    tone: vi.fn(),
  };
  const render = () => game.render(ctx);
  const act = (id: string) => game.act(id, ctx);
  const point = (i: number, phase: PointPhase, dx = 0) =>
    game.point!((x(i) + dx) / 600, y(i) / 400, phase, ctx);
  const drag = (from: number, to: number) => {
    point(from, 'start');
    point(to, 'move');
    point(to, 'end');
  };
  const part = (i: number) =>
    render().match(new RegExp(`data-action="cell-${i}" aria-label="(\\w+)`))?.[1];
  return { render, act, point, drag, part };
}

describe('Gear Factory gestures', () => {
  it('moves existing parts regardless of the selected tool and updates fan power', () => {
    const { act, drag, part, render } = workshop();
    act('Erase');
    drag(8, 3);
    drag(10, 8);
    expect([part(3), part(8), part(10)]).toEqual(['Small', 'Fan', 'Empty']);
    expect(render()).toContain('1 fan spinning!');
    // A large gear can move beside its own vacated square.
    drag(7, 13);
    expect([part(7), part(13)]).toEqual(['Empty', 'Large']);
    expect(render()).not.toContain('fan spinning!');
  });

  it('leaves the board unchanged on collisions, motor drags and empty starts', () => {
    const { act, drag, render } = workshop();
    act('cell-19');
    const before = render();
    drag(7, 13);
    drag(10, 8);
    drag(8, 6);
    drag(6, 12);
    drag(0, 1);
    expect(render()).toBe(before);
  });

  it('previews a move without committing a canceled or returned drag', () => {
    const { point, render, act } = workshop();
    act('Erase');
    const before = render();
    point(8, 'start');
    point(10, 'move');
    expect(render()).toContain('data-valid="false"');
    point(9, 'move');
    expect(render()).toContain('data-valid="true"');
    point(9, 'cancel');
    point(9, 'end');
    expect(render()).toBe(before);
    point(8, 'start');
    point(9, 'move');
    point(8, 'end');
    expect(render()).toBe(before);
  });

  it('supports quick drops, taps with finger wobble, erasing and toggling power', () => {
    const { act, point, part, render } = workshop();
    point(10, 'start');
    point(23, 'end');
    expect(part(23)).toBe('Fan');
    act('Small');
    point(10, 'start');
    point(10, 'end', 7);
    expect(part(10)).toBe('Small');
    act('Erase');
    point(10, 'start');
    point(10, 'end');
    expect(part(10)).toBe('Empty');
    point(6, 'start');
    point(6, 'end');
    expect(render()).toContain('Start the red motor');
  });
});
