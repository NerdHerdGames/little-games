import { button, type Activity } from '../../core/Activity';
import { cell, near, tiles, wave } from '../../core/engineering';
import {
  blue,
  board,
  caption,
  disc,
  gear,
  green,
  group,
  ink,
  line,
  panel,
  paper,
  pictureTools,
  pink,
  rect,
  row,
  spin,
  spokes,
  yellow,
} from '../../ui/engineering';

const tools = ['Pipe', 'Pump', 'Valve', 'Wheel', 'Garden', 'Erase'];
const pipe = (type: string) => !!type && type !== 'Closed';
export function water(map: string[]) {
  const starts = map.flatMap((t, i) => (t === 'Pump' ? [i] : []));
  return wave(starts, (i) => (map[i] === 'Garden' ? [] : near(i).filter((j) => pipe(map[j]!))));
}
function fitting(part: string, wet = false, d = 'M-42 0H42', still = true) {
  const tube =
    line(d, ink, 33) +
    line(d, '#a6c4cd', 27) +
    line(d, wet ? '#20a8ee' : paper, 16) +
    line(d, wet ? paper : '#dbe4eb', 4, '5 12');
  if (part === 'Erase') return caption(0, 15, '×', 58);
  if (part === 'Pump')
    return tube + rect(-38, -32, 76, 64, blue, 12) + disc(0, 0, 24, paper) + caption(0, 9, '➜', 27);
  if (part === 'Valve' || part === 'Closed')
    return (
      tube +
      disc(0, 0, 27, part === 'Valve' ? green : pink) +
      group(0, 0, rect(-21, -5, 42, 10, ink), part === 'Valve' ? 0 : 90)
    );
  if (part === 'Wheel') return tube + spin(gear(38, yellow, 8), 3, !wet || still);
  if (part === 'Garden')
    return (
      rect(-41, -41, 82, 82, wet ? '#96dc80' : '#ddbd81', 16) +
      [-20, 0, 20]
        .map((a, i) =>
          group(
            a,
            i === 1 ? -10 : 12,
            line('M0 17V-5', ink, 4) +
              disc(0, -8, wet ? 11 : 5, wet ? pink : paper) +
              (wet ? disc(0, -8, 4, yellow, 'none') : ''),
          ),
        )
        .join('')
    );
  return tube;
}
export function create(): Activity {
  let map = tiles({
      6: 'Pump',
      7: 'Pipe',
      8: 'Valve',
      10: 'Wheel',
      11: 'Garden',
      14: 'Closed',
      20: 'Pipe',
      21: 'Garden',
    }),
    tool = 'Pipe',
    running = false;
  return {
    act(action, ctx) {
      if (action === 'Flow') {
        running = !running;
        if (running) ctx.tone(390);
      }
      if (action === 'Clear') {
        map = tiles({});
        running = false;
      }
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i < 0) return;
      const valve = map[i] === 'Closed' || map[i] === 'Valve';
      map[i] =
        tool === 'Erase'
          ? ''
          : valve && (tool === 'Valve' || tool === 'Pipe')
            ? map[i] === 'Closed'
              ? 'Valve'
              : 'Closed'
            : tool;
    },
    render(ctx) {
      const wet = water(map);
      const gardens = map.flatMap((t, i) => (t === 'Garden' ? [i] : []));
      const growing = gardens.filter((i) => wet.has(i)).length;
      const note = !running
        ? 'Join pumps to gardens. Tap a valve to open or close it.'
        : !map.includes('Pump')
          ? 'Place a pump to start the flow.'
          : !gardens.length
            ? 'Plant a garden at the end of a pipe.'
            : growing === gardens.length
              ? 'All gardens are blooming!'
              : `${growing} of ${gardens.length} gardens watered. Try a pipe or open a valve.`;
      const visual = board(
        (i) =>
          map[i]
            ? fitting(
                map[i],
                running && wet.has(i),
                spokes(i, (j) => !!map[j]),
                ctx.reducedMotion,
              )
            : disc(0, 0, 5, '#83c1de', 'none'),
        '#c1e8ef',
      );
      return panel(
        note,
        visual,
        pictureTools(tools, tool, fitting) +
          row(button('Flow', running ? 'Stop' : 'Start flow', running) + button('Clear', 'Clear')),
        'Pipe workshop',
        map,
      );
    },
  };
}
