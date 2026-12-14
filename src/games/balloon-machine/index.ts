import { button, type Activity } from '../../core/Activity';
import { beside, cell, tiles, route, x, y } from '../../core/engineering';
import {
  board,
  caption,
  disc,
  group,
  ink,
  line,
  motion,
  panel,
  paper,
  pictureTools,
  pink,
  rect,
  row,
  yellow,
  green,
  blue,
  repeat,
  spin,
  shape,
} from '../../ui/engineering';

const tools = ['Fan R', 'Fan L', 'Slide', 'Spinner', 'Balloon', 'Bell', 'Erase'];
export function floatTrip(map: string[]) {
  const trip: number[] = [];
  let i = map.indexOf('Balloon');
  let direction = 3;
  while (i >= 0 && !trip.includes(i)) {
    trip.push(i);
    const part = map[i];
    if (part === 'Bell') break;
    direction =
      part === 'Fan R'
        ? 0
        : part === 'Fan L'
          ? 2
          : part === 'Slide'
            ? 1
            : part === 'Spinner'
              ? (direction + 1) % 4
              : 3;
    i = beside(i, direction);
  }
  return trip;
}
function object(t: string, active = false) {
  if (t === 'Erase') return caption(0, 15, '×', 58);
  if (t === 'Balloon')
    return (
      line('M0 2Q-10 26 1 42', ink, 3) +
      disc(0, -10, 29, pink) +
      disc(-10, -22, 7, paper, 'none') +
      shape('M0 17L-7 25H7Z', pink)
    );
  if (t === 'Bell')
    return disc(0, 24, 10, pink) + shape('M-36 22Q-26 5 -25 -9Q0 -48 25 -9Q26 7 36 22Z', yellow);
  if (t === 'Slide') return rect(-30, -39, 60, 78, blue) + caption(0, 14, '↓', 46);
  const rotor = spin(
    repeat(4, (n) =>
      group(0, 0, rect(-8, -36, 20, 38, t === 'Spinner' ? green : blue, 8), 90 * n),
    ) + disc(0, 0, 10, yellow),
    1.4,
    !active,
  );
  return t === 'Spinner'
    ? rotor + disc(0, 0, 22, paper) + caption(0, 13, '↻', 34)
    : group(
        0,
        0,
        group(-18, 0, rotor, 0, 0.8) + line('M6 0H42L28 -14M42 0L28 14', ink, 6),
        t === 'Fan L' ? 180 : 0,
      );
}
export function create(): Activity {
  let map = tiles({ 19: 'Balloon', 13: 'Fan R', 8: 'Fan R', 9: 'Fan R', 4: 'Bell' }),
    tool = 'Fan R',
    go = false;
  return {
    act(action, ctx) {
      go = action === 'Lift';
      if (action === 'Clear') map = tiles({});
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i >= 0) {
        if (tool === 'Balloon' && map.includes('Balloon')) map[map.indexOf('Balloon')] = '';
        map[i] = tool === 'Erase' ? '' : tool;
      }
      if (go && map.includes('Balloon')) ctx.tone(460);
    },
    render(ctx) {
      const trip = floatTrip(map),
        end = trip.at(-1);
      const note =
        end === undefined
          ? 'Place a balloon first.'
          : !go
            ? 'Balloons rise. Fans blow sideways. Spinners turn right.'
            : map[end] === 'Bell'
              ? 'Ding! You reached the bell.'
              : 'Try a fan or slide to steer toward the bell.';
      let scene = board(
        (i) =>
          map[i] && map[i] !== 'Balloon'
            ? object(map[i], go && !ctx.reducedMotion && trip.includes(i))
            : caption(0, 10, '↑', 30, '#6995a7'),
        '#c7ebff',
      );
      if (trip.length > 1 && go) {
        const d = route(trip);
        scene +=
          line(d, ink, 3, '4 7') +
          motion(object('Balloon'), d, trip.length * 0.43, ctx.reducedMotion);
      } else if (trip.length) scene += group(x(trip[0]!), y(trip[0]!), object('Balloon'));
      return panel(
        note,
        scene,
        pictureTools(tools, tool, (t) => object(t)) +
          row(button('Lift', 'Lift off') + button('Clear', 'Clear')),
        'Floating balloon course',
        map,
      );
    },
  };
}
