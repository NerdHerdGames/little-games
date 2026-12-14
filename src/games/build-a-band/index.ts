import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { ink, palette, scene, update, shape, word, sky, sound } from '../../ui/creative';
const performers = ['🐻', '🐱', '🐰', '🐼', '🦊', '🐯'];
const instruments = ['🥁 Drum', '🎹 Keys', '🎺 Horn', '🪇 Bell'];
const patterns = ['● · ● ·', '● ● · ●', '· ● · ●', '● · · ·'];
export function create(): Activity {
  const band = [0, 1, 2].map((i) => ({ animal: i, instrument: i, rhythm: i }));
  let selected = 0,
    step = -1,
    playing = false,
    seconds = 0;
  const play = (ctx: ActivityContext) => {
    step = (step + 1) % 8;
    band.forEach((artist, i) => {
      if (patterns[artist.rhythm]!.replaceAll(' ', '')[step % 4] !== '●') return;
      const pitch = [60, 64, 67, 69, 67, 64, 62, 64][step]! + i * 3;
      if (artist.instrument === 0) {
        sound(ctx, 38, 0, 0.2);
        sound(ctx, 50, 0, 0.08);
      } else if (artist.instrument === 1) sound(ctx, pitch, 0, 0.4, 'triangle');
      else if (artist.instrument === 2) {
        sound(ctx, pitch - 12, 0, 0.47, 'triangle');
        sound(ctx, pitch, 0, 0.24);
      } else sound(ctx, pitch + 12, 0, 0.24);
    });
  };
  const show = () =>
    band
      .map(({ animal, instrument, rhythm }, i) => {
        const x = 129 + i * 231,
          on = playing && patterns[rhythm]!.replaceAll(' ', '')[step % 4] === '●';
        return (
          `<path d="M${x - 28} 0h56l75 296h-206Z" fill="#ffeb99" opacity="${on ? 0.52 : 0.12}"/>` +
          shape(
            x,
            155,
            93,
            palette[2 + i * 2]!,
            i === selected ? '#fff' : ink,
            i === selected ? 9 : 4,
          ) +
          word(x, 188, performers[animal]!, 117) +
          word(x, 266, instruments[instrument]!.split(' ')[0]!, 76) +
          word(x, 344, patterns[rhythm]!, 30, 'white') +
          (on ? word(x + 82, 76, '♫', 50, 'white') : '')
        );
      })
      .join('');
  return {
    render() {
      return scene(
        sky('#282640', '#92528f') + `<g class="cr-band">${show()}</g>`,
        'Tap a musician, then change their part.',
        button('play', playing ? 'Pause' : '▶ Perform', playing) +
          button('animal', 'Swap friend') +
          button('instrument', instruments[band[selected]!.instrument]!) +
          button('pattern', 'Rhythm ' + (band[selected]!.rhythm + 1)),
        true,
        '<p>● plays &nbsp; · rests</p>',
      );
    },
    act(a, ctx) {
      const member = band[selected]!;
      if (a === 'play') {
        playing = !playing;
        if (playing) {
          seconds = 0;
          play(ctx);
        }
      }
      if (a === 'animal') member.animal = (member.animal + 1) % performers.length;
      if (a === 'instrument') member.instrument = (member.instrument + 1) % instruments.length;
      if (a === 'pattern') member.rhythm = (member.rhythm + 1) % patterns.length;
    },
    point(x, _y, p, ctx) {
      if (p === 'start') {
        selected = Math.min(2, Math.floor(x * 3));
        ctx.refresh();
      }
    },
    tick(dt, ctx) {
      if (!playing) return;
      seconds += dt;
      if (seconds >= 0.46) {
        seconds -= 0.46;
        play(ctx);
        update(ctx, 'band', show());
      }
    },
  };
}
