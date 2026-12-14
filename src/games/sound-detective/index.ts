import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { ink, repeat, scene, shape, word, star, sky, sound } from '../../ui/creative';
const clues = [
  ['🐦', 'Bird', 'I sing in trees.', [83, 88, 84, 91], 0.12],
  ['🚂', 'Train', 'I travel along tracks.', [56, 56, 56, 56], 0.31],
  ['🎹', 'Piano', 'I have black and white keys.', [60, 64, 67, 72], 0.23],
  ['🚪', 'Doorbell', 'I ring when a visitor arrives.', [76, 72], 0.55],
  ['🚲', 'Bicycle', 'I have two wheels and pedals.', [95, 95, 95], 0.19],
  ['🐸', 'Frog', 'I hop beside ponds.', [49, 46, 49, 46], 0.15],
  ['🥁', 'Drum', 'Tap my round head with sticks.', [38, 38, 45, 38], 0.2],
  ['⏰', 'Clock', 'My hands tell the time.', [75, 65, 75, 65], 0.42],
] as const;
export function create(): Activity {
  let index = 0,
    hint = false,
    solved = false;
  const play = (ctx: ActivityContext) => {
    const [, , , notes, rate] = clues[index]!;
    notes.forEach((midi, i) => {
      sound(
        ctx,
        midi,
        i * rate,
        index === 7 ? 0.06 : index === 3 ? 0.74 : rate * 0.95,
        index === 0 || index === 3 ? 'sine' : 'triangle',
      );
      if (index === 1) sound(ctx, midi + 7, i * rate, rate);
      if (index === 5 || index === 0) sound(ctx, midi + 3, i * rate + 0.04, 0.07);
    });
  };
  return {
    render(ctx) {
      const [symbol, label, clue] = clues[index]!;
      return scene(
        sky('#c3f7e4', '#a8d0ff') +
          repeat(14, (i) => star(42 + i * 59, 36 + ((i * 53) % 310), 19, '#fff')) +
          `<path d="M430 215l91 76" stroke="${ink}" stroke-width="36"/>` +
          shape(351, 154, 110, '#fff', ink, 12) +
          word(351, 190, solved ? symbol : '♫', 110) +
          word(
            360,
            348,
            solved ? label + '!' : hint || ctx.muted ? clue : 'What can you hear?',
            30,
          ),
        solved ? 'Found it! Try another sound.' : 'Listen or use the clue. Choose a picture.',
        button('play', '▶ Listen') +
          button('hint', 'Clue', hint) +
          repeat(4, (i) => {
            const j = Math.floor(index / 4) * 4 + i;
            return button('guess' + j, clues[j]![0] + ' ' + clues[j]![1], solved && j === index);
          }) +
          button('next', 'Next sound'),
        false,
      );
    },
    act(a, ctx) {
      if (a === 'play') play(ctx);
      if (a === 'hint') hint = !hint;
      if (a === 'next') {
        index = (index + 3) % clues.length;
        solved = false;
        hint = false;
        play(ctx);
      }
      if (a.startsWith('guess')) {
        if (Number(a.slice(5)) === index) {
          solved = true;
          play(ctx);
        } else hint = true;
      }
    },
  };
}
