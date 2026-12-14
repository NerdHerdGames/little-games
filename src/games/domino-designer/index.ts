import { button, type Activity } from '../../core/Activity';
import { beside, cell, near, tiles, wave } from '../../core/engineering';
import {
  board,
  caption,
  disc,
  group,
  ink,
  line,
  panel,
  paper,
  pictureTools,
  pink,
  rect,
  row,
  yellow,
  green,
  blue,
} from '../../ui/engineering';

const tools = ['Right', 'Down', 'Left', 'Up', 'Split', 'Start', 'Erase'];
export function falling(map: string[]) {
  const start = map.flatMap((t, i) => (t === 'Start' ? [i] : []));
  return wave(start, (i) =>
    (['Split', 'Start'].includes(map[i]!) ? near(i) : [beside(i, tools.indexOf(map[i]!))]).filter(
      (j) => map[j],
    ),
  );
}
function domino(t: string, ms?: number, still = false) {
  const dir = tools.indexOf(t);
  if (t === 'Erase') return caption(0, 15, '×', 58);
  const face =
    rect(-26, -23, 41, 46, t === 'Start' ? pink : t === 'Split' ? yellow : blue) +
    line('M-7 -11L5 0L-7 11', ink, 5);
  const standing = rect(-35, -27, 40, 50, paper) + face;
  const flop =
    rect(-23, -23, 64, 46, green) +
    disc(-6, 0, 6, ink) +
    disc(24, -10, 5, ink) +
    disc(24, 10, 5, ink);
  const art =
    ms === undefined
      ? standing
      : still
        ? flop
        : `<g>${standing}<set attributeName="visibility" to="hidden" begin="${ms}ms" fill="freeze"/></g><g visibility="hidden">${flop}<set attributeName="visibility" to="visible" begin="${ms}ms" fill="freeze"/></g>`;
  return dir >= 4
    ? art + caption(24, -23, t === 'Start' ? '★' : '+', 30)
    : group(0, 0, art, dir * 90);
}
export function create(): Activity {
  let map = tiles({
      6: 'Start',
      7: 'Right',
      8: 'Split',
      2: 'Right',
      3: 'Right',
      4: 'Down',
      10: 'Down',
      16: 'Right',
      17: 'Up',
      14: 'Down',
      20: 'Right',
      21: 'Right',
    }),
    tool = 'Right',
    go = false;
  return {
    act(action, ctx) {
      go = action === 'Push';
      if (go) ctx.tone(350, 0.1);
      if (action === 'Clear') map = tiles({});
      if (tools.includes(action)) tool = action;
      const i = cell(action);
      if (i >= 0) map[i] = tool === 'Erase' ? '' : tool;
    },
    render(ctx) {
      const drops = falling(map);
      const note = !map.includes('Start')
        ? 'Add a red Start domino.'
        : go
          ? `${drops.size} of ${map.filter(Boolean).length} will fall. Change a path and push again!`
          : 'Aim arrows at neighbors. A split pushes every side.';
      const scene = board(
        (i) =>
          map[i]
            ? domino(
                map[i],
                go && drops.has(i) ? drops.get(i)! * 185 : undefined,
                ctx.reducedMotion,
              )
            : '',
        '#dcebe6',
      );
      return panel(
        note,
        scene,
        pictureTools(tools, tool, domino) + row(button('Push', 'Push') + button('Clear', 'Clear')),
        'Domino paths',
        map,
      );
    },
  };
}
