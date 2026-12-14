import { button, type Activity } from '../../core/Activity';
import { cell, near, tiles, route } from '../../core/engineering';
import {
  board,
  caption,
  disc,
  tree,
  green,
  group,
  line,
  panel,
  paper,
  pictureTools,
  pink,
  rect,
  row,
  spokes,
  yellow,
  blue,
  shape,
  car,
  motion,
} from '../../ui/engineering';

const tools = ['Road', 'Home', 'Shop', 'Park', 'Tree', 'Erase'];
export function tour(
  map: string[],
  i = map.indexOf('Road'),
  visited = new Set<number>(),
): number[] {
  if (i < 0 || visited.has(i) || map[i] !== 'Road') return [];
  visited.add(i);
  const trip = [i];
  for (const j of near(i)) {
    const side = tour(map, j, visited);
    if (side.length) trip.push(...side, i);
  }
  return trip;
}
function building(type: string, d = 'M-44 0H44', night = false) {
  if (type === 'Erase') return caption(0, 15, '×', 58);
  if (type === 'Road')
    return line(d, '#adb8b6', 58) + line(d, '#526b80', 46) + line(d, paper, 4, '8 12');
  if (type === 'Tree') return tree(0, 0, 1.45);
  if (type === 'Park')
    return (
      rect(-46, -46, 92, 92, green, 15) +
      disc(17, 12, 21, blue) +
      tree(-19, -5, 0.95) +
      tree(10, -22, 0.67)
    );
  const shop = type === 'Shop';
  return (
    rect(-34, -10, 68, 47, shop ? '#ffca7c' : paper) +
    rect(-20, 3, 17, 32, night ? yellow : blue) +
    rect(5, 2, 19, 15, night ? yellow : blue) +
    (shop
      ? rect(-39, -32, 78, 30, pink) + caption(0, -10, 'SHOP', 18)
      : shape('M-43 -8L0 -39L43 -8Z', pink))
  );
}
export function create(): Activity {
  let map = tiles({
      0: 'Home',
      1: 'Park',
      3: 'Shop',
      6: 'Road',
      7: 'Road',
      8: 'Road',
      9: 'Road',
      10: 'Road',
      14: 'Road',
      15: 'Tree',
      16: 'Home',
      20: 'Road',
    }),
    tool = 'Home',
    night = false;
  return {
    act(action) {
      if (action === 'Time') night = !night;
      if (action === 'Clear') map = tiles({});
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i >= 0) map[i] = tool === 'Erase' ? '' : tool;
    },
    render(ctx) {
      const path = tour(map);
      const destinations = map.filter(
        (type, i) =>
          ['Home', 'Park', 'Shop'].includes(type) && near(i).some((j) => path.includes(j)),
      );
      const scene = board(
        (i) =>
          map[i]
            ? building(
                map[i],
                spokes(i, (j) => map[j] === 'Road'),
                night,
              )
            : '',
        night ? '#476681' : '#b7df91',
      );
      const traveler =
        path.length > 1
          ? motion(
              group(0, 0, car(yellow), 0, 0.5),
              route(path),
              path.length * 0.65,
              ctx.reducedMotion,
              true,
              true,
            )
          : '';
      return panel(
        path.length > 1
          ? `${destinations.length} places to visit by road. Add more stops!`
          : 'Join road pieces for the little yellow car.',
        scene + traveler,
        pictureTools(tools, tool, building) +
          row(button('Time', night ? 'Sunrise' : 'Sunset') + button('Clear', 'Clear')),
        'A miniature town',
        map,
      );
    },
  };
}
