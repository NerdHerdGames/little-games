import { button, type Activity } from '../../core/Activity';
import { clamp } from '../../core/engineering';
import {
  row,
  group,
  rect,
  blue,
  pink,
  panel,
  line,
  ink,
  caption,
  paper,
  wheel,
  yellow,
  motion,
  repeat,
} from '../../ui/engineering';

export function pull(start: number, same: boolean, strength: number) {
  // One pulse. Large gaps produce a smaller movement.
  const gap = Math.max(0, start - 250);
  return Math.round(clamp(start + ((same ? 1 : -1) * strength * 88) / (1 + gap / 130), 250, 513));
}
function magnet(leftNorth: boolean) {
  return (
    rect(-72, -26, 144, 52, paper) +
    [-1, 1]
      .map((side) => {
        const north = side < 0 === leftNorth;
        return (
          rect((69 * side) / 2 - 34, -23, 68, 46, north ? pink : blue, 4, 'none') +
          caption(34 * side, 10, north ? 'N' : 'S', 30)
        );
      })
      .join('')
  );
}
export function create(): Activity {
  let start = 378,
    finish = 378,
    fixed = true,
    moving = true,
    strength = 1,
    ran = false;
  return {
    act(action, ctx) {
      ran = action === 'Release';
      if (action === 'Left') fixed = !fixed;
      if (action === 'Right') moving = !moving;
      if (action === 'Power') strength = (strength % 3) + 1;
      if (action === 'Near') finish = clamp(finish - 55, 250, 513);
      if (action === 'Far') finish = clamp(finish + 55, 250, 513);
      start = finish;
      if (ran) {
        finish = pull(start, fixed !== moving, strength);
        ctx.tone(finish > start ? 620 : 420);
      }
    },
    render(ctx) {
      const repel = fixed !== moving;
      const cart =
        magnet(moving) +
        rect(-78, 26, 156, 13, yellow) +
        group(-45, 50, wheel(15)) +
        group(45, 50, wheel(15));
      const art =
        rect(0, 0, 600, 400, '#e4f7ff', 0) +
        line('M0 289H600', ink, 10) +
        repeat(20, (i) => line(`M${i * 30} 313v${i % 2 ? 10 : 20}`, ink, 3)) +
        group(94, 198, magnet(fixed) + rect(-78, 26, 156, 58, '#889bb9')) +
        caption(94, 135, 'Fixed') +
        caption(450, 135, 'Rolling cart') +
        motion(cart, `M${start} 198L${finish} 198`, 0.68, ctx.reducedMotion) +
        caption(300, 57, repel ? 'Same poles push apart' : 'Opposite poles pull together', 28) +
        caption(300, 374, `Power ${strength} of 3`);
      const note = !ran
        ? 'Flip either magnet. Which way will the cart move?'
        : finish === start
          ? 'At the end! Flip one magnet and try again.'
          : repel
            ? 'They repel. Move closer for a bigger push.'
            : 'They attract. Try a stronger pull!';
      return panel(
        note,
        art,
        row(button('Left', 'Flip fixed') + button('Right', 'Flip cart')) +
          row(button('Near', 'Closer') + button('Far', 'Farther')) +
          row(button('Power', 'Power ' + strength)) +
          row(button('Release', 'Release cart')),
        'Two bar magnets on a track',
      );
    },
  };
}
