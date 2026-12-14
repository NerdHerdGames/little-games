import { GAME_HEIGHT } from '../config/settings';
import type { PreferencesValue } from '../core/Preferences';
import './space.css';

export const spaceHeader = (title: string, extra = '', status = ''): string => `
  <header class="space-header">
    <div><span class="space-eyebrow">LITTLE GAMES / SPACE LAB</span><h1>${title}</h1></div>
    ${status}
    <nav aria-label="Game options">
      ${extra}
      <button type="button" data-action="mute">Sound on</button>
      <button type="button" data-action="motion">Gentle motion</button>
      <button type="button" data-action="library">Games</button>
    </nav>
  </header>`;

export function syncSpaceHeader(
  root: HTMLElement,
  { muted, reducedMotion }: PreferencesValue,
): void {
  for (const [id, label, pressed] of [
    ['mute', muted ? 'Sound off' : 'Sound on', muted],
    ['motion', reducedMotion ? 'Still view' : 'Gentle motion', reducedMotion],
  ] as const) {
    const control = root.querySelector(`.space-header [data-action="${id}"]`);
    if (control) {
      control.textContent = label;
      control.setAttribute('aria-pressed', String(pressed));
    }
  }
}

// Fit the board so offset + (height - offset) * 93 / GAME_HEIGHT clears the toolbar.
export function spaceBoardOffset(height: number, toolbar: number): number {
  const reserved = 93;
  return Math.max(
    0,
    Math.ceil((toolbar * GAME_HEIGHT - height * reserved) / (GAME_HEIGHT - reserved)),
  );
}
