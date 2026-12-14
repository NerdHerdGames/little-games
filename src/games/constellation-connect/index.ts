import { button, type Activity } from '../../core/Activity';
import { ink, choices, scene, shape, word, star, night, face, sound } from '../../ui/creative';
interface Picture {
  name: string;
  story: string;
  points: [number, number][];
  detail: string;
}
const pictures: Picture[] = [
  {
    name: 'Kite',
    story: 'A kite carried moonlight to a sleepy town.',
    points: [
      [355, 54],
      [495, 132],
      [367, 237],
      [218, 127],
      [317, 317],
      [447, 329],
    ],
    detail:
      '<path d="M218 127L355 54L495 132L367 237Z" fill="#77eff977"/><path d="M355 54L367 237M218 127L495 132"/>',
  },
  {
    name: 'Boat',
    story: 'A boat sailed through the stars to find the dawn.',
    points: [
      [128, 213],
      [558, 213],
      [462, 326],
      [239, 326],
      [348, 213],
      [348, 45],
      [512, 148],
    ],
    detail:
      '<path d="M128 213H558L462 326H239Z" fill="#f5947788"/><path d="M348 45L512 148H348Z" fill="#ffe582aa"/>',
  },
  {
    name: 'Cat',
    story: 'A cat watched over all the little lights.',
    points: [
      [190, 57],
      [300, 133],
      [421, 133],
      [528, 57],
      [502, 251],
      [360, 342],
      [216, 251],
    ],
    detail:
      '<path d="M190 57L300 133H421L528 57L502 251L360 342L216 251Z" fill="#ffcc8588"/>' +
      face(360, 214, 2.5),
  },
];
export function create(): Activity {
  let index = 0,
    done = 0;
  return {
    render() {
      const { story, points, detail } = pictures[index]!;
      const finished = done === points.length;
      return scene(
        night() +
          `<g stroke="#f9f3b2" fill="none" stroke-width="5">${
            finished
              ? detail
              : `<polyline points="${points
                  .slice(0, done)
                  .map((p) => p.join(','))
                  .join(' ')}"/>`
          }</g>` +
          points
            .map(([x, y], i) =>
              i < done
                ? star(x, y, finished ? 12 : 26, '#fff7a3')
                : shape(
                    x,
                    y,
                    33,
                    i === done ? '#ffdc7d' : 'white',
                    i === done ? '#93eeff' : ink,
                    i === done ? 7 : 3,
                  ) + word(x, y + 10, String(i + 1), 31),
            )
            .join(''),
        finished ? story : 'Connect the numbered stars in this make-believe sky.',
        choices(
          'sky',
          pictures.map((p) => p.name),
          index,
        ) + button('again', 'Start again'),
        !finished,
      );
    },
    act(a) {
      if (a.startsWith('sky')) index = Number(a.slice(3));
      done = 0;
    },
    point(x, y, p, ctx) {
      const next = pictures[index]!.points[done];
      if (!next || p === 'end') return;
      if (Math.hypot(next[0] - x * 720, next[1] - y * 384) < 45) {
        sound(ctx, 60 + 2 * done);
        done++;
        ctx.refresh();
      }
    },
  };
}
