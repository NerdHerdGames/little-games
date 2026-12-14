import { button, type Activity } from '../../core/Activity';
import { palette, clamp, repeat, swatches, scene, shape, night, undo } from '../../ui/creative';
export function create(): Activity {
  let count = 8,
    paint = 2,
    turn = 0,
    auto = false;
  const gems = [
    { r: 45, a: 0.23, hue: 2 },
    { r: 102, a: 0.76, hue: 4 },
    { r: 151, a: 0.4, hue: 6 },
  ];
  const mosaic = () =>
    `<g class="cr-wheel" transform="rotate(${turn} 360 192)">` +
    repeat(
      count,
      (i) =>
        `<g transform="translate(360 192) rotate(${(i * 360) / count}) scale(1 ${i % 2 ? -1 : 1}) rotate(${i % 2 ? -360 / count : 0})"><path d="M0 0H180" stroke="#fff3c0" stroke-width="1.5"/>${gems.map(({ r, a, hue }) => `<g transform="rotate(${(a * 360) / count}) translate(${r})"><path d="M-24 0L0 -18L24 0L0 18Z" fill="${palette[hue]}" stroke="white" stroke-width="2"/><path d="M-24 0L0 -18L24 0" fill="#ffffff66"/></g>`).join('')}</g>`,
    ) +
    `</g>`;
  return {
    render(ctx) {
      return scene(
        night() + shape(360, 192, 184, '#191236', '#ffd876', 7) + mosaic(),
        'Tap inside the mirror to add a jewel.',
        swatches(paint, 6) +
          button('turn', ctx.reducedMotion ? 'Turn' : auto ? 'Pause' : 'Spin', auto) +
          button('count', count + ' sides') +
          undo(),
      );
    },
    act(a, ctx) {
      if (a === 'turn') {
        if (ctx.reducedMotion) turn += 17;
        else auto = !auto;
      }
      if (a === 'count') count = count === 12 ? 4 : count + 4;
      if (a === 'undo') gems.pop();
      if (a.startsWith('paint')) paint = Number(a.slice(5));
    },
    point(u, v, p, ctx) {
      if (p !== 'start') return;
      const x = u * 720 - 360,
        y = v * 384 - 192,
        theta = ((Math.atan2(y, x) / (2 * Math.PI) - turn / 360 + 2) % 1) * count;
      gems.push({
        r: clamp(Math.hypot(x, y), 16, 158),
        a: Math.floor(theta) % 2 ? 1 - (theta % 1) : theta % 1,
        hue: paint,
      });
      if (gems.length > 24) gems.shift();
      ctx.refresh();
    },
    tick(dt, ctx) {
      if (!auto || ctx.reducedMotion) return;
      turn = (turn + dt * 17) % 360;
      ctx.root.querySelector('.cr-wheel')?.setAttribute('transform', `rotate(${turn} 360 192)`);
    },
  };
}
