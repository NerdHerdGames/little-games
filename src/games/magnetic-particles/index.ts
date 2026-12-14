import { button, type Activity } from '../../core/Activity';
import {
  palette,
  clamp,
  choices,
  scene,
  update,
  shape,
  word,
  star,
  night,
} from '../../ui/creative';
export function create(): Activity {
  const sparks = Array.from({ length: 66 }, (_, i) => ({
    x: (i % 11) * 65 + 35,
    y: Math.floor(i / 11) * 64 + 32,
    vx: 0,
    vy: 0,
  }));
  let x = 360,
    y = 192,
    push = false,
    playing = false,
    elapsed = 0;
  function draw() {
    return (
      shape(x, y, 38, push ? '#e35d8a' : '#48b6e5', '#fff', 4) +
      word(x, y + 12, push ? '−' : '+', 45, 'white') +
      sparks.map(({ x, y }, i) => star(x, y, 6 + (i % 11), palette[i % 7]!)).join('')
    );
  }
  function step(dt: number) {
    for (const dot of sparks) {
      const dx = x - dot.x,
        dy = y - dot.y,
        r = Math.max(12, Math.hypot(dx, dy));
      const force = push ? -480 / Math.max(1, r / 75) : (r - 60) * 3;
      dot.vx = dot.vx * Math.exp(-dt * 1.9) + ((dt * dx) / r) * force;
      dot.vy = dot.vy * Math.exp(-dt * 1.9) + ((dt * dy) / r) * force;
      dot.x = clamp(dot.x + dot.vx * dt, 8, 712);
      dot.y = clamp(dot.y + dot.vy * dt, 8, 376);
    }
  }
  return {
    render() {
      return scene(
        night() + `<g class="cr-sparks">${draw()}</g>`,
        'Move the magnet to pull or push the stars.',
        choices('force', ['Pull +', 'Push −'], Number(push)) + button('mix', 'Scatter'),
      );
    },
    act(a) {
      if (a === 'mix') {
        sparks.forEach((dot, i) => {
          dot.x = 14 + ((i * 127) % 692);
          dot.y = 13 + ((i * 181) % 355);
          dot.vx = 0;
          dot.vy = 0;
        });
        playing = false;
      } else {
        push = a === 'force1';
        playing = true;
      }
    },
    point(u, v, p, ctx) {
      if (p === 'end' || p === 'cancel') return;
      x = u * 720;
      y = v * 384;
      playing = true;
      if (ctx.reducedMotion) {
        step(0.17);
        update(ctx, 'sparks', draw());
      }
    },
    tick(dt, ctx) {
      if (!playing || ctx.reducedMotion) return;
      elapsed += dt;
      if (elapsed < 0.04) return;
      step(elapsed);
      elapsed = 0;
      update(ctx, 'sparks', draw());
      if (sparks.every((dot) => Math.abs(dot.vx) + Math.abs(dot.vy) < 0.4)) playing = false;
    },
  };
}
