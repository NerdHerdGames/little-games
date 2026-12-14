import { button, type Activity } from '../../core/Activity';
import { cells, cell, near, tiles, wave, x, y } from '../../core/engineering';
import {
  blue,
  board,
  disc,
  gear,
  group,
  ink,
  panel,
  pictureTools,
  rect,
  row,
  spin,
  yellow,
  pink,
  caption,
  repeat,
  green,
} from '../../ui/engineering';
const tools = ['Small', 'Large', 'Fan', 'Erase'];
const radius = (type: string) => (type === 'Large' ? 60 : 40);
export function driven(map: string[]) {
  return wave([6], (i) =>
    near(i).filter((j) => map[j] && radius(map[i]!) + radius(map[j]) === 100),
  );
}
function part(type: string) {
  if (type === 'Erase') return caption(0, 15, '×', 58);
  const r = radius(type);
  return (
    gear(r, type === 'Large' ? yellow : type === 'Motor' ? pink : blue, r / 5) +
    (type === 'Fan'
      ? repeat(4, (i) => group(0, 0, rect(-9, -40, 18, 37, green, 9), i * 90)) + disc(0, 0, 10, ink)
      : '')
  );
}
export function create(): Activity {
  let map = tiles({ 6: 'Motor', 7: 'Large', 8: 'Small', 10: 'Fan' }),
    tool = 'Large',
    on = true;
  return {
    act(action) {
      if (action === 'Power') on = !on;
      if (action === 'Clear') map = tiles({ 6: 'Motor' });
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i === 6) {
        on = !on;
        return;
      }
      if (i < 0) return;
      if (tool === 'Large' && near(i).some((j) => map[j] === 'Large')) return;
      map[i] = tool === 'Erase' ? '' : tool;
    },
    render(ctx) {
      const active = driven(map);
      let scene = board(() => disc(0, 0, 6, '#88a0b4', 'none'), '#c6dbea');
      for (const i of cells) {
        const type = map[i]!;
        if (!type) continue;
        const turns = active.get(i) ?? 0;
        const period = ((turns % 2 ? -1 : 1) * radius(type)) / 12;
        scene += group(
          x(i),
          y(i),
          spin(part(type), period, !on || !active.has(i) || ctx.reducedMotion),
          type === 'Large' ? 15 : 0,
        );
        if (i === 6 || (on && active.has(i)))
          scene += group(
            x(i),
            y(i),
            disc(0, 0, 15, green) + caption(0, 7, i === 6 ? 'M' : turns % 2 ? '↺' : '↻', 20),
          );
      }
      const fans = map.filter((type, i) => type === 'Fan' && active.has(i)).length;
      const note = !on
        ? 'Start the red motor to test the gears.'
        : fans
          ? `${fans} fan${fans === 1 ? '' : 's'} spinning! Small gears turn faster.`
          : 'Alternate small and large gears. Put a fan beside a large gear.';
      return panel(
        note,
        scene,
        pictureTools(tools, tool, (t) => group(0, 0, part(t), 0, 0.7)) +
          row(button('Power', on ? 'Pause' : 'Start') + button('Clear', 'Clear')),
        'Interlocking gears and fans',
        map,
      );
    },
  };
}
