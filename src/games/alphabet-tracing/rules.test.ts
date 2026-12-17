import { describe, expect, it } from 'vitest';
import { LETTERS } from './letters';
import {
  nextLetterIndex,
  pickerLayout,
  pointAt,
  startTrace,
  strokeLength,
  tracePoint,
} from './rules';

describe('alphabet tracing', () => {
  it('fits letter tiles before reserving space for page controls', () => {
    expect(pickerLayout(900, 238)).toEqual({ columns: 9, paged: false });
    expect(pickerLayout(736, 900)).toEqual({ columns: 7, paged: false });
    expect(pickerLayout(620, 260)).toEqual({ columns: 7, paged: true });
  });
  it('allows a wider pickup on small screens without moving the stroke', () => {
    const letter = LETTERS[0]!;
    const first = letter.strokes[0]![0]!;
    const start = { x: first.x + 52, y: first.y, pickupRadius: 55 };
    const state = tracePoint(letter, startTrace(), start, 'start');
    expect(state).toEqual({ ...startTrace(), drawing: true });
    expect(tracePoint(letter, state, start, 'move').drawing).toBe(false);
  });
  it('offers each uppercase letter once with a name, sound, and drawable strokes', () => {
    expect(LETTERS.map(({ letter }) => letter).join('')).toBe('ABCDEFGHIJKLMNOPQRSTUVWXYZ');
    for (const letter of LETTERS) {
      expect(letter.name).toBeTruthy();
      expect(letter.sound).toBeTruthy();
      for (const stroke of letter.strokes) {
        expect(strokeLength(stroke)).toBeGreaterThan(60);
        expect(stroke.every((p) => p.x > 25 && p.x < 375 && p.y > 25 && p.y < 375)).toBe(true);
      }
    }
  });

  it.each(LETTERS.map((letter) => [letter.letter, letter] as const))(
    'completes %s by following every stroke in order',
    (_, letter) => {
      let state = startTrace();
      for (const [index, stroke] of letter.strokes.entries()) {
        expect(state.stroke).toBe(index);
        state = tracePoint(letter, state, stroke[0]!, 'start');
        expect(state.drawing).toBe(true);
        const length = strokeLength(stroke);
        for (let d = 4; d < length; d += 4)
          state = tracePoint(letter, state, pointAt(stroke, d), 'move');
        state = tracePoint(letter, state, stroke.at(-1)!, 'move');
        expect(state.stroke).toBe(index + 1);
        expect(state.drawing).toBe(false);
      }
      expect(state.complete).toBe(true);
    },
  );

  it('allows 48 units around the dot and trail, and 28 around the endpoint', () => {
    const letter = LETTERS[1]!; // B starts with a vertical stroke at x = 115.
    const start = { x: 115 + 48, y: 75 };
    expect(tracePoint(letter, startTrace(), { ...start, x: 115 + 49 }, 'start').drawing).toBe(
      false,
    );
    let state = tracePoint(letter, startTrace(), start, 'start');
    expect(state.drawing).toBe(true);
    state = tracePoint(letter, state, { x: start.x, y: 115 }, 'move');
    expect(state.distance).toBe(40);
    state = tracePoint(letter, state, { x: 115 + 49, y: 115 }, 'move');
    expect(state.drawing).toBe(false);
    state = tracePoint(letter, state, { x: start.x, y: 115 }, 'start');
    expect(state.drawing).toBe(true);
    for (let y = 155; y <= 315; y += 40)
      state = tracePoint(letter, state, { x: start.x, y }, 'move');
    expect(tracePoint(letter, state, { x: 115 + 29, y: 325 }, 'move').stroke).toBe(0);
    expect(tracePoint(letter, state, { x: 115 + 28, y: 325 }, 'move').stroke).toBe(1);
  });

  it('finishes each stroke at exactly 90% on release, including curves and loops', () => {
    for (const letter of LETTERS) {
      let state = startTrace();
      for (const [index, stroke] of letter.strokes.entries()) {
        state = tracePoint(letter, state, stroke[0]!, 'start');
        const cutoff = strokeLength(stroke) * 0.9;
        for (let d = 10; d < cutoff; d += 10)
          state = tracePoint(letter, state, pointAt(stroke, d), 'move');
        const point = pointAt(stroke, cutoff);
        state = tracePoint(letter, state, point, 'move');
        expect(state.stroke).toBe(index);
        state = tracePoint(letter, state, point, 'end');
        expect(state, letter.letter).toEqual({
          stroke: index + 1,
          distance: 0,
          drawing: false,
          complete: index + 1 === letter.strokes.length,
        });
      }
    }
  });

  it('preserves progress just below 90% or on interruption, then finishes on release', () => {
    const letter = LETTERS[1]!;
    const stroke = letter.strokes[0]!;
    const early = pointAt(stroke, 224.9); // 225 of 250 is 90%.
    let state = tracePoint(
      letter,
      { ...startTrace(), drawing: true, distance: 210 },
      early,
      'move',
    );
    state = tracePoint(letter, state, early, 'end');
    expect(state.stroke).toBe(0);
    expect(state.distance).toBeCloseTo(224.9);
    expect(state.drawing).toBe(false);
    state = tracePoint(letter, state, early, 'start');
    const late = pointAt(stroke, 235);
    state = tracePoint(letter, state, late, 'move');
    expect(tracePoint(letter, state, late, 'cancel')).toEqual({ ...state, drawing: false });
    expect(tracePoint(letter, state, late, 'end').stroke).toBe(1);
  });

  it('rejects reversed starts, endpoint jumps, and later strokes', () => {
    const letter = LETTERS[0]!;
    const first = letter.strokes[0]!;
    let state = tracePoint(letter, startTrace(), first.at(-1)!, 'start');
    expect(state.drawing).toBe(false);
    state = tracePoint(letter, state, first[0]!, 'start');
    state = tracePoint(letter, state, first.at(-1)!, 'move');
    expect(state.distance).toBe(0);
    expect(state.complete).toBe(false);
    expect(tracePoint(letter, state, letter.strokes[2]![0]!, 'start').drawing).toBe(false);
  });

  it('keeps progress after leaving the path or lifting, and resumes at the last point', () => {
    const letter = LETTERS[0]!;
    const stroke = letter.strokes[0]!;
    let state = tracePoint(letter, startTrace(), stroke[0]!, 'start');
    state = tracePoint(letter, state, pointAt(stroke, 30), 'move');
    const saved = state.distance;
    expect(saved).toBeGreaterThan(0);
    state = tracePoint(letter, state, { x: 390, y: 390 }, 'move');
    expect(state.drawing).toBe(false);
    expect(state.distance).toBe(saved);
    state = tracePoint(letter, state, pointAt(stroke, saved), 'start');
    expect(state.drawing).toBe(true);
    state = tracePoint(letter, state, { x: 0, y: 0 }, 'end');
    expect(state.distance).toBe(saved);
    expect(state.drawing).toBe(false);
  });

  it('returns from Z to A and starts a fresh trace', () => {
    expect(nextLetterIndex(0)).toBe(1);
    expect(nextLetterIndex(25)).toBe(0);
    expect(startTrace()).toEqual({ stroke: 0, distance: 0, drawing: false, complete: false });
  });
});
