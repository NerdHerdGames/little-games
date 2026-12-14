import { type Activity, board, button, canvas, dots, glyph, scene, tag } from '../../ui/discovery';
const phases = [
  ['🌱', 'Plant a seed', 'A tiny seed is ready to sprout.'],
  ['🪴', 'Water', 'The first leaves appear.'],
  ['🌿', 'Give sunshine', 'Big green leaves make a home.'],
  ['🥚', 'Look for an egg', 'A butterfly laid an egg under a leaf.'],
  ['🐛', 'Watch it hatch', 'A tiny caterpillar hatches.'],
  ['🐛', 'Feed a leaf', 'The caterpillar eats and grows.'],
  ['🟢', 'Watch it change', 'Inside its chrysalis, a butterfly is forming.'],
  ['🦋', 'Welcome the butterfly', 'A butterfly unfolds its wings!'],
] as const;
export function create(): Activity {
  let step = 0;
  return {
    render() {
      const [symbol, , message] = phases[step]!;
      const leaf = step > 2 ? glyph(339, 221, '🌿', 245) : '';
      const chrysalis =
        step === 6
          ? '<path d="M392 106q-39 49 -11 97q54 -9 31 -90Z" fill="#9ee26c" stroke="#275345" stroke-width="6"/><path d="M387 131l26 12m-33 11 31 8m-36 12 23 7" stroke="#428a4d" stroke-width="4"/>'
          : '';
      const butterfly =
        step === 6
          ? chrysalis
          : glyph(
              step > 2 ? 412 : 354,
              step > 2 ? 135 : 195,
              symbol,
              [90, 130, 210, 48, 69, 114, 69, 182][step]!,
            );
      return board(
        message,
        canvas(
          scene('spring') +
            leaf +
            butterfly +
            tag(
              360,
              315,
              [
                'Seed',
                'Sprout',
                'Host plant',
                'Egg',
                'Caterpillar',
                'Caterpillar',
                'Chrysalis',
                'Butterfly',
              ][step]!,
              256,
            ),
          'Butterfly life cycle',
        ),
        button('grow', phases[step + 1]?.[1] ?? 'Grow another') +
          (step ? button('back', '← Look back') : ''),
        dots(phases.length, step + 1),
      );
    },
    act(action, ctx) {
      if (action === 'grow') {
        step = (step + 1) % phases.length;
        ctx.tone(330 + step * 54);
      }
      if (action === 'back') step = Math.max(0, step - 1);
    },
  };
}
