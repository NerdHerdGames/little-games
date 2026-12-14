import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { ink, clamp, choices, scene, update, word, sky, sound } from '../../ui/creative';
export function create(): Activity {
  let wind = 0,
    basket = 355,
    caught = 0,
    elapsed = 0;
  const leaves = Array.from({ length: 12 }, (_, i) => ({
    x: ((i * 119) % 670) + 24,
    y: (i * 41) % 310,
  }));
  const draw = () =>
    leaves
      .map(
        ({ x, y }, i) =>
          `<g transform="translate(${x} ${y}) rotate(${y + 90 * i})"><path d="M0-25Q41 0 0 24Q-41 0 0-25" fill="${['#e56534', '#ffc04a', '#c7474c'][i % 3]}" stroke="#844132" stroke-width="3"/><path d="M0-18V34" stroke="#844132" stroke-width="3"/></g>`,
      )
      .join('') +
    `<path transform="translate(${basket} 309)" d="M-82 0H82L63 62H-63Z" fill="#e5a267" stroke="${ink}" stroke-width="5"/>` +
    word(basket, 355, '🍁 ' + caught, 37);
  function drop(dt: number, ctx: ActivityContext) {
    leaves.forEach((l, i) => {
      l.x = (l.x + dt * (wind * 90 + Math.sin(l.y / 46 + i) * 23) + 720) % 720;
      l.y += dt * (28 + (i % 5) * 7);
      if (l.y >= 301 && l.y < 355 && Math.abs(l.x - basket) < 80) {
        l.y = -26;
        caught++;
        sound(ctx, [64, 67, 69, 72][i % 4]!, 0, 0.52);
      }
      if (l.y > 400) l.y = -24;
    });
  }
  return {
    render(ctx) {
      return scene(
        sky('#b4e7ed', '#f9e1a6') +
          `<path d="M-4 351Q192 305 391 351T735 343V384H-4Z" fill="#d5bd72"/>` +
          `<g class="cr-leaves">${draw()}</g>`,
        'Slide the basket to gather leaves.',
        choices('wind', ['← Breeze', 'Calm', 'Breeze →'], wind + 1) +
          (ctx.reducedMotion ? button('step', 'Let leaves fall') : ''),
      );
    },
    act(a, ctx) {
      if (a === 'step') drop(0.9, ctx);
      else wind = Number(a.slice(4)) - 1;
    },
    point(x, _y, p, ctx) {
      if (p === 'end') return;
      basket = clamp(x * 720, 80, 640);
      update(ctx, 'leaves', draw());
    },
    tick(dt, ctx) {
      if (ctx.reducedMotion) return;
      elapsed += dt;
      if (elapsed < 0.04) return;
      drop(elapsed, ctx);
      elapsed = 0;
      update(ctx, 'leaves', draw());
    },
  };
}
