import { button, type Activity } from '../../core/Activity';
import { cell, near, tiles, route } from '../../core/engineering';
import {
  blue,
  disc,
  group,
  ink,
  line,
  panel,
  paper,
  rect,
  row,
  caption,
  repeat,
  board,
  spokes,
  yellow,
  pink,
  spin,
  pictureTools,
  green,
} from '../../ui/engineering';
const tools = ['Wire', 'Switch', 'Bulb', 'Motor', 'Erase'];
const posts = { 6: 'Plus', 12: 'Minus' };
export function circuit(map: string[]) {
  const queue = [[6]];
  const visited = new Set([6]);
  for (const chain of queue) {
    const i = chain.at(-1)!;
    if (i === 12) return chain;
    for (const j of i === 6 ? [7] : near(i)) {
      if (visited.has(j) || !map[j] || map[j] === 'Open' || (j === 12 && i !== 13)) continue;
      visited.add(j);
      queue.push([...chain, j]);
    }
  }
  return [];
}
function part(t: string, d = 'M-40 0H40', on = false, still = true) {
  if (t === 'Erase') return caption(0, 15, '×', 58);
  if (t === 'Plus' || t === 'Minus')
    return (
      line('M0 0H50', ink, 14) +
      rect(-40, -44, 79, 88, t === 'Plus' ? pink : blue) +
      caption(0, 13, t === 'Plus' ? '+' : '−', 46)
    );
  const wire = line(d, ink, 17) + line(d, '#eba35d', 10);
  if (t === 'Bulb')
    return (
      wire +
      rect(-14, 14, 28, 20, ink) +
      disc(0, -6, 27, on ? yellow : paper) +
      line('M-7 15L-13 -8L0 0L13 -8L7 15', ink, 3) +
      (on ? repeat(6, (i) => group(0, -6, line('M0 -32V-40', ink, 4), i * 60)) : '')
    );
  if (t === 'Motor')
    return (
      wire +
      spin(
        repeat(3, (i) => group(0, 0, rect(-13, -41, 26, 42, green, 12), 120 * i)) +
          disc(0, 0, 12, ink),
        1.6,
        !on || still,
      )
    );
  if (t === 'Switch' || t === 'Open')
    return (
      wire +
      rect(-40, -33, 80, 66, paper) +
      disc(-23, 9, 7, ink) +
      disc(23, 9, 7, ink) +
      line(t === 'Open' ? 'M-23 9L17 -17' : 'M-23 9H23', t === 'Open' ? pink : '#14825c', 9)
    );
  return wire;
}
export function create(): Activity {
  let map = tiles({
      ...posts,
      7: 'Wire',
      8: 'Bulb',
      10: 'Wire',
      13: 'Wire',
      14: 'Open',
      15: 'Wire',
      16: 'Wire',
    }),
    tool = 'Wire';
  return {
    act(action, ctx) {
      if (action === 'Clear') map = tiles(posts);
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i < 0 || i === 6 || i === 12) return;
      const toggle = ['Switch', 'Open'].includes(map[i]!);
      map[i] =
        tool === 'Erase'
          ? ''
          : toggle && (tool === 'Wire' || tool === 'Switch')
            ? map[i] === 'Switch'
              ? 'Open'
              : 'Switch'
            : tool;
      if (circuit(map).length) ctx.tone(480, 0.14);
    },
    render(ctx) {
      const loop = circuit(map);
      const powered = loop.some((i) => map[i] === 'Bulb' || map[i] === 'Motor');
      const note = !loop.length
        ? 'Join + to − with one loop. Tap switches to close them.'
        : powered
          ? 'The loop is complete! Open a switch to pause.'
          : 'Place a bulb or motor on the dotted loop.';
      const scene =
        board(
          (i) =>
            map[i]
              ? part(
                  map[i],
                  spokes(i, (j) => !!map[j] && (j !== 6 || i === 7) && (j !== 12 || i === 13)),
                  powered && loop.includes(i),
                  ctx.reducedMotion,
                )
              : disc(0, 0, 6, '#9ab7c2', 'none'),
          '#d4eaf3',
        ) + (loop.length ? line(route(loop), powered ? '#fdd836' : ink, 5, '3 10') : '');
      return panel(
        note,
        scene,
        pictureTools(tools, tool, part) + row(button('Clear', 'Clear')),
        'A toy circuit with two posts',
        map,
      );
    },
  };
}
