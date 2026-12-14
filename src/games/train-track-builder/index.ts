import { button, type Activity } from '../../core/Activity';
import { cell, near, route, tiles, x, y } from '../../core/engineering';
import {
  board,
  engine,
  group,
  line,
  panel,
  pictureTools,
  rect,
  motion,
  spokes,
  shape,
  tree,
  ink,
  yellow,
  paper,
  blue,
  pink,
  disc,
  caption,
  row,
} from '../../ui/engineering';

const tools = ['Track', 'Station', 'Bridge', 'Tunnel', 'Switch', 'Erase'];
const example = () =>
  tiles({
    0: 'Station',
    1: 'Track',
    2: 'Switch',
    3: 'Bridge',
    4: 'Track',
    5: 'Tunnel',
    6: 'Track',
    8: 'Track',
    11: 'Track',
    12: 'Track',
    14: 'Track',
    17: 'Track',
    18: 'Bridge',
    19: 'Track',
    20: 'Switch',
    21: 'Station',
    22: 'Track',
    23: 'Track',
  });

/** Prefer going straight. At a turned switch take a side route instead. */
export function ride(map: string[], start: number) {
  const stops: number[] = [];
  const seen = new Set<string>();
  let prev = -1;
  let pos = start;
  while (pos >= 0 && map[pos]) {
    const state = prev + ':' + pos;
    if (seen.has(state)) break;
    seen.add(state);
    stops.push(pos);
    if (pos === start && prev >= 0) break;
    const paths = near(pos).filter((i) => map[i] && i !== prev);
    if (paths.length === 0) break;
    const straight = paths.find((i) => i - pos === pos - prev) ?? paths[0]!;
    const next = map[pos] === 'Turn' ? (paths.find((i) => i !== straight) ?? straight) : straight;
    prev = pos;
    pos = next;
  }
  return stops;
}

function track(type: string, d = 'M-45 0H45') {
  if (type === 'Erase')
    return rect(-25, -19, 50, 38, pink) + line('M-10 -10L10 10M10 -10L-10 10', paper, 7);
  const base =
    type === 'Bridge'
      ? rect(-50, -50, 100, 100, blue, 0, 'none') + line(d, '#97593a', 49) + line(d, '#ffce7d', 39)
      : '';
  const rails = line(d, '#875036', 35, '5 11') + line(d, ink, 21) + line(d, '#bfcfda', 12);
  if (type === 'Station')
    return (
      base +
      rails +
      rect(-28, -38, 56, 30, paper) +
      shape('M-36 -33L-3 -49L36 -33Z', pink) +
      rect(-7, -28, 14, 20, yellow)
    );
  if (type === 'Tunnel')
    return (
      base +
      rails +
      shape('M-31 18V-10A31 31 0 0 1 31 -10V18H19V-8A19 19 0 0 0 -19 -8V18Z', '#829eb4')
    );
  if (type === 'Switch' || type === 'Turn')
    return rails + disc(0, 0, 20, yellow) + caption(0, 10, type === 'Turn' ? '↱' : '↑', 28);
  return base + rails;
}
export function create(): Activity {
  let map = example(),
    tool = 'Track',
    start = 0,
    journey: number[] = [];
  let status = 'Tap grass to lay track. Tap a switch to change the route.';
  return {
    act(action, ctx) {
      if (action === 'Run') {
        if (!map[start]) start = map.findIndex(Boolean);
        journey = ride(map, start);
        const loop = journey.length > 1 && journey.at(-1) === start;
        status =
          journey.length < 2
            ? 'Join at least two track pieces.'
            : loop
              ? 'Round and round! Change a switch for a new trip.'
              : 'End of the line! Join both ends to make a loop.';
        if (journey.length > 1) {
          ctx.tone(525, 0.25);
          ctx.tone(700, 0.25, 'sine', 0.24);
        }
        return;
      }
      journey = [];
      if (action === 'Clear') {
        map = tiles({});
        start = -1;
        status = 'The first track is your starting point.';
      }
      if (tools.includes(action)) {
        tool = action;
        status =
          tool === 'Switch'
            ? 'Place at a fork. Tap it again to turn.'
            : 'Tap a square to use ' + tool + '.';
      }
      const i = cell(action);
      if (i < 0) return;
      const turn = map[i] === 'Switch' || map[i] === 'Turn';
      map[i] =
        tool === 'Erase'
          ? ''
          : turn && (tool === 'Switch' || tool === 'Track')
            ? map[i] === 'Turn'
              ? 'Switch'
              : 'Turn'
            : tool;
      if (!map[start]) start = map.findIndex(Boolean);
      if (map[i] === 'Station') start = i;
      status = turn && map[i] ? 'Switch changed. Try a ride!' : 'Build more track or tap Run.';
    },
    render(ctx) {
      let visual = board((i) =>
        map[i]
          ? track(
              map[i],
              spokes(i, (j) => !!map[j]),
            )
          : i % 3 === 1
            ? tree(0, 5, 0.8)
            : disc(0, 0, 4, '#8ab98a', 'none'),
      );
      const train = group(0, -2, engine(), 0, 0.78);
      if (journey.length > 1) {
        const d = route(journey);
        visual +=
          line(d, yellow, 5, '5 9') +
          motion(train, d, journey.length * 0.42, ctx.reducedMotion, journey.at(-1) === start);
      } else if (start >= 0) visual += group(x(start), y(start), train);
      return panel(
        status,
        visual,
        pictureTools(tools, tool, track) + row(button('Run', '▶ Run') + button('Clear', 'Clear')),
        'Your railway',
        map,
      );
    },
  };
}
