import { button, type Activity } from '../../core/Activity';
import { beside, cell, tiles, route, inc } from '../../core/engineering';
import {
  board,
  caption,
  disc,
  group,
  ink,
  line,
  panel,
  paper,
  rect,
  row,
  blue,
  yellow,
  pink,
} from '../../ui/engineering';
const puzzles: Record<number, string>[] = [
  { 12: 'Light', 14: 'Mirror B', 2: 'Mirror A', 5: 'Star' },
  {
    6: 'Light',
    10: 'Mirror A',
    9: 'Mirror B',
    21: 'Mirror A',
    23: 'Star',
    11: 'Block',
    15: 'Block',
  },
  {
    18: 'Light',
    19: 'Mirror B',
    1: 'Mirror B',
    4: 'Mirror A',
    16: 'Mirror B',
    17: 'Star',
    20: 'Block',
    10: 'Mirror B',
  },
];
export function beam(map: string[]) {
  let i = map.indexOf('Light'),
    dir = 0;
  const path: number[] = [],
    seen = new Set<number>();
  while (i >= 0 && !seen.has(4 * i + dir)) {
    seen.add(4 * i + dir);
    path.push(i);
    if (map[i] === 'Star' || map[i] === 'Block') break;
    if (map[i] === 'Mirror A') dir = 3 - dir;
    else if (map[i] === 'Mirror B') dir = dir ^ 1;
    i = beside(i, dir);
  }
  return path;
}
export function create(): Activity {
  let level = 0,
    map = tiles(puzzles[0]!);
  return {
    act(action, ctx) {
      if (action === 'Next' || action === 'Repeat') {
        if (action === 'Next') level = inc(level, puzzles.length);
        map = tiles(puzzles[level]!);
      }
      const i = cell(action);
      if (i < 0) return;
      if (map[i] === 'Mirror A') map[i] = 'Mirror B';
      else if (map[i] === 'Mirror B') map[i] = '';
      else if (!map[i]) map[i] = 'Mirror A';
      if (beam(map).includes(map.indexOf('Star'))) ctx.tone(720, 0.24);
    },
    render() {
      const points = beam(map),
        lit = points.includes(map.indexOf('Star'));
      const scene =
        board((i) => {
          if (map[i] === 'Light')
            return rect(-34, -15, 48, 30, pink) + rect(13, -23, 19, 46, yellow);
          if (map[i] === 'Star') return caption(0, 27, '★', 78, lit ? yellow : paper);
          if (map[i] === 'Block') return rect(-40, -40, 80, 80, ink);
          if (map[i])
            return group(
              0,
              0,
              rect(-48, -9, 96, 18, blue) + line('M-42 -4H40', paper, 4),
              map[i] === 'Mirror A' ? -45 : 45,
            );
          return disc(0, 0, 4, '#c8deef', 'none');
        }, '#2b506f') +
        line(route(points), yellow, 8) +
        line(route(points), paper, 2);
      const note = lit
        ? 'The star shines! Can you use fewer mirrors?'
        : 'Tap to place, turn or remove mirrors. Light the star.';
      return panel(
        note,
        scene,
        `<p>Light path ${level + 1} of 3</p>` +
          row(button('Repeat', 'Try again') + button('Next', 'Next path')),
        'Light bouncing off mirrors',
        map,
      );
    },
  };
}
