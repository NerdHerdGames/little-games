import { row, stage, caption, note, panel, shuffle } from '../../ui/adventureArt';
import { type Activity, button } from '../../core/Activity';

import { atlas, continents } from '../../ui/adventureAtlas';
export function create(): Activity {
  const pieces = shuffle(continents.map((_, i) => i));
  let hint = false,
    message = '';
  const placed = new Set<number>();
  return {
    render() {
      const target = pieces[placed.size];
      const piece = target === undefined ? undefined : continents[target];
      const slots = continents
        .map(([name, , x, y], i) =>
          placed.has(i)
            ? caption(x, y, name, 18)
            : `<circle cx="${x}" cy="${y - 8}" r="23" fill="white" stroke="#214363" stroke-width="3"/>${caption(x, y, String(i + 1))}${hint ? caption(x, y + 33, name, 16) : ''}`,
        )
        .join('');
      return panel(
        stage(atlas((i) => placed.has(i)) + slots, 'Continent outlines', true),
        note(piece ? `Find ${piece[0]}` : 'All seven continents fit!') +
          (piece
            ? `<svg viewBox="${piece[2] - 180} ${piece[3] - 135} 360 270" height="110"><path d="${piece[1]}" fill="${piece[6]}" stroke="#132b47" stroke-width="6"/></svg>`
            : '') +
          row(
            ...continents.map((_, i) => (placed.has(i) ? '' : button(String(i), String(i + 1)))),
          ) +
          note(message || 'Tap the map or a number.') +
          button('hint', hint ? 'Hide names' : 'Show names', hint),
      );
    },
    point(x, y, phase, ctx) {
      if (phase !== 'start') return;
      const distances = continents.map(([, , cx, cy]) =>
        Math.hypot(x * 800 - cx, y * 440 - cy + 8),
      );
      this.act(String(distances.indexOf(Math.min(...distances))), ctx);
      ctx.refresh();
    },
    act(id, ctx) {
      if (id === 'hint') {
        hint = !hint;
        return;
      }
      if (Number(id) === pieces[placed.size]) {
        placed.add(+id);
        message = continents[+id]![0] + ' fits!';
        ctx.tone(523);
      } else message = 'Look for the matching outline.';
    },
  };
}
