import { button, type Activity } from '../../core/Activity';
import { palette, repeat, scene, shape, night, undo, angle } from '../../ui/creative';
export function create(): Activity {
  let ocean = 4,
    land = 3,
    rings = 1,
    moons = 1,
    air = 1,
    seed = 1;
  const patches: { x: number; y: number }[] = [];
  return {
    render() {
      const islands =
        repeat(7, (i) => {
          const x = 200 + ((i * 49 + seed * 29) % 270),
            y = 50 + ((i * 101 + seed * 71) % 270);
          const coast = repeat(16, (j) => {
            const a = angle(j, 16),
              r = 22 + (((i * 31 + 13 * seed) * (j + 17)) % 48);
            return (j === 0 ? 'M' : 'L') + (x + r * Math.cos(a)) + ' ' + (y + r * Math.sin(a));
          });
          return `<path d="${coast}Z" fill="${palette[land]}" stroke="#ffffff6b" stroke-width="5"/>`;
        }) + patches.map(({ x, y }) => shape(x, y, 24, palette[land]!, 'none')).join('');
      const ring = repeat(
        rings,
        (i) =>
          `<ellipse cx="360" cy="192" rx="${255 + 21 * i}" ry="${39 + 11 * i}" transform="rotate(-15 360 192)" fill="none" stroke="${['#fff5c3', '#ffae89', '#a0e0f1'][i]}" stroke-width="13"/>`,
      );
      const planet =
        night() +
        `<defs>
 <clipPath id="planet"><circle cx="360" cy="192" r="142"/></clipPath>
 <clipPath id="front"><path d="M0 288L720 96V384H0Z"/></clipPath>
 <radialGradient id="halo" cx="30%" cy="22%" r="80%"><stop stop-color="#fff" stop-opacity=".45"/><stop offset=".5" stop-opacity="0"/><stop offset="1" stop-opacity=".37"/></radialGradient></defs>` +
        ring +
        shape(360, 192, 142, palette[ocean]!, ['none', '#cffff6', '#fa9ed2', '#fbe3a9'][air], 15) +
        `<g clip-path="url(#planet)">${islands}${shape(360, 192, 142, 'url(#halo)', 'none')}</g><g clip-path="url(#front)">${ring}</g>` +
        repeat(moons, (i) => {
          const x = [90, 600, 169, 529][i]!,
            y = [90, 289, 298, 62][i]!;
          return (
            shape(x, y, 38, '#d7d2da') +
            shape(x - 14, y + 4, 11, '#a29aad', 'none') +
            shape(x + 14, y - 17, 7, '#b9b3b9', 'none')
          );
        });
      return scene(
        planet,
        'Tap the planet to grow islands. Try new colors and moons.',
        button('sea', 'Oceans') +
          button('land', 'Land') +
          button('seed', 'New coast') +
          button('air', 'Atmosphere') +
          button('rings', 'Rings ' + rings) +
          button('moons', 'Moons ' + moons) +
          undo(),
      );
    },
    act(a) {
      if (a === 'sea') ocean = (ocean + 1) % 7;
      if (a === 'land') land = (land + 1) % 7;
      if (a === 'seed') {
        seed++;
        patches.splice(0);
      }
      if (a === 'air') air = (air + 1) % 4;
      if (a === 'rings') rings = (rings + 1) % 4;
      if (a === 'moons') moons = (moons + 1) % 5;
      if (a === 'undo') patches.pop();
    },
    point(x, y, p, ctx) {
      if (p !== 'start' || Math.hypot(x * 720 - 360, y * 384 - 192) > 142) return;
      patches.push({ x: x * 720, y: y * 384 });
      if (patches.length > 80) patches.shift();
      ctx.refresh();
    },
  };
}
