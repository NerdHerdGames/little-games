import { button, type Activity } from '../../core/Activity';
import { ink, palette, repeat, swatches, scene, shape, star, sky } from '../../ui/creative';
export function create(): Activity {
  let paint = 3;
  const features = ['Eyes', 'Mouth', 'Arms', 'Legs', 'Pattern'];
  const traits = [1, 0, 0, 0, 0];
  return {
    render() {
      const [eyes = 1, mouth = 0, arms = 0, legs = 0, pattern = 0] = traits;
      const paws = repeat(
        2,
        (k) =>
          `<g transform="translate(360) scale(${k ? -1 : 1} 1)" fill="${palette[paint]}" stroke="${ink}" stroke-width="6"><path d="${['M84 200Q202 186 177 100Q224 237 90 232', 'M92 169Q223 118 202 245Q174 164 98 209', 'M92 184Q174 134 194 105Q197 203 104 211'][arms]}"/>${shape([177, 202, 194][arms]!, [100, 245, 105][arms]!, 24, palette[paint]!)}<path d="${['M35 254V344Q119 359 76 302L74 254', 'M25 250L65 339Q153 351 97 313L66 238', 'M21 268Q5 355 64 340Q103 332 80 256'][legs]}"/><path d="M84 118Q130 104 113 35L41 84Z" fill="#ffe285"/></g>`,
      );
      const creature =
        paws +
        shape(360, 179, 124, palette[paint]!, ink, 6) +
        repeat(7, (i) =>
          pattern === 0
            ? ''
            : pattern === 1
              ? shape(275 + i * 28, 123 - 30 * Math.sin(i * 0.53), 10, '#ffffff88', 'none')
              : star(275 + i * 28, 125 - 32 * Math.sin(i * 0.53), 16, '#fff9ba'),
        ) +
        repeat(
          eyes + 1,
          (i) =>
            shape(360 + (i - eyes / 2) * 67, 168, 29, 'white') +
            shape(366 + (i - eyes / 2) * 67, 165, 15, ink) +
            shape(371 + (i - eyes / 2) * 67, 160, 4, 'white', 'none'),
        ) +
        `<path d="${['M314 219Q360 292 406 219Z', 'M315 219Q359 257 405 219', 'M337 227a23 20 0 1 0 46 0a23 20 0 1 0 -46 0'][mouth]}" fill="${mouth === 1 ? 'none' : '#804163'}" stroke="${ink}" stroke-width="6"/>` +
        (mouth === 0 ? '<path d="M334 221l10 17 11-17M368 221l10 17 11-17" fill="white"/>' : '');
      return scene(
        sky('#d7ceff', '#fdf5cb') +
          '<ellipse cx="360" cy="339" rx="165" ry="17" fill="#8764c535"/>' +
          creature,
        'Tap a feature to change your monster.',
        swatches(paint, 6) + features.map((name, i) => button('part' + i, name)).join(''),
        false,
      );
    },
    act(a) {
      if (a.startsWith('paint')) paint = Number(a.slice(5));
      else if (a.startsWith('part')) {
        const i = Number(a.slice(4));
        traits[i] = (traits[i]! + 1) % 3;
      }
    },
  };
}
