import { expect, it } from 'vitest';
import { containsPoint, mapRules } from '../../core/mapPuzzle';
import { continents, continentsMap } from './index';

const rules = mapRules(continents);

it('matches each continent only to its own center and completes a shuffled world', () => {
  let puzzle = rules.start(() => 0.3);
  expect(new Set(puzzle.order).size).toBe(7);
  for (const id of puzzle.order) {
    const piece = rules.find(id)!;
    expect(containsPoint(piece, piece.center), id).toBe(true);
    for (const other of continents) {
      expect(rules.atPoint(other.center, id, continentsMap.maxTolerance), id).toBe(other.id);
    }
    puzzle = rules.place(puzzle, id, id).puzzle;
  }
  expect(puzzle.complete).toBe(true);
  expect(rules.page(puzzle.placed, 0).states).toEqual([]);
});

it('accepts island drops and leaves open ocean empty', () => {
  expect(rules.atPoint({ x: 380, y: 55 }, 'north-america')).toBe('north-america');
  expect(rules.atPoint({ x: 657, y: 364 }, 'africa')).toBe('africa');
  expect(rules.atPoint({ x: 115, y: 365 }, 'australia', 35)).toBeUndefined();
});
