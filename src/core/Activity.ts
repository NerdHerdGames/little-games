import type { CategoryId } from '../games/registry';
import type { TraceAction } from '../input/ActionState';

export interface GameSpec {
  id: string;
  title: string;
  description: string;
  categories: readonly CategoryId[];
  symbol: string;
  /** Fit a creative scene and its controls in one viewport, with the note under the title. */
  fitArtwork?: boolean;
  /** Optional local recording, with cues addressed in seconds. */
  audioUrl?: string;
  create: () => Activity;
}

export interface ActivityContext {
  readonly muted: boolean;
  readonly reducedMotion: boolean;
  root: HTMLElement;
  refresh: () => void;
  clip?: (offset: number, duration: number) => void;
  tone: (
    hz: number,
    seconds?: number,
    wave?: OscillatorType,
    delay?: number,
    volume?: number,
  ) => void;
}

export type PointPhase = TraceAction['phase'];
export interface Activity {
  render: (ctx: ActivityContext) => string;
  act: (action: string, ctx: ActivityContext) => void;
  /** Both axes range from 0 to 1 within the element marked data-surface. */
  point?: (x: number, y: number, phase: PointPhase, ctx: ActivityContext) => void;
  /** Delta time in seconds. Only request refresh when the visible model changes. */
  tick?: (seconds: number, ctx: ActivityContext) => void;
  destroy?: () => void;
}

/** Labels are trusted, locally authored markup. */
export function button(
  action: string,
  label: string,
  selected?: boolean,
  ariaLabel?: string,
): string {
  const pressed = selected === undefined ? '' : ` aria-pressed="${selected}"`;
  const name = ariaLabel ? ` aria-label="${ariaLabel.replaceAll('"', '&quot;')}"` : '';
  return `<button type="button" data-action="${action}"${pressed}${name}>${label}</button>`;
}
