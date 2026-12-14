import { button, type Activity } from '../../core/Activity';
import { repeat, scene, update, shape, word, sky, sound } from '../../ui/creative';
interface Drop {
  x: number;
  y: number;
  age: number;
}
export function create(): Activity {
  let dark = false,
    gently = false,
    elapsed = 0;
  const drops: Drop[] = [];
  const rings = () =>
    drops
      .map(
        ({ x, y, age }) =>
          `<g transform="translate(${x} ${y}) scale(1 .62)" opacity="${Math.max(0.05, 1 - age / 3)}">${repeat(4, (i) => shape(0, 0, 8 + age * 85 + i * 20, 'none', i % 2 ? '#d9fcff' : '#478eab', i % 2 ? 5 : 2))}</g>`,
      )
      .join('');
  return {
    render() {
      return scene(
        sky(dark ? '#263168' : '#31bdcb', dark ? '#476da9' : '#b2f1cf') +
          repeat(
            15,
            (i) =>
              `<path d="M${(137 * i) % 711} ${i * 29}q20-10 57 0t56 0" fill="none" stroke="#ffffff66" stroke-width="4"/>`,
          ) +
          repeat(
            4,
            (i) =>
              `<g transform="translate(${[82, 176, 638, 563][i]} ${[64, 31, 308, 365][i]})"><path d="M0 0L42 10A47 40 0 1 1 42 -10Z" fill="#6bc577" stroke="#2f9079" stroke-width="4"/>${i % 2 ? '' : word(-5, 14, '🌸', 51)}</g>`,
          ) +
          `<g class="cr-drops">${rings()}</g>`,
        'Tap the pond to make gentle waves.',
        button('day', dark ? 'Sunrise' : 'Moonlight') +
          button('speed', gently ? 'Gentle' : 'Slow') +
          button('clear', 'Still water'),
      );
    },
    act(a) {
      if (a === 'day') dark = !dark;
      if (a === 'speed') gently = !gently;
      if (a === 'clear') drops.splice(0);
    },
    point(x, y, p, ctx) {
      if (p !== 'start') return;
      drops.push({ x: x * 720, y: y * 384, age: ctx.reducedMotion ? 0.35 : 0 });
      if (drops.length > 8) drops.shift();
      sound(ctx, [60, 62, 64, 67, 69, 72][Math.min(5, Math.floor(x * 6))]!, 0, 1.3);
      update(ctx, 'drops', rings());
    },
    tick(dt, ctx) {
      if (ctx.reducedMotion || !drops.length) return;
      elapsed += dt;
      if (elapsed < 0.04) return;
      for (const drop of drops) drop.age += elapsed * (gently ? 0.5 : 1);
      elapsed = 0;
      while (drops[0] && drops[0].age >= 3) drops.shift();
      update(ctx, 'drops', rings());
    },
  };
}
