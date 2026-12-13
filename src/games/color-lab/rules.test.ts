import { describe, expect, it } from 'vitest';
import {
  explain,
  family,
  Lab,
  mix,
  name,
  orders,
  primary,
  recipe,
  secondary,
  tertiary,
  wheelOrder,
  type Color,
} from './rules';

const recipes: [Color, Color, Color][] = [
  [0, 4, 2],
  [4, 8, 6],
  [8, 0, 10],
  [0, 2, 1],
  [4, 2, 3],
  [4, 6, 5],
  [8, 6, 7],
  [8, 10, 9],
  [0, 10, 11],
];
function add(lab: Lab, a: Color, b: Color) {
  lab.choose(a);
  lab.choose(b);
  lab.combine();
}

describe('Classroom color wheel', () => {
  it('teaches the three families and twelve distinct names', () => {
    expect(new Set(wheelOrder.map(name)).size).toBe(12);
    for (const id of primary) {
      expect(recipe(id)).toBeUndefined();
      expect(family(id)).toBe('Primary');
    }
    for (const id of secondary) expect(family(id)).toBe('Secondary');
    for (const id of tertiary) expect(family(id)).toBe('Tertiary');
  });
  it.each(recipes)('mixes %i and %i to make %i in either order', (a, b, result) => {
    expect(mix(a, b)).toBe(result);
    expect(mix(b, a)).toBe(result);
    expect(recipe(result)?.sort()).toEqual([a, b].sort());
  });
  it('keeps identical paints unchanged and makes all combinations symmetric', () => {
    for (const a of wheelOrder) {
      expect(mix(a, a)).toBe(a);
      for (const b of wheelOrder) expect(mix(a, b)).toBe(mix(b, a));
    }
    expect(mix(0, 6)).toBe('Brown');
  });
});
describe('Color Lab activities', () => {
  it('lets children discover and reuse all twelve paints without duplicates', () => {
    const lab = new Lab();
    expect(lab.palette).toEqual(primary);
    lab.choose(6);
    lab.combine();
    expect(lab.chosen).toEqual([]);
    for (const [a, b, result] of recipes) {
      add(lab, a, b);
      expect(lab.result).toBe(result);
      lab.next();
      expect(lab.palette).toContain(result);
    }
    add(lab, 0, 6);
    expect(lab.message).toContain('Brown');
    lab.next();
    add(lab, 3, 3);
    expect(lab.palette).toEqual(wheelOrder);
    lab.start('sort');
    lab.start('free');
    expect(lab.palette).toEqual(wheelOrder);
  });
  it('always offers three distinct choices including the right prediction', () => {
    const lab = new Lab();
    for (const level of [0, 2]) {
      lab.start('guess', level);
      for (let i = 0; i < 12; i++) {
        const choices = lab.palette;
        expect(new Set(choices).size).toBe(3);
        expect(choices).toContain(lab.target);
        expect(lab.chosen).toEqual(recipe(lab.target));
        lab.choose(choices[0]!);
        expect(lab.result).toBe(lab.target);
        expect(lab.message).toContain(explain(lab.target));
        lab.next();
      }
    }
  });
  it('keeps the supplied paint after a retry and accepts a corrected mix', () => {
    const lab = new Lab();
    lab.start('make');
    expect(lab.chosen).toEqual([0]);
    lab.choose(8);
    lab.combine();
    expect(lab.done).toBe(false);
    expect(lab.result).toBe(10);
    lab.next();
    expect(lab.round).toBe(0);
    lab.reset();
    expect(lab.chosen).toEqual([0]);
    lab.choose(4);
    lab.combine();
    expect(lab.done).toBe(true);
  });
  it('supports both difficulty levels with two empty slots', () => {
    const lab = new Lab();
    for (const level of [1, 2]) {
      lab.start('make', level);
      for (const id of level === 1 ? secondary : tertiary) {
        expect(lab.chosen).toEqual([]);
        expect(lab.target).toBe(id);
        const [a, b] = recipe(id)!;
        add(lab, b, a);
        expect(lab.done).toBe(true);
        lab.next();
      }
    }
  });
  it('builds in stages then allows inspecting any color and restarting', () => {
    const lab = new Lab();
    lab.start('wheel');
    lab.choose(4);
    expect(lab.done).toBe(false);
    for (const id of wheelOrder) {
      expect(lab.target).toBe(id);
      if (lab.single) lab.choose(id);
      else add(lab, ...recipe(id)!);
      expect(lab.done).toBe(true);
      if (!lab.completeWheel) lab.next();
    }
    expect(lab.completeWheel).toBe(true);
    for (const id of wheelOrder) {
      lab.choose(id);
      expect(lab.message).toBe(explain(id));
    }
    lab.next();
    expect(lab.round).toBe(0);
  });
  it('waits for each order to be painted before moving on', () => {
    const lab = new Lab();
    lab.start('shop');
    lab.paint();
    expect(lab.painted).toBe(false);
    for (const order of orders) {
      add(lab, ...recipe(order.color)!);
      lab.next();
      expect(lab.order).toBe(order);
      lab.paint();
      expect(lab.painted).toBe(true);
      lab.next();
    }
    expect(lab.order).toBe(orders[0]);
  });
  it('gives hints and explains every family in sorting', () => {
    const lab = new Lab();
    lab.start('sort');
    const sorted = new Set<Color>();
    lab.sort('Primary');
    expect(lab.done).toBe(false);
    for (let i = 0; i < 12; i++) {
      sorted.add(lab.target);
      lab.sort(family(lab.target));
      expect(lab.done).toBe(true);
      expect(lab.message).toContain(family(lab.target).toLowerCase());
      lab.next();
    }
    expect(sorted.size).toBe(12);
  });
});
