import { describe, expect, it } from 'vitest';
import { button, colorHeader } from './ColorHeader';

describe('Color Lab navigation', () => {
  it('keeps Library on the left and sound after any game tool', () => {
    const html = colorHeader('Fish Tank Quiz', true, '', button('tool', 'Watch Tank'));
    expect([...html.matchAll(/data-action="([^"]+)"/g)].map((match) => match[1])).toEqual([
      'back',
      'tool',
      'mute',
    ]);
    expect(html).toContain('aria-label="Back to Game Library"');
    expect(html).toContain('aria-pressed="true"');
  });
  it('uses the specified return destination inside Color Lab', () => {
    const html = colorHeader('Mix Paint', false, '', '', 'Color Lab');
    expect(html).toContain('aria-label="Back to Color Lab"');
    expect(html).toContain('aria-pressed="false"');
  });
});
