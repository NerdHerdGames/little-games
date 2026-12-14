import { button, type Activity } from '../../core/Activity';
import { cell, tiles, x } from '../../core/engineering';
import {
  blue,
  car,
  group,
  ink,
  line,
  motion,
  options,
  panel,
  paper,
  rect,
  row,
  shape,
  sky,
  yellow,
  pink,
  caption,
} from '../../ui/engineering';

const trucks = ['Car', 'Bus', 'Truck'];
const tools = ['Plank', 'Truss', 'Pier', 'Erase'];
export function strength(map: string[], i: number) {
  return (
    (map[i] === 'Plank' ? 1 : map[i] === 'Truss' ? 2 : 0) +
    (map[i] && map[i + 6] === 'Pier' ? 1 : 0)
  );
}
export function crossing(map: string[], load: number) {
  let i = 7;
  while (i <= 10 && strength(map, i) >= load) i++;
  return i;
}
export function create(): Activity {
  const map = tiles({ 7: 'Plank', 8: 'Truss', 10: 'Plank', 13: 'Pier' });
  let tool = 'Plank',
    vehicle = 'Car',
    drive = false;
  const load = () => trucks.indexOf(vehicle) + 1;
  return {
    act(action, ctx) {
      drive = action === 'Test';
      if (drive) ctx.tone(crossing(map, load()) === 11 ? 610 : 395);
      if (trucks.includes(action)) vehicle = action;
      if (tools.includes(action)) tool = action;
      const i = cell(action) % 6;
      if (i > 0 && i < 5) {
        if (tool === 'Pier') map[12 + i] = tool;
        else if (tool === 'Erase') {
          map[6 + i] = '';
          map[12 + i] = '';
        } else map[6 + i] = tool;
      }
    },
    render(ctx) {
      const stop = crossing(map, load());
      let art =
        sky(182) +
        rect(100, 182, 400, 227, blue, 0) +
        line('M110 369H480M172 338H465', paper, 4, '23 32');
      for (const i of [7, 8, 9, 10]) {
        const a = x(i),
          strengthHere = strength(map, i);
        art += group(
          a,
          172,
          (map[i + 6] ? rect(-17, 16, 34, 212, '#afb5cb') + rect(-34, 16, 68, 21, paper) : '') +
            (map[i]
              ? rect(-49, 0, 98, 19, ink) + rect(-48, 2, 96, 9, yellow)
              : line('M-43 7H43', ink, 4, '7 10')) +
            (map[i] === 'Truss' ? shape('M-48 19L0 70L48 19Z', pink) : '') +
            rect(-20, 88, 40, 40, drive && stop === i ? pink : paper, 18) +
            caption(0, 116, String(strengthHere), 23),
        );
      }
      const body = car([pink, yellow, blue][load() - 1], [0, 2, 1][load() - 1]);
      art += drive
        ? motion(
            body,
            `M50 146L${x(stop) - (stop === 11 ? 0 : 100)} 146`,
            (stop - 6) * 0.56,
            ctx.reducedMotion,
          )
        : group(50, 146, body);
      const note = !drive
        ? `${vehicle} needs ${load()} per span. Tap a gap. Piers add one.`
        : stop === 11
          ? 'Across! Try a different vehicle.'
          : `Span ${stop - 6} needs ${load()}. Add a deck, truss or pier.`;
      const labels = map.map((_, i) =>
        [0, 5].includes(i % 6) ? 'River bank' : 'Build span ' + (i % 6),
      );
      return panel(
        note,
        art,
        options(tools, tool) +
          '<p>Plank 1 · Truss 2 · Pier +1</p>' +
          row(options(trucks, vehicle)) +
          row(button('Test', 'Test crossing')),
        'A bridge over the river',
        labels,
      );
    },
  };
}
