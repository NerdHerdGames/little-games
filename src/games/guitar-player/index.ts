import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { ink, palette, repeat, choices, scene, shape, word, sky, sound } from '../../ui/creative';
const chords = [
  [40, 45, 50, 55, 59, 64],
  [43, 47, 50, 55, 59, 67],
  [40, 48, 52, 55, 60, 64],
  [40, 45, 52, 57, 60, 64],
  [42, 45, 50, 57, 62, 66],
  [40, 47, 52, 55, 59, 64],
];
const labels = ['Open', 'G', 'C', 'Am', 'D', 'Em'];
export function create(): Activity {
  let chord = 0,
    previous = -1,
    active = -1;
  function pluck(i: number, ctx: ActivityContext, delay = 0) {
    const pitch = chords[chord]![i]!;
    sound(ctx, pitch, delay, 0.98, 'triangle');
    sound(ctx, pitch + 12, delay, 0.19);
    active = i;
  }
  return {
    render() {
      return scene(
        sky('#ffce72', '#bf6441') +
          shape(225, 192, 170, '#fcefc5') +
          shape(225, 192, 156, '#903a34') +
          shape(225, 192, 148, '#252334') +
          `<path fill="#77504a" stroke="${ink}" stroke-width="4" d="M425 0H720V384H425Z"/>` +
          repeat(4, (i) => `<path stroke="#fad697" stroke-width="6" d="M${434 + i * 75} 0v384"/>`) +
          repeat(6, (i) => {
            const y = 32 + 64 * i,
              fret = chords[chord]![i]! - chords[0]![i]!;
            return (
              `<path stroke="${ink}" stroke-width="${12 - i}" d="M0 ${y}H720"/><path stroke="${active === i ? '#ffe929' : '#fff9dd'}" stroke-width="${9 - i}" d="M0 ${y}H720"/>` +
              shape(40, y, 22, active === i ? '#ffe929' : '#fff') +
              word(40, y + 8, ['E', 'A', 'D', 'G', 'B', 'E'][i]!) +
              (fret
                ? shape(470 + (fret - 1) * 75, y, 21, palette[i]!) +
                  word(470 + (fret - 1) * 75, y + 8, String(fret))
                : '')
            );
          }),
        'Sweep across the strings or tap Strum.',
        choices('chord', labels, chord) + button('strum', '↓ Strum') + button('up', '↑ Strum'),
      );
    },
    act(a, ctx) {
      if (a.startsWith('chord')) {
        chord = Number(a.slice(5));
        active = -1;
      } else if (a === 'strum' || a === 'up')
        for (let i = 0; i < 6; i++) pluck(a === 'up' ? 5 - i : i, ctx, i * 0.048);
    },
    point(_x, y, p, ctx) {
      const i = Math.min(5, Math.floor(y * 6));
      if (p === 'end') {
        previous = -1;
        return;
      }
      if (p === 'start' || previous < 0) pluck(i, ctx);
      else if (i !== previous) {
        const d = Math.sign(i - previous);
        for (let k = previous + d; k !== i + d; k += d)
          pluck(k, ctx, Math.abs(k - previous) * 0.015);
      }
      previous = i;
      ctx.refresh();
    },
  };
}
