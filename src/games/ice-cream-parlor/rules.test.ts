import { describe, expect, it, vi } from 'vitest';
import { create } from './index';
import { addScoop, decorate, empty, orders, ready, toppings, undo } from './rules';

describe('Ice Cream Parlor', () => {
  it.each(orders)(
    'can serve $name with its requested layers and decorations in either order',
    (order) => {
      const base = { ...empty(), dish: order.dish };
      const scooped = order.scoops.reduce((s, f) => addScoop(s, f, order), base);
      expect(ready(scooped, order)).toBe(false);
      for (const extras of [order.extras, [...order.extras].reverse()]) {
        const finished = extras.reduce((s, t) => decorate(s, t, order), scooped);
        expect(ready(finished, order)).toBe(true);
        expect(ready(undo(finished), order)).toBe(false);
      }
    },
  );
  it('keeps the current treat intact when a flavor, dish or topping does not fit', () => {
    const order = orders[0]!,
      base = empty();
    expect(addScoop(base, 'Vanilla', order)).toBe(base);
    const cup = { ...base, dish: 'Cup' as const };
    expect(addScoop(cup, 'Strawberry', order)).toBe(cup);
    const first = addScoop(base, 'Strawberry', order);
    expect(decorate(first, 'Cherry', order)).toBe(first);
    const both = addScoop(first, 'Vanilla', order);
    expect(decorate(both, 'Hearts', order)).toBe(both);
    expect(undo(both)).toEqual(first);
  });
  it('allows any three flavors and every topping in free play without duplicate extras', () => {
    const cone = addScoop(addScoop(addScoop(empty(), 'Mint'), 'Cocoa'), 'Cocoa');
    expect(addScoop(cone, 'Berry')).toBe(cone);
    expect(ready(cone)).toBe(true);
    const finished = toppings.reduce((dish, extra) => decorate(dish, extra), cone);
    expect(finished.extras).toEqual(toppings);
    expect(decorate(finished, 'Cherry')).toBe(finished);
  });
  it('can switch modes mid-order and advance to the next treat without sound or motion', () => {
    const game = create();
    const ctx = {
      muted: true,
      reducedMotion: true,
      root: {} as HTMLElement,
      tone: vi.fn(),
      refresh: vi.fn(),
    };
    for (const id of [
      'scoop-strawberry',
      'free',
      'scoop-berry',
      'serve',
      'orders',
      'scoop-vanilla',
      'top-sprinkles',
      'top-cherry',
      'serve',
    ])
      game.act(id, ctx);
    expect(game.render(ctx)).toContain('Served!');
    game.act('next', ctx);
    expect(game.render(ctx)).toContain(orders[1]!.name);
    game.act('free', ctx);
    expect(game.render(ctx)).toContain('Make another');
    expect(game.render(ctx)).not.toContain('k-arrive');
    expect(ctx.tone).not.toHaveBeenCalled();
  });
});
