import { button, type Activity } from '../../core/Activity';
import { palette, repeat, swatches, scene, update, undo } from '../../ui/creative';
interface Line {
  d: string;
  color: string;
  width: number;
}
export function create(): Activity {
  const lines: Line[] = [];
  let axes = 1,
    paint = 4,
    brush = 8;
  const drawing = () =>
    `<defs><g id="reflection">${lines.map((l) => `<path d="${l.d}" stroke="${l.color}" stroke-width="${l.width}" fill="none"/>`).join('')}</g></defs>` +
    repeat(
      axes,
      (i) =>
        `<g transform="rotate(${(360 * i) / axes} 360 192)"><use href="#reflection"/><use href="#reflection" transform="translate(720) scale(-1 1)"/></g>`,
    );
  return {
    render() {
      return scene(
        repeat(
          axes,
          (i) =>
            `<path transform="rotate(${(180 * i) / axes} 360 192)" d="M360 -260V680" stroke="#bccdda" stroke-dasharray="8 9" stroke-width="2"/>`,
        ) + `<g class="cr-sketch">${drawing()}</g>`,
        'Draw with your finger on either side.',
        swatches(paint, 8) +
          button('axes', axes === 1 ? '1 mirror' : axes + ' mirrors') +
          button('brush', brush === 8 ? 'Fine' : 'Bold') +
          undo(),
      );
    },
    act(a) {
      if (a === 'axes') axes = axes === 4 ? 1 : axes * 2;
      if (a === 'brush') brush = brush === 8 ? 20 : 8;
      if (a === 'undo') lines.pop();
      if (a.startsWith('paint')) paint = Number(a.slice(5));
    },
    point(x, y, p, ctx) {
      if (p === 'end' || p === 'cancel') return;
      const xy = Math.round(x * 720) + ' ' + Math.round(y * 384);
      if (p === 'start') {
        lines.push({ d: 'M' + xy + 'l.1 0', width: brush, color: palette[paint]! });
        if (lines.length > 160) lines.shift();
      } else if (lines.length) lines.at(-1)!.d += 'L' + xy;
      update(ctx, 'sketch', drawing());
    },
  };
}
