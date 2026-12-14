import { button, type Activity } from '../../core/Activity';
import { cell, cells, path, x, type Point } from '../../core/engineering';
import {
  disc,
  group,
  ink,
  line,
  motion,
  panel,
  paper,
  pictureTools,
  rect,
  row,
  shape,
  sky,
  yellow,
  pink,
  caption,
  repeat,
} from '../../ui/engineering';

const tools = ['Block', 'Arch', 'Ramp L', 'Ramp R', 'Cylinder'];
const floor = 357;
const size = 65;

export function drop(columns: string[][], col: number, piece: string) {
  const points: Point[] = [{ x: x(col), y: -30 }];
  const bottom = (i: number) => floor - columns[i]!.length * size - size / 2;
  if (columns[col]!.length >= 5) return { points, col: -1 };
  while (true) {
    const top = columns[col]!.at(-1);
    const ramp = top === 'Ramp R' || top === 'Ramp L';
    points.push({ x: x(col), y: bottom(col) + (ramp && piece === 'Cylinder' ? 17 : 0) });
    if (!ramp || piece !== 'Cylinder') break;
    const next = col + (top === 'Ramp R' ? 1 : -1);
    if (!columns[next] || columns[next].length >= columns[col]!.length) break;
    points.push({ x: x(next), y: bottom(col) + 30 });
    col = next;
  }
  return { points, col };
}
function block(t: string) {
  if (t === 'Cylinder')
    return disc(0, 0, 31, '#da9759') + disc(0, 0, 23, '#f9cf94') + disc(0, 0, 9, '#e6a964');
  if (t === 'Arch')
    return (
      shape('M-46 32V-32H46V32H26V14A26 26 0 0 0 -26 14V32Z', pink) + line('M-36 -23H36', paper, 4)
    );
  if (t.startsWith('Ramp'))
    return shape(t === 'Ramp R' ? 'M-48 32V-32L48 32Z' : 'M-48 32L48 -32V32Z', yellow);
  return (
    rect(-46, -32, 92, 64, '#eab170', 5) +
    line('M-35 -17Q-5 -23 34 -14M-30 15Q2 6 33 16', '#bd783a', 3) +
    disc(12, -4, 8, '#f4cd92', '#c47d39')
  );
}
export function create(): Activity {
  const columns = [[], ['Ramp R'], [], ['Block', 'Arch'], ['Block'], []] as string[][];
  const history: number[] = [];
  let tool = 'Cylinder',
    last = -1,
    flight: Point[] = [],
    note = 'Tap a column to drop a piece. Roll cylinders down ramps.';
  return {
    act(action, ctx) {
      last = -1;
      if (tools.includes(action)) tool = action;
      if (action === 'Undo' && history.length) columns[history.pop()!]!.pop();
      if (action === 'Clear') {
        columns.forEach((c) => (c.length = 0));
        history.length = 0;
      }
      const i = cell(action);
      if (i < 0) return;
      const result = drop(columns, i % 6, tool);
      if (result.col === -1) {
        note = 'That tower is full. Try another column.';
        return;
      }
      last = result.col;
      flight = result.points;
      columns[last]!.push(tool);
      history.push(last);
      note =
        flight.length > 2
          ? 'It rolled downhill! Stack another ramp.'
          : `Tower ${last + 1} is ${columns[last]!.length} high.`;
      ctx.tone(240 + columns[last]!.length * 45, 0.12);
    },
    render(ctx) {
      const scene =
        sky(320) +
        rect(0, 358, 600, 44, '#ffe5b0', 0) +
        repeat(
          6,
          (i) =>
            caption(x(i), 388, String(i + 1), 21, ink) +
            line(`M${i * 100} 40V345`, '#213f521e', 2, '5 7') +
            columns[i]!.map((t, j) =>
              i === last && j === columns[i]!.length - 1
                ? motion(block(t), path(flight), flight.length * 0.21, ctx.reducedMotion)
                : group(x(i), floor - size * (j + 0.5), block(t)),
            ).join(''),
        );
      return panel(
        note,
        scene,
        pictureTools(tools, tool, (t) => group(0, 0, block(t), 0, 0.92)) +
          row(button('Undo', 'Undo') + button('Clear', 'Clear')),
        'Wooden towers',
        cells.map((i) => 'Drop in column ' + ((i % 6) + 1)),
      );
    },
  };
}
