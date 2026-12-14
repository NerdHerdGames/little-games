import { describe, it, expect } from 'vitest';
import { GAME_HEIGHT } from '../config/settings';
import { boardOffset } from './CanvasHeader';

describe.each([93, 105])('canvas header with %i px reserved', (reserved) => {
  it('preserves the original board dimensions when the toolbar already fits', () => {
    expect(boardOffset(720, reserved, reserved)).toBe(0);
    expect(boardOffset(800, reserved, reserved)).toBe(0);
  });
  it.each([
    [600, 96],
    [390, 99],
    [375, 124],
    [720, 146],
  ])('keeps the board below the toolbar at %i px high', (height, toolbar) => {
    const offset = boardOffset(height, toolbar, reserved);
    const boardTop = offset + ((height - offset) * reserved) / GAME_HEIGHT;
    expect(boardTop).toBeGreaterThanOrEqual(toolbar);
    expect(boardTop).toBeLessThan(toolbar + 1);
  });
});
