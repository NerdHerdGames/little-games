import type { TraceAction } from '../../input/ActionState';
import type { Letter, Point } from './letters';

export function pickerLayout(width: number, height: number) {
  // Each tile needs 64px and an 8px gap except at the outside edges.
  const capacity = Math.max(1, Math.floor((width + 8) / 72));
  const rows = Math.floor((height + 8) / 72);
  const paged = capacity * rows < 26;
  const preferred = !paged && width >= height ? 9 : 7;
  const availableRows = paged ? rows - 1 : rows;
  const minimum = Math.ceil((paged ? 13 : 26) / Math.max(1, availableRows));
  return { columns: Math.min(capacity, Math.max(minimum, preferred)), paged };
}

// Hit radii in drawing coordinates, independent of the visible dot and ink.
const TRACE_RADIUS = 48;
const END_RADIUS = 28;
const RELEASE_THRESHOLD = 0.9;
const DISTANCE_EPSILON = 1e-9; // Allow for roundoff when projecting exactly at 90%.

export interface TraceState {
  stroke: number;
  distance: number;
  drawing: boolean;
  complete: boolean;
}
export type TracePhase = TraceAction['phase'];
export const startTrace = (): TraceState => ({
  stroke: 0,
  distance: 0,
  drawing: false,
  complete: false,
});
export const distance = (a: Point, b: Point): number => Math.hypot(a.x - b.x, a.y - b.y);
export const strokeLength = (points: readonly Point[]): number =>
  points.reduce((sum, point, i) => sum + (i ? distance(points[i - 1]!, point) : 0), 0);

export const pointAt = (points: readonly Point[], position: number): Point => {
  let remaining = Math.max(0, position);
  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    const length = distance(a, b);
    if (remaining <= length && length > 0)
      return {
        x: a.x + ((b.x - a.x) * remaining) / length,
        y: a.y + ((b.y - a.y) * remaining) / length,
      };
    remaining -= length;
  }
  return points.at(-1)!;
};

const finishStroke = (letter: Letter, state: TraceState): TraceState => {
  const next = state.stroke + 1;
  return { stroke: next, distance: 0, drawing: false, complete: next === letter.strokes.length };
};

/** Advance only along the nearby path ahead. Wrong turns never erase progress. */
export const tracePoint = (
  letter: Letter,
  state: TraceState,
  point: Point & { pickupRadius?: number },
  phase: TracePhase,
): TraceState => {
  if (state.complete) return state;
  const stroke = letter.strokes[state.stroke]!;
  if (phase === 'end' || phase === 'cancel') {
    if (
      phase === 'end' &&
      state.drawing &&
      state.distance + DISTANCE_EPSILON >= strokeLength(stroke) * RELEASE_THRESHOLD
    )
      return finishStroke(letter, state);
    return { ...state, drawing: false };
  }
  if (!Number.isFinite(point.x) || !Number.isFinite(point.y)) return state;
  const current = pointAt(stroke, state.distance);
  if (phase === 'start')
    return {
      ...state,
      drawing: distance(current, point) <= Math.max(TRACE_RADIUS, point.pickupRadius ?? 0),
    };
  if (!state.drawing) return state;

  const length = strokeLength(stroke);
  // A bounded search prevents jumping directly to an endpoint or across a loop.
  let best = state.distance;
  let closest = distance(current, point);
  const limit = Math.min(length, state.distance + 48);
  // Project onto each segment so rounding to checkpoints cannot shift the 90% cutoff.
  let offset = 0;
  for (let i = 1; i < stroke.length && offset < limit; i++) {
    const a = stroke[i - 1]!;
    const b = stroke[i]!;
    const segment = distance(a, b);
    const start = offset;
    offset += segment;
    if (offset <= state.distance || segment === 0) continue;
    const dx = (b.x - a.x) / segment;
    const dy = (b.y - a.y) / segment;
    const projected = (point.x - a.x) * dx + (point.y - a.y) * dy;
    const along = Math.max(0, state.distance - start, Math.min(projected, segment, limit - start));
    const separation = Math.hypot(point.x - a.x - along * dx, point.y - a.y - along * dy);
    if (separation < closest) {
      closest = separation;
      best = start + along;
    }
  }
  if (closest > TRACE_RADIUS) return { ...state, drawing: false };
  if (best >= length - 7 && distance(stroke.at(-1)!, point) <= END_RADIUS)
    return finishStroke(letter, state);
  return { ...state, distance: best };
};

export const nextLetterIndex = (index: number): number => (index + 1) % 26;
