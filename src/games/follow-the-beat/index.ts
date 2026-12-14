import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { ink, palette, repeat, choices, scene, shape, word, sky, sound } from '../../ui/creative';
const names = ['Boom', 'Clap', 'Ding'];
const songs = [
  [0, 0, 2],
  [1, 0, 1, 2],
  [0, 2, 2, 1],
  [2, 1, 0, 1, 2],
  [1, 1, 2, 0, 0, 2],
];
export function create(): Activity {
  let demo = -1,
    cursor = 0,
    level = 0,
    elapsed = 0,
    last = -1,
    slow = false,
    prompt = 'Play the rhythm, then echo it.';
  const hit = (i: number, ctx: ActivityContext) => {
    last = i;
    sound(ctx, [40, 66, 81][i]!, 0, [0.33, 0.14, 0.56][i], i === 1 ? 'triangle' : 'sine');
  };
  function play(ctx: ActivityContext) {
    cursor = 0;
    demo = 0;
    elapsed = 0;
    prompt = 'Watch the beat.';
    hit(songs[level]![0]!, ctx);
  }
  return {
    render() {
      const song = songs[level]!;
      return scene(
        sky('#ffdca4', '#ffa796') +
          repeat(song.length, (i) => {
            const x = 360 + (i - (song.length - 1) / 2) * 105,
              j = song[i]!;
            return (
              shape(
                x,
                69,
                42,
                demo === i ? '#fffb97' : i < cursor ? '#bcf9c7' : 'white',
                ink,
                demo === i ? 7 : 3,
              ) + word(x, 78, i < cursor ? '✓' : names[j]!, 23)
            );
          }) +
          repeat(
            3,
            (i) =>
              shape(
                128 + i * 232,
                246,
                99,
                palette[i + 2]!,
                last === i ? '#fff' : ink,
                last === i ? 10 : 4,
              ) +
              word(128 + i * 232, 260, ['🥁', '👏', '🔔'][i]!, 90) +
              word(128 + i * 232, 317, names[i]!, 28),
          ),
        prompt,
        button('demo', '▶ Listen') +
          button('speed', slow ? 'Slow' : 'Steady') +
          button('next', 'New beat') +
          choices('hit', names, last),
      );
    },
    act(a, ctx) {
      if (a === 'demo') play(ctx);
      if (a === 'speed') slow = !slow;
      if (a === 'next') {
        level = (level + 1) % songs.length;
        play(ctx);
      }
      if (a.startsWith('hit') && demo < 0) {
        const i = Number(a.slice(3));
        hit(i, ctx);
        const song = songs[level]!;
        if (cursor === song.length) cursor = 0;
        if (song[cursor] === i) {
          cursor++;
          prompt =
            cursor === song.length ? 'You did it! Play again or pick a new beat.' : 'Keep going!';
        } else prompt = 'Try ' + names[song[cursor]!] + ' next.';
      }
    },
    point(x, y, p, ctx) {
      if (p === 'start' && y > 0.35) {
        this.act('hit' + Math.min(2, Math.floor(x * 3)), ctx);
        ctx.refresh();
      }
    },
    tick(dt, ctx) {
      if (demo < 0) return;
      elapsed += dt;
      const duration = slow ? 1.1 : 0.72;
      if (elapsed > duration * 0.62 && last !== -1) {
        last = -1;
        ctx.refresh();
      }
      if (elapsed < duration) return;
      elapsed -= duration;
      demo++;
      if (demo >= songs[level]!.length) {
        demo = -1;
        last = -1;
        prompt = 'Your turn. Tap the drums in order.';
      } else hit(songs[level]![demo]!, ctx);
      ctx.refresh();
    },
  };
}
