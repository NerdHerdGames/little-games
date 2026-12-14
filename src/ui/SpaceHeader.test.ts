import { describe, it, expect } from 'vitest';
import { spaceHeader } from './SpaceHeader';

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
});
