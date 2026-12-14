import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { palette, repeat, choices, scene, update, word, sound } from '../../ui/creative';
const pitches = [72, 69, 67, 64, 62, 60];
const letters = ['C↑', 'A', 'G', 'E', 'D', 'C'];
const voices = ['Piano', 'Chimes', 'Bass'];
const signs = ['●', '◆', '▲'];
function music(ctx: ActivityContext, index: number, voice: number) {
  const midi = pitches[Math.floor(index / 8)]!;
  if (voice === 1) {
    sound(ctx, midi + 12, 0, 0.6);
    sound(ctx, midi + 19, 0, 0.17);
  } else
    sound(
      ctx,
      midi - (voice === 2 ? 12 : 0),
      0,
      voice === 2 ? 0.56 : 0.35,
      voice === 0 ? 'triangle' : 'sine',
    );
}
export function create(): Activity {
  const notes = new Array<number>(48).fill(-1);
  let step = -1,
    playing = false,
    voice = 0,
    seconds = 0,
    tempo = 1;
  function beat(ctx: ActivityContext) {
    step = (step + 1) % 8;
    notes.forEach((v, index) => {
      if (index % 8 === step && v >= 0) music(ctx, index, v);
    });
  }
  const grid = () =>
    repeat(
      6,
      (row) =>
        word(30, row * 64 + 41, letters[row]!, 26, 'white') +
        repeat(8, (col) => {
          const v = notes[row * 8 + col]!,
            x = 60 + col * 82,
            y = row * 64;
          return (
            `<rect x="${x + 4}" y="${y + 4}" width="74" height="56" rx="14" fill="${v < 0 ? (col % 2 ? '#eee8ff' : '#fff') : palette[row]}" stroke="${col === step ? '#ffca3e' : '#42416b'}" stroke-width="${col === step ? 7 : 2}"/>` +
            (v >= 0
              ? word(x + 41, y + 43, signs[v]!, 34)
              : col === step
                ? word(x + 41, y + 42, '•', 36)
                : '')
          );
        }),
    );
  return {
    render() {
      return scene(
        `<path fill="#38345d" d="M0 0H720V384H0Z"/><g class="cr-song">${grid()}</g>`,
        'Tap a square to add a note. Tap again to remove it.',
        button('play', playing ? 'Pause' : '▶ Play', playing) +
          button('tempo', ['Slow', 'Steady', 'Quick'][tempo]!) +
          choices(
            'voice',
            voices.map((v, i) => signs[i] + ' ' + v),
            voice,
          ) +
          button('sample', 'Try a tune') +
          button('clear', 'Clear'),
      );
    },
    act(a, ctx) {
      if (a === 'play') {
        playing = !playing;
        if (playing) {
          seconds = 0;
          beat(ctx);
        }
      }
      if (a === 'tempo') tempo = (tempo + 1) % 3;
      if (a === 'sample') {
        notes.fill(-1);
        [5, 3, 2, 1, 0, 2, 3, 4].forEach((row, i) => {
          notes[row * 8 + i] = i % 2;
        });
        notes[44] = 2;
      }
      if (a === 'clear') {
        notes.fill(-1);
        playing = false;
        step = -1;
      }
      if (a.startsWith('voice')) voice = Number(a.slice(5));
    },
    point(x, y, p, ctx) {
      if (p !== 'start' || x * 720 < 60) return;
      const i = Math.min(5, Math.floor(y * 6)) * 8 + Math.min(7, Math.floor((x * 720 - 60) / 82));
      notes[i] = notes[i] === voice ? -1 : voice;
      if (notes[i] !== -1) music(ctx, i, voice);
      ctx.refresh();
    },
    tick(dt, ctx) {
      if (!playing) return;
      seconds += dt;
      const duration = [0.65, 0.45, 0.32][tempo]!;
      if (seconds >= duration) {
        seconds -= duration;
        beat(ctx);
        update(ctx, 'song', grid());
      }
    },
  };
}
