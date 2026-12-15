import { button, type Activity } from '../../core/Activity';
import { cells, cell, distance, near, tiles, wave, x, y, type Point } from '../../core/engineering';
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
const tileAt = (p: Point) =>
  Math.min(3, Math.floor(p.y / 100)) * 6 + Math.min(5, Math.floor(p.x / 100));

function fits(map: string[], type: string, to: number, from?: number) {
  return type !== 'Large' || !near(to).some((i) => i !== from && map[i] === 'Large');
}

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
  let press: { start: Point; from: number; moving: boolean } | undefined;
  let preview: { piece: string; target: string; valid: boolean } | undefined;

  function tap(i: number) {
    if (i === 6) on = !on;
    else if (fits(map, tool, i)) map[i] = tool === 'Erase' ? '' : tool;
  }

  return {
    act(action) {
      press = preview = undefined;
      if (action === 'Power') on = !on;
      if (action === 'Clear') map = tiles({ 6: 'Motor' });
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i >= 0) tap(i);
    },
    point(u, v, phase, ctx) {
      const p = { x: u * 600, y: v * 400 };
      const to = tileAt(p);
      if (phase === 'start') {
        press = { start: p, from: to, moving: false };
        return;
      }
      if (!press) return;
      const { start, from } = press;
      const type = map[from]!;
      // Allow a little finger wobble without turning a tap into a drag.
      if (distance(start, p) >= 12) press.moving = true;
      const dragging = press.moving && !!type && type !== 'Motor';
      const valid = from === to || (!map[to] && fits(map, type, to, from));
      if (phase === 'move') {
        if (!dragging) return;
        const piece = `translate(${x(from) + p.x - start.x} ${y(from) + p.y - start.y})`;
        const target = `translate(${x(to)} ${y(to)})`;
        // Move just the preview between frames so spinning gears keep their rhythm.
        const lift = ctx.root.querySelector?.('.gear-lift');
        const slot = ctx.root.querySelector?.('.gear-slot');
        if (lift && slot) {
          lift.setAttribute('transform', piece);
          slot.setAttribute('transform', target);
          slot.setAttribute('data-valid', String(valid));
        } else ctx.refresh();
        preview = { piece, target, valid };
        return;
      }
      if (phase === 'end') {
        if (!press.moving && from === to) tap(from);
        else if (dragging && valid && from !== to) {
          map[from] = '';
          map[to] = type;
        }
      }
      press = preview = undefined;
      ctx.refresh();
    },
    render(ctx) {
      const active = driven(map);
      let scene = board(() => disc(0, 0, 6, '#88a0b4', 'none'), '#c6dbea');
      for (const i of cells) {
        const type = map[i]!;
        if (!type || (preview && press?.from === i)) continue;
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
      if (preview && press) {
        const type = map[press.from]!;
        scene += `<g class="gear-lift" transform="${preview.piece}" opacity=".85">
          ${group(0, 0, part(type), type === 'Large' ? 15 : 0)}
        </g>
        <g class="gear-slot" transform="${preview.target}" data-valid="${preview.valid}" stroke-width="5">
          ${rect(-46, -46, 92, 92, 'none', 12, 'currentColor')}
          <path d="M-17 -17L17 17M17 -17L-17 17" stroke="currentColor" stroke-width="9"/>
        </g>`;
      }
      const fans = map.filter((type, i) => type === 'Fan' && active.has(i)).length;
      const note = !on
        ? 'Start the red motor to test the gears.'
        : fans
          ? `${fans} fan${fans === 1 ? '' : 's'} spinning! Small gears turn faster.`
          : 'Drag to move. Alternate small and large gears. Fans fit beside large gears.';
      return panel(
        note,
        scene,
        pictureTools(tools, tool, (t) => group(0, 0, part(t), 0, 0.7)) +
          row(button('Power', on ? 'Pause' : 'Start') + button('Clear', 'Clear')),
        'Interlocking gears and fans',
        map,
        true,
      );
    },
  };
}
