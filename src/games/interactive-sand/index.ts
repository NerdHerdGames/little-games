import { button, type Activity } from '../../core/Activity';
import { repeat, choices, scene, update, shape, word, sky, undo } from '../../ui/creative';
interface Mark {
  d: string;
  style: number;
}
export function create(): Activity {
  const marks: Mark[] = [];
  let tool = 0,
    nighttime = false;
  const draw = () =>
    marks
      .map(({ d, style }) => {
        if (style > 1) return d;
        return repeat(
          style === 1 ? 4 : 1,
          (i) =>
            `<g transform="translate(0 ${i * 11})"><path d="${d}" fill="none" stroke="#fffbcb" stroke-width="${style ? 7 : 18}" transform="translate(2 4)"/><path d="${d}" fill="none" stroke="#be8247" stroke-width="${style ? 7 : 18}"/></g>`,
        );
      })
      .join('');
  return {
    render() {
      return scene(
        sky(nighttime ? '#c08460' : '#f3ce80', nighttime ? '#e2b986' : '#ffedba') +
          repeat(185, (i) =>
            shape((i * 143) % 720, (i * 59) % 384, 1 + (i % 2), '#8a482239', 'none'),
          ) +
          `<g class="cr-sand">${draw()}</g>`,
        'Draw lines in the sand or press a stamp.',
        choices('tool', ['Finger', 'Rake', '🐚 Shell', '⭐ Star'], tool) +
          button('light', nighttime ? 'Day' : 'Sunset') +
          undo(),
      );
    },
    act(a) {
      if (a.startsWith('tool')) tool = Number(a.slice(4));
      if (a === 'light') nighttime = !nighttime;
      if (a === 'undo') marks.pop();
    },
    point(x, y, p, ctx) {
      if (p === 'end') return;
      const u = Math.round(x * 720),
        v = Math.round(y * 384);
      if (p === 'start')
        marks.push({
          style: tool,
          d: tool > 1 ? word(u, v + 25, tool === 2 ? '🐚' : '⭐', 74) : `M${u} ${v}l.1 0`,
        });
      else if (tool <= 1 && marks.length) marks.at(-1)!.d += `L${u} ${v}`;
      if (marks.length > 96) marks.shift();
      update(ctx, 'sand', draw());
    },
  };
}
