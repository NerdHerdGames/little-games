import { button, type Activity } from '../../core/Activity';
import { ink, palette, repeat, swatches, choices, scene, star, sky, undo } from '../../ui/creative';
export function create(): Activity {
  let color = 4,
    lit = false,
    gem = 1;
  const grid = Array.from({ length: 18 }, (_, i) => ({ hue: (i + 3) % 7, gem: i % 3 }));
  const history: { index: number; hue: number; gem: number }[] = [];
  return {
    render() {
      const pane = repeat(18, (i) => {
        const current = grid[i]!,
          x = 90 + (i % 6) * 90,
          y = 57 + Math.floor(i / 6) * 90;
        return (
          `<g transform="translate(${x} ${y})"><rect width="90" height="90" fill="${palette[current.hue]}" fill-opacity="${lit ? 0.95 : 0.65}" stroke="${ink}" stroke-width="5"/><path d="M0 0L90 90V0" fill="#fff" opacity=".15"/>` +
          `<g fill="${palette[(current.hue + 2) % 7]}" stroke="${ink}" stroke-width="4">${['<path d="M45 2L88 45L45 88L2 45Z"/>', '<circle cx="45" cy="45" r="33"/>', '<path d="M45 0Q45 45 90 45Q45 45 45 90Q45 45 0 45Q45 45 45 0Z"/>'][current.gem]}</g>${lit ? star(59, 22, 20, 'white') : ''}</g>`
        );
      });
      return scene(
        sky(lit ? '#ffea92' : '#2e406e', lit ? '#fffbe0' : '#879ab7') +
          (lit
            ? repeat(
                6,
                (i) =>
                  `<path d="M${90 + i * 90} 327l-50 57h108l32-57" fill="${palette[grid[i + 12]!.hue]}" opacity=".55"/>`,
              )
            : '') +
          `<rect x="78" y="45" width="564" height="294" rx="14" fill="#f1c27b" stroke="${ink}" stroke-width="5"/>` +
          pane,
        'Choose a gem and tap a pane to fit it.',
        swatches(color, 7) +
          choices('gem', ['Diamond', 'Circle', 'Star'], gem) +
          button('sun', '☀ Sunlight', lit) +
          undo(),
      );
    },
    act(a) {
      if (a === 'sun') lit = !lit;
      if (a.startsWith('paint')) color = Number(a.slice(5));
      if (a.startsWith('gem')) gem = Number(a.slice(3));
      if (a === 'undo') {
        const last = history.pop();
        if (last) grid[last.index] = { hue: last.hue, gem: last.gem };
      }
    },
    point(x, y, p, ctx) {
      if (p !== 'start') return;
      const i = Math.floor((x * 720 - 90) / 90),
        j = Math.floor((y * 384 - 57) / 90);
      if (i < 0 || i > 5 || j < 0 || j > 2) return;
      const index = i + j * 6;
      history.push({ index, ...grid[index]! });
      if (history.length > 100) history.shift();
      grid[index] = { gem, hue: color };
      ctx.refresh();
    },
  };
}
