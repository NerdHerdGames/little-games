import { button, type Activity } from '../../core/Activity';
import {
  clamp,
  repeat,
  choices,
  scene,
  shape,
  word,
  sky,
  night,
  meadow,
  undo,
} from '../../ui/creative';
const sheets = [
  ['🐶', '🐱', '🐘', '🐢', '🐞', '🦤'],
  ['🚂', '🚗', '🚜', '🚲', '🛸', '🚁'],
  ['👩‍🚒', '🧑‍🚀', '👷', '👩‍🌾', '🧑‍🎨', '🤸'],
  ['🏠', '🏫', '🏰', '🎪', '🗼', '🛖'],
  ['🌴', '🌻', '🪁', '🌈', '🎈', '💗'],
];
const themes = ['Meadow', 'Sunset', 'Space', 'Sea'];
const sizes = [48, 80, 125];
export function create(): Activity {
  let backdrop = 0,
    sheet = 0,
    stamp = 0,
    size = 1;
  const stickers: string[] = [];
  return {
    render() {
      const ground = [
        meadow(),
        meadow(true),
        night(),
        sky('#6beeff', '#0552a3') +
          repeat(21, (i) =>
            shape(40 * i, 384 - ((i * 137) % 375), 5 + (i % 18), 'none', '#ffffff7a'),
          ),
      ][backdrop]!;
      const tools =
        button('scene', '🌅 ' + themes[backdrop]) +
        button('sheet', ['Animals', 'Vehicles', 'People', 'Buildings', 'Extras'][sheet]!) +
        choices('stamp', sheets[sheet]!, stamp) +
        button('size', ['Small', 'Medium', 'Large'][size]!) +
        undo();
      return scene(ground + stickers.join(''), 'Pick a sticker, then tap to place it.', tools);
    },
    point(x, y, phase, ctx) {
      if (phase !== 'start') return;
      const px = sizes[size]!;
      stickers.push(
        word(
          clamp(x * 720, px / 2, 720 - px / 2),
          clamp(y * 384 + px * 0.34, px * 0.88, 384 - px * 0.1),
          sheets[sheet]![stamp]!,
          px,
        ),
      );
      if (stickers.length > 140) stickers.shift();
      ctx.refresh();
    },
    act(a) {
      if (a === 'scene') backdrop = (backdrop + 1) % themes.length;
      if (a === 'sheet') {
        sheet = (sheet + 1) % sheets.length;
        stamp = 0;
      }
      if (a === 'size') size = (size + 1) % sizes.length;
      if (a.startsWith('stamp')) stamp = Number(a.slice(5));
      if (a === 'undo') stickers.pop();
    },
  };
}
