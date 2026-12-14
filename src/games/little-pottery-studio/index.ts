import { button, type Activity } from '../../core/Activity';
import {
  ink,
  palette,
  clamp,
  repeat,
  swatches,
  scene,
  update,
  shape,
  sky,
} from '../../ui/creative';
const patterns = ['Plain', 'Dots', 'Bands', 'Waves'];
export function create(): Activity {
  const widths = [89, 68, 120, 131, 108, 80];
  let glaze = 1,
    pattern = 1,
    turn = 0,
    running = false;
  function ceramic() {
    const edge = widths.map((w, i) => [w, 64 + 52 * i]);
    const d =
      'M' +
      [...edge, ...edge.reverse().map(([w, y]) => [-w!, y])].map((p) => p.join(',')).join('L') +
      'Z';
    return `<g transform="translate(360 0)" stroke="${ink}" stroke-width="5">
 <ellipse cy="335" rx="190" ry="35" fill="#5ea8bb"/><ellipse cy="324" rx="190" ry="35" fill="#ceeef4"/>
 <defs><clipPath id="pot"><path d="${d}"/></clipPath><linearGradient id="shine"><stop stop-opacity=".32"/><stop offset=".33" stop-color="white" stop-opacity=".32"/><stop offset="1" stop-opacity=".1"/></linearGradient></defs>
 <g clip-path="url(#pot)"><path d="${d}" fill="${palette[glaze]}"/>
 <g transform="translate(${turn % 56} 0)" stroke="#fff2cc" fill="#fff2cc">${repeat(5, (r) =>
   repeat(9, (i) => {
     const x = i * 56 - 248,
       y = 90 + 52 * r;
     return [
       '',
       shape(x, y, 10, '#fff2cc', 'none'),
       `<path d="M${x} ${y}h56" stroke-width="11"/>`,
       `<path fill="none" d="M${x} ${y}q14-22 28 0t28 0"/>`,
     ][pattern]!;
   }),
 )}</g>
 <path d="${d}" fill="url(#shine)"/></g>
 <path d="${d}" fill="none"/><ellipse cy="64" rx="${widths[0]}" ry="15" fill="#7c4946"/>
 <path transform="translate(${(turn % 340) - 170} 324)" stroke="#3992ab" d="M-9 0h18"/></g>`;
  }
  return {
    render(ctx) {
      return scene(
        sky('#fff3be', '#fcb49a') + `<g class="cr-clay">${ceramic()}</g>`,
        'Drag the edges to shape your pot.',
        swatches(glaze, 6) +
          button('pattern', patterns[pattern]!) +
          button('spin', ctx.reducedMotion ? 'Turn' : running ? 'Pause' : 'Spin', running),
      );
    },
    point(x, y, p, ctx) {
      if (p === 'end') return;
      const i = clamp(Math.round((y * 384 - 64) / 52), 0, 5);
      widths[i] = clamp(Math.abs(x - 0.5) * 720, 36, 170);
      update(ctx, 'clay', ceramic());
    },
    tick(dt, ctx) {
      if (!running || ctx.reducedMotion) return;
      const old = Math.floor(turn / 4);
      turn += dt * 70;
      if (Math.floor(turn / 4) !== old) update(ctx, 'clay', ceramic());
    },
    act(a, ctx) {
      if (a === 'pattern') pattern = (pattern + 1) % 4;
      if (a.startsWith('paint')) glaze = Number(a.slice(5));
      if (a === 'spin') {
        if (ctx.reducedMotion) turn += 18;
        else running = !running;
      }
    },
  };
}
