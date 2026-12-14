import { button, type Activity } from '../../core/Activity';
import {
  blue,
  disc,
  ink,
  line,
  motion,
  panel,
  paper,
  rect,
  row,
  shape,
  caption,
  repeat,
  options,
} from '../../ui/engineering';

const specimens = [
  {
    name: 'Cork',
    floats: true,
    body: rect(-35, -31, 70, 62, '#f8cd8e', 12) + line('M-25 -6h18M7 16h18M12 -15h9', '#965f3d', 4),
  },
  {
    name: 'Rock',
    floats: false,
    body:
      shape('M-42 12L-25 -22L5 -30L32 -14L40 18L18 31H-24Z', '#859aae') +
      line('M-18 -10L2 -19', paper, 5),
  },
  {
    name: 'Ice',
    floats: true,
    body: rect(-35, -35, 70, 70, '#c6f3ff', 12) + line('M-20 0V-18H4', paper, 6),
  },
  {
    name: 'Steel nut',
    floats: false,
    body: shape('M-38 0L-19 -31H19L38 0L19 31H-19Z', '#9ab4c8') + disc(0, 0, 15, blue),
  },
  {
    name: 'Pine wood',
    floats: true,
    body:
      rect(-58, -28, 116, 56, '#e3a66b') +
      disc(20, 2, 13, '#ffedc8') +
      line('M-46 -12H-6M-46 8H-13', '#965f3d', 5),
  },
  {
    name: 'Glass marble',
    floats: false,
    body:
      disc(0, 0, 33, '#94e7d9') +
      line('M-15 -9Q0 14 21 11', '#087f9f', 11) +
      disc(-9, -16, 7, paper, 'none'),
  },
];
export function result(object: string) {
  return specimens.find((o) => o.name === object)?.floats ? 'Float' : 'Sink';
}
export function create(): Activity {
  let current = specimens[0]!,
    guess = '';
  const tested = new Set<string>();
  return {
    act(action, ctx) {
      if (action === 'Sink' || action === 'Float') {
        guess = action;
        tested.add(current.name);
        ctx.tone(current.floats ? 540 : 300);
      } else {
        current = specimens.find((s) => s.name === action) ?? current;
        guess = '';
      }
    },
    render(ctx) {
      const note = !guess
        ? 'Choose an object. Will it sink or float in fresh water?'
        : `${guess === result(current.name) ? 'You predicted it!' : 'Look closely!'} ${current.name} ${current.floats ? 'floats on the water.' : 'sinks to the bottom.'}`;
      const end = !guess ? 90 : current.name === 'Ice' ? 198 : current.floats ? 174 : 316;
      const art =
        rect(0, 0, 600, 400, '#d7f4f7', 0) +
        rect(50, 64, 500, 300, paper, 18) +
        rect(55, 174, 490, 181, blue, 0, 'none') +
        repeat(10, (i) =>
          disc(90 + i * 45, 216 + ((i * 67) % 105), 6 + (i % 5), 'none', '#b7f2fb'),
        ) +
        motion(current.body, `M300 90L300 ${end}`, 1.05, ctx.reducedMotion) +
        line('M55 174H545', ink, 3, '8 6') +
        caption(300, 36, current.name, 26) +
        caption(300, 392, `${tested.size} of 6 tried`, 20);
      return panel(
        note,
        art,
        options(
          specimens.map((s) => s.name),
          current.name,
        ) + row(button('Sink', 'Sink ↓') + button('Float', 'Float ↑')),
        'Fresh water tank',
      );
    },
  };
}
