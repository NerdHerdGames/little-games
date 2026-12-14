import { describe, expect, it, vi } from 'vitest';
import { create } from './index';
import {
  add,
  advance,
  canBake,
  capacity,
  createPizza,
  recipes,
  sample,
  stage,
  toppings,
  type Recipe,
} from './rules';

function base(recipe?: Recipe) {
  let p = createPizza(recipe?.slices);
  for (const action of ['roll', 'roll', 'roll', 'sauce', 'sauce', 'sauce', 'cheese'])
    p = advance(p, action, recipe);
  return p;
}
describe('Pizza Maker', () => {
  it.each(recipes)('makes $name from dough to serving and matches the ticket', (recipe) => {
    let p = base(recipe);
    expect(stage(p)).toBe('toppings');
    for (const type of toppings)
      for (let i = 0; i < (recipe.amounts[type] ?? 0); i++) {
        expect(canBake(p, recipe)).toBe(false);
        p = add(p, type, recipe);
      }
    expect(canBake(p, recipe)).toBe(true);
    p = advance(p, 'bake', recipe);
    expect(p).toEqual(sample(recipe));
    for (let i = 0; i < recipe.slices / 2; i++) {
      expect(stage(p)).toBe('cut');
      p = advance(p, 'cut', recipe);
    }
    expect(stage(p)).toBe('serve');
    expect(advance(p, 'serve', recipe).served).toBe(true);
  });
  it('allows unlimited tries and undoable toppings without skipping the recipe', () => {
    const recipe = recipes[0]!,
      empty = createPizza(),
      p = base(recipe);
    expect(advance(empty, 'cheese', recipe)).toBe(empty);
    expect(advance(p, 'bake', recipe)).toBe(p);
    expect(add(p, 'Mushroom', recipe)).toBe(p);
    expect(add(p, 'Pepperoni', recipe, { x: 160, y: 30 })).toBe(p);
    const first = add(p, 'Pepperoni', recipe, { x: 25, y: 75 });
    expect(add(first, 'Pepperoni', recipe, { x: 30, y: 73 })).toBe(first);
    const all = [1, 2, 3].reduce((pizza) => add(pizza, 'Pepperoni', recipe), first);
    expect(add(all, 'Pepperoni', recipe)).toBe(all);
    expect(canBake(all, recipe)).toBe(true);
  });
  it('lets children bake a plain cheese pizza or fill all spaces in free play', () => {
    let p = base();
    expect(canBake(p)).toBe(true);
    p = advance(p, 'slices');
    expect(p.slices).toBe(6);
    for (let i = 0; i < capacity; i++) p = add(p, 'Basil');
    expect(p.pieces).toHaveLength(capacity);
    expect(add(p, 'Pepper')).toBe(p);
  });
  it('bounds a swipe to one stage and ignores movement after cancellation', () => {
    const game = create();
    const ctx = {
      muted: true,
      reducedMotion: true,
      root: {} as HTMLElement,
      tone: vi.fn(),
      refresh: vi.fn(),
    };
    game.point!(0.3, 0.5, 'start', ctx);
    game.point!(0.49, 0.5, 'move', ctx);
    game.point!(0.68, 0.5, 'move', ctx);
    game.point!(0.2, 0.5, 'move', ctx);
    game.point!(0.6, 0.5, 'move', ctx);
    game.point!(0.6, 0.5, 'end', ctx);
    expect(game.render(ctx)).toContain('0 of 3 complete');
    game.point!(0.44, 0.5, 'start', ctx);
    game.point!(0.4, 0.5, 'cancel', ctx);
    game.point!(0.8, 0.5, 'move', ctx);
    expect(game.render(ctx)).toContain('0 of 3 complete');
    game.point!(0.5, 0.5, 'start', ctx);
    game.point!(0.5, 0.5, 'end', ctx);
    expect(game.render(ctx)).toContain('1 of 3 complete');
    game.act('undo', ctx);
    expect(game.render(ctx)).toContain('0 of 3 complete');
    expect(ctx.tone).not.toHaveBeenCalled();
  });
  it('keeps free and guided progress separate even through baking and serving', () => {
    const game = create();
    const ctx = {
      muted: false,
      reducedMotion: false,
      root: {} as HTMLElement,
      tone: vi.fn(),
      refresh: vi.fn(),
    };
    for (const id of [
      'roll',
      'free',
      'roll',
      'roll',
      'roll',
      'sauce',
      'sauce',
      'sauce',
      'cheese',
      'add',
      'bake',
      'cut',
      'cut',
      'serve',
    ])
      game.act(id, ctx);
    expect(game.render(ctx)).toContain('Make another');
    game.act('orders', ctx);
    expect(game.render(ctx)).toContain('1 of 3 complete');
    expect(ctx.tone).toHaveBeenCalled();
  });
});
