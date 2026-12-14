import { row, choices, note, panel } from '../../ui/adventureArt';
import { type Activity, button } from '../../core/Activity';

import { continents, places } from '../../ui/adventureAtlas';
const stops: readonly [string, number, number, string][] = [
  ...continents.map(([name, , , , lat, lon]): [string, number, number, string] => [
    name,
    lat,
    lon,
    'Continent',
  ]),
  ['Pacific Ocean', 0, -156, 'Ocean'],
  ['Atlantic Ocean', 12, -36, 'Ocean'],
  ['Indian Ocean', -19, 81, 'Ocean'],
  ['Southern Ocean', -65, 75, 'Ocean'],
  ['Arctic Ocean', 83, 30, 'Ocean'],
  ...places.map(([country, landmark, , lat, lon]): [string, number, number, string] => [
    country,
    lat,
    lon,
    landmark,
  ]),
];
const rad = Math.PI / 180;
export function project(x: number, y: number, latitude: number, longitude: number) {
  const z = Math.sqrt(Math.max(0, 1 - x * x - y * y));
  const a = latitude * rad;
  return [
    Math.asin(Math.min(1, Math.max(-1, y * Math.cos(a) + z * Math.sin(a)))) / rad,
    ((longitude + Math.atan2(x, z * Math.cos(a) - y * Math.sin(a)) / rad + 540) % 360) - 180,
  ] as const;
}
export function create(): Activity {
  let index = 0,
    lat = 47,
    lon = -103,
    dragX = 0,
    dragY = 0,
    shifted = false,
    dirty = true;
  let texture: ImageData | undefined,
    loading = false;
  function turn(x: number, y: number) {
    lat = Math.max(-89, Math.min(89, lat + y));
    lon = ((lon + x + 540) % 360) - 180;
    dirty = true;
    shifted = true;
  }
  return {
    render() {
      dirty = true;
      const [name, , , detail] = stops[index]!;
      return panel(
        `<div class="adv-globe"><canvas width="384" height="384" data-surface aria-label="Drag to turn Earth"></canvas><small>Earth imagery · NASA Earth Observatory</small></div>`,
        note('Drag Earth to spin it. Choose a place to fly there.') +
          choices(
            ['Continents', 'Oceans', 'Countries'],
            'group',
            index < 7 ? 0 : index < 12 ? 1 : 2,
          ) +
          `<div class="adv-paper"><b>${name}</b>${detail}</div>` +
          row(button('prev', '‹ Previous'), button('next', 'Next ›'), button('go', 'Find it')) +
          row(button('west', '↶ West'), button('east', 'East ↷')),
      );
    },
    act(id) {
      if (id === 'east' || id === 'west') return turn(id === 'east' ? 24 : -24, 0);
      if (id.startsWith('group')) index = [0, 7, 12][+id.slice(5)]!;
      if (id === 'next' || id === 'prev') {
        const from = index < 7 ? 0 : index < 12 ? 7 : 12,
          count = index < 7 ? 7 : index < 12 ? 5 : places.length;
        index = from + ((index - from + (id === 'next' ? 1 : count - 1)) % count);
      }
      [, lat, lon] = stops[index]!;
      shifted = false;
      dirty = true;
    },
    point(x, y, phase) {
      if (phase !== 'start') turn((dragX - x) * 172, (y - dragY) * 140);
      dragX = x;
      dragY = y;
    },
    tick(_, ctx) {
      if (!dirty) return;
      const canvas = ctx.root.querySelector('canvas');
      const pen = canvas?.getContext('2d');
      if (!canvas || !pen) return;
      if (!loading) {
        loading = true;
        const image = new Image();
        image.onload = () => {
          const src = document.createElement('canvas');
          src.width = image.width;
          src.height = image.height;
          const p = src.getContext('2d');
          if (!p) return;
          p.drawImage(image, 0, 0);
          texture = p.getImageData(0, 0, image.width, image.height);
          dirty = true;
        };
        image.src = import.meta.env.BASE_URL + 'assets/games/earth-moon-explorer/earth-color.jpg';
      }
      dirty = false;
      if (!texture) return;
      // Orthographic camera rays hit the unit sphere. Rotate to the camera's
      // latitude, then sample the bundled equirectangular image.
      const size = canvas.width,
        half = size / 2;
      const pixels = pen.createImageData(size, size);
      for (let j = 0; j < size; j++)
        for (let i = 0; i < size; i++) {
          const x = (i + 0.5 - half) / half,
            y = (half - j - 0.5) / half,
            d = x * x + y * y;
          if (d > 1) continue;
          const [a, b] = project(x, y, lat, lon);
          const u = Math.floor(((b + 180) / 360) * texture.width),
            v = Math.min(texture.height - 1, Math.floor(((90 - a) / 180) * texture.height));
          const dest = (j * size + i) * 4,
            source = (v * texture.width + u) * 4;
          const light = 0.77 + 0.4 * Math.sqrt(1 - d) + 0.17 * y - 0.12 * x;
          for (let k = 0; k < 3; k++) pixels.data[dest + k] = texture.data[source + k]! * light + 8;
          pixels.data[dest + 3] = 255;
        }
      pen.putImageData(pixels, 0, 0);
      if (!shifted) {
        pen.beginPath();
        pen.arc(half, half, 7, 0, Math.PI * 2);
        pen.fillStyle = '#ffbb31';
        pen.fill();
        pen.strokeStyle = 'white';
        pen.lineWidth = 3;
        pen.stroke();
      }
    },
  };
}
