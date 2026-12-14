import { button, type Activity } from '../../core/Activity';
import { palette, repeat, swatches, scene, update, shape, undo } from '../../ui/creative';
const stencils = [
  '',
  '01100110' + '11111111' + '01111110' + '00111100' + '00011000',
  '00111100' + '01111110' + '11011011' + '00111100' + '01000010',
  '00011000' + '00111100' + '01111110' + '00111100' + '11111111',
];
export function create(): Activity {
  let brush = 0,
    guide = 0;
  const pixels = new Array<number>(40).fill(-1);
  const history: number[][] = [];
  const mural = () =>
    repeat(40, (i) => {
      const color = pixels[i]!,
        hint = stencils[guide]![i] === '1';
      return (
        `<rect x="${72 + (i % 8) * 72}" y="${12 + Math.floor(i / 8) * 72}" width="72" height="72" rx="6" stroke="#b6c5db" stroke-width="2" fill="${color >= 0 ? palette[color] : hint ? '#cfe1ee' : '#fff'}"/>` +
        (hint && color < 0
          ? shape(108 + (i % 8) * 72, 48 + Math.floor(i / 8) * 72, 6, '#748898', 'none')
          : '')
      );
    });
  return {
    render() {
      return scene(
        `<g class="cr-pixels">${mural()}</g>`,
        guide ? 'Paint the dots or add your own details.' : 'Tap or sweep across the squares.',
        swatches(brush, 8) +
          button('erase', 'Eraser', brush < 0) +
          button('guide', ['Free', 'Heart', 'Robot', 'Tree'][guide]!) +
          undo(),
      );
    },
    act(a) {
      if (a === 'guide') guide = (guide + 1) % 4;
      if (a === 'erase') brush = -1;
      if (a === 'undo' && history.length) pixels.splice(0, 40, ...history.pop()!);
      if (a.startsWith('paint')) brush = Number(a.slice(5));
    },
    point(x, y, p, ctx) {
      if (p === 'end') return;
      if (p === 'start') {
        history.push([...pixels]);
        if (history.length > 60) history.shift();
      }
      const i = Math.floor((x * 720 - 72) / 72),
        j = Math.floor((y * 384 - 12) / 72);
      if (i < 0 || j < 0 || i >= 8 || j >= 5) return;
      pixels[j * 8 + i] = brush;
      update(ctx, 'pixels', mural());
    },
  };
}
