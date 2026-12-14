import { button, type Activity } from '../../core/Activity';
import { repeat, choices, scene, star, sky, undo } from '../../ui/creative';
const cutouts = ['Circle', 'Diamond', 'Triangle'];
export function create(): Activity {
  let folded = true,
    tool = 0,
    size = 20;
  const cuts: string[] = [];
  return {
    render() {
      const piece = `<path d="M0 0L0 -170L147.22 -85Z" fill="#fffeef" stroke="#d4eefb" stroke-width="1.5" mask="url(#cuts)"/>`;
      const art =
        sky('#4769af', '#8de3f6') +
        repeat(42, (i) => star((i * 93) % 720, (i * 67) % 384, 3 + (i % 10), '#e7fcff')) +
        `<defs><mask id="cuts" maskUnits="userSpaceOnUse" x="-10" y="-180" width="175" height="200"><rect x="-10" y="-180" width="175" height="200" fill="white"/>${cuts.join('')}</mask></defs>` +
        (folded
          ? `<g transform="translate(220 360) scale(1.9)">${piece}</g>`
          : `<g transform="translate(360 192)">${repeat(6, (i) => `<g transform="rotate(${i * 60}) scale(${i % 2 ? -1 : 1} 1) rotate(${i % 2 ? -60 : 0})">${piece}</g>`)}</g>`);
      return scene(
        art,
        folded ? 'Tap the paper to cut. Unfold to see your design.' : 'Six folds make a snowflake!',
        button('fold', folded ? 'Unfold' : 'Fold again') +
          (folded
            ? choices('tool', cutouts, tool) +
              button('size', size === 20 ? 'Big cuts' : 'Tiny cuts') +
              undo()
            : ''),
        folded,
      );
    },
    act(a) {
      if (a === 'fold') folded = !folded;
      if (a === 'undo') cuts.pop();
      if (a === 'size') size = size === 20 ? 9 : 20;
      if (a.startsWith('tool')) tool = Number(a.slice(4));
    },
    point(x, y, p, ctx) {
      if (!folded || p !== 'start') return;
      const u = (x * 720 - 220) / 1.9,
        v = (y * 384 - 360) / 1.9;
      if (u < -size || v > -u / Math.sqrt(3) + size || v < -170 + u / Math.sqrt(3) - size) return;
      cuts.push(
        `<g transform="translate(${u} ${v}) scale(${size})" fill="black">${['<circle r="1"/>', '<path d="M0-1L1 0L0 1L-1 0Z"/>', '<path d="M0-1L1 1H-1Z"/>'][tool]}</g>`,
      );
      if (cuts.length > 100) cuts.shift();
      ctx.refresh();
    },
  };
}
