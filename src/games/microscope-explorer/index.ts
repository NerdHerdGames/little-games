import { button, type Activity } from '../../core/Activity';
import { inc } from '../../core/engineering';
import {
  blue,
  disc,
  group,
  ink,
  line,
  panel,
  paper,
  rect,
  row,
  caption,
  repeat,
  options,
  yellow,
  green,
  pink,
  shape,
} from '../../ui/engineering';

const slides = [
  {
    name: 'Leaf',
    color: green,
    clue: 'Tiny green dots help the plant use sunlight.',
    feature: 'Green dots',
  },
  {
    name: 'Butterfly',
    color: '#eddafa',
    clue: 'Tiny scales overlap like tiles on a roof.',
    feature: 'Scales',
  },
  { name: 'Salt', color: '#c4ebfd', clue: 'Salt crystals often grow in cubes.', feature: 'Cubes' },
];
export const detail = (i: number, zoom: number) =>
  zoom === 0
    ? slides[i]!.name
    : zoom === 1
      ? ['Plant cells', 'Wing surface', 'Crystals'][i]!
      : slides[i]!.feature;
function tile(slide: number, i: number) {
  if (slide === 0)
    return (
      rect(-40, -24, 79, 48, '#b6e78e', 12, '#34856b') +
      repeat(9, (k) => disc(Math.cos(k * 0.69) * 27, Math.sin(k * 0.69) * 14, 4, '#0a8356', 'none'))
    );
  if (slide === 1)
    return (
      shape('M-24 -30H24L22 18Q0 38 -22 18Z', [blue, pink, yellow][i % 3]!) +
      line('M-10 -19V13M0 -19V20M10 -19V13', paper, 2)
    );
  return group(
    0,
    0,
    rect(-24, -16, 38, 38, paper, 2) +
      shape('M-24 -16L-9 -29H29L14 -16Z', '#d1edfa') +
      shape('M14 -16L29 -29V10L14 22Z', blue),
    i * 13,
  );
}
function sample(slide: number, zoom: number) {
  if (!zoom) {
    if (slide === 0)
      return (
        shape('M-139 111Q-93 -130 135 -119Q132 124 -139 111Z', '#5bbd71') +
        line('M-143 117L105 -92M-62 -25V48H38M12 -70V-15H83', ink, 5)
      );
    if (slide === 1)
      return (
        [-1, 1]
          .map((side) =>
            group(
              0,
              0,
              disc(side * 65, -32, 68, pink) +
                disc(side * 56, 61, 42, yellow) +
                disc(side * 85, -48, 26, blue),
            ),
          )
          .join('') + rect(-13, -73, 26, 174, ink, 16)
      );
    return repeat(58, (i) =>
      group(80 * Math.sin(i * 2.5) + 18 * Math.cos(i), i * 0.9 - 29, tile(2, i), 0, 0.5),
    );
  }
  const size = slide === 0 ? 80 : 54;
  return group(
    0,
    0,
    repeat(zoom === 1 ? 99 : 25, (i) => {
      const width = zoom === 1 ? 11 : 5;
      return group(
        ((i % width) - Math.floor(width / 2)) * size,
        (Math.floor(i / width) - (zoom === 1 ? 4 : 2)) * (slide === 1 ? 39 : 48),
        tile(slide, i),
      );
    }),
    0,
    zoom === 1 ? 1 : 2.65,
  );
}
export function create(): Activity {
  let slide = 0,
    zoom = 0;
  return {
    act(action, ctx) {
      if (action === 'Zoom') zoom = inc(zoom, 3);
      const idx = slides.findIndex((s) => s.name === action);
      if (idx >= 0) {
        slide = idx;
        zoom = 0;
      }
      ctx.tone(320 + zoom * 100, 0.09);
    },
    render() {
      const obj = slides[slide]!;
      const visual =
        rect(0, 0, 600, 400, '#243e5c') +
        disc(300, 187, 168, paper, '#8ac0dd') +
        `<defs><clipPath id="enLens"><circle cx="300" cy="187" r="157"/></clipPath></defs><g clip-path="url(#enLens)">${disc(300, 187, 160, obj.color)}${group(300, 187, sample(slide, zoom))}</g>` +
        caption(300, 386, detail(slide, zoom), 24, paper);
      return panel(
        zoom === 2 ? obj.clue : 'Pick a sample and zoom closer to discover a detail.',
        visual,
        options(
          slides.map((s) => s.name),
          obj.name,
        ) + row(button('Zoom', zoom === 2 ? 'Zoom out' : 'Zoom in +')),
        'Illustrated microscope slide',
      );
    },
  };
}
