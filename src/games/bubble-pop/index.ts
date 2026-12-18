import { button, type Activity } from '../../core/Activity';
import { palette, repeat, scene, update, shape, star, sky, sound } from '../../ui/creative';
export function create(): Activity {
  let cols = 7,
    rows = 4;
  let popped = new Set<number>();
  let set = 0;
  let initialized = false;
  const bubbles = () =>
    repeat(cols * rows, (i) => {
      const x = (((i % cols) + 0.5) * 720) / cols,
        y = ((Math.floor(i / cols) + 0.5) * 384) / rows,
        r = 168 / rows;
      return popped.has(i)
        ? star(x, y, r * 0.42, '#fff')
        : shape(x, y, r, palette[(i + set) % 7]!, '#e9fbff', 4) +
            `<path d="M${x - r * 0.68} ${y - r * 0.18}q4 ${-r * 0.44} ${r * 0.54} ${-r * 0.54}" stroke-width="8" stroke="white" fill="none"/>` +
            shape(x + r * 0.41, y + r * 0.45, r * 0.1, '#fff', 'none');
    });
  return {
    render(ctx) {
      // Choose once so a rotation never rearranges a partially popped board.
      if (!initialized) {
        initialized = true;
        const { clientWidth, clientHeight } = ctx.root;
        if ((clientHeight > 0 && clientHeight < 286) || (clientWidth > 0 && clientWidth < 486)) {
          cols = 4;
          rows = 2;
        }
      }
      return scene(
        sky('#3979b2', '#89d6e6') + `<g class="cr-bubbles">${bubbles()}</g>`,
        popped.size === cols * rows
          ? 'A quiet moment. Make more bubbles anytime.'
          : 'Tap or sweep to pop bubbles.',
        button('more', 'More bubbles') +
          button('size', cols === 7 ? 'Big bubbles' : 'Little bubbles'),
      );
    },
    act(a) {
      if (a === 'size') {
        cols = cols === 7 ? 4 : 7;
        rows = cols === 7 ? 4 : 2;
      }
      set++;
      popped = new Set<number>();
    },
    point(x, y, p, ctx) {
      if (p === 'end' || p === 'cancel') return;
      const index =
        Math.min(cols - 1, Math.floor(x * cols)) + cols * Math.min(rows - 1, Math.floor(y * rows));
      if (popped.has(index)) return;
      popped.add(index);
      sound(ctx, [60, 62, 64, 67, 69, 72, 74][(index + set) % 7]!, 0, 0.22);
      if (popped.size === cols * rows) ctx.refresh();
      else update(ctx, 'bubbles', bubbles());
    },
  };
}
