import { describe, it, expect } from 'vitest';
import { GAME_HEIGHT } from '../config/settings';
import { spaceBoardOffset, spaceHeader } from './SpaceHeader';

describe('Space Lab navigation', () => {
  it('keeps game tools before Sound, motion and Games', () => {
    const html = spaceHeader(
      'Solar System Puzzle',
      '<button data-action="hint">Show Hints</button>',
    );
    expect(Array.from(html.matchAll(/data-action="([^"]+)"/g), (match) => match[1])).toEqual([
      'hint',
      'mute',
      'motion',
      'library',
    ]);
  });
  it('preserves the original board dimensions when the toolbar already fits', () => {
    expect(spaceBoardOffset(720, 93)).toBe(0);
    expect(spaceBoardOffset(800, 93)).toBe(0);
  });
  it.each([
    [600, 77],
    [390, 99],
    [375, 124],
    [720, 146],
  ])('keeps the board below the toolbar at %i px high', (height, toolbar) => {
    const offset = spaceBoardOffset(height, toolbar);
    const boardTop = offset + ((height - offset) * 93) / GAME_HEIGHT;
    expect(boardTop).toBeGreaterThanOrEqual(toolbar);
    expect(boardTop).toBeLessThan(toolbar + 1);
  });
});
