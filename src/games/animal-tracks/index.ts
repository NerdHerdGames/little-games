import {
  type Activity,
  at,
  board,
  button,
  canvas,
  dots,
  glyph,
  pickIndex,
  repeat,
  scene,
  shuffle,
  sky,
  tag,
} from '../../ui/discovery';
const tracks = [
  [
    '🦆 Duck',
    'Three toes fan out, with webbing between.',
    '<path d="M0 23L-31 -17L-9 -9L0 -32L9 -9L31 -17Z"/>',
  ],
  [
    '🦌 Deer',
    'Two long halves form a hoof print.',
    '<ellipse rx="12" ry="30" transform="translate(-14 0) rotate(12)"/><ellipse rx="12" ry="30" transform="translate(14 0) rotate(-12)"/>',
  ],
  [
    '🐕 Dog',
    'A paw pad, four toes and little claw marks.',
    '<ellipse cy="13" rx="23" ry="17"/>' +
      repeat(
        4,
        (i) =>
          `<ellipse rx="7" ry="10" cx="${i * 17 - 25}" cy="${i === 0 || i === 3 ? -7 : -20}"/><circle r="2.5" cx="${i * 17 - 25}" cy="${i === 0 || i === 3 ? -20 : -33}"/>`,
      ),
  ],
  [
    '🐔 Hen',
    'Thin, separate toes and a small back toe.',
    '<path d="M0 29V-37M-35 -23L0 10L35 -23" stroke="#764f3e" stroke-width="7" fill="none" stroke-linecap="round"/>',
  ],
  [
    '🐻 Bear',
    'Five toes above a broad, long pad.',
    '<ellipse cy="13" rx="26" ry="21"/>' +
      repeat(5, (i) => `<circle cx="${i * 13 - 26}" cy="${-12 - 12 * Math.sin(i * 0.8)}" r="6"/>`),
  ],
] as const;
const trail = [
  [104, 255],
  [256, 129],
  [400, 211],
  [569, 96],
];
export function create(): Activity {
  let track = 0,
    step = 0,
    hint = false;
  const order = shuffle(tracks);
  function advance() {
    if (step < trail.length) step++;
  }
  return {
    render() {
      const [animal, clue, path] = order[track]!,
        finished = step > trail.length;
      const art = finished
        ? scene() + glyph(360, 172, animal.split(' ')[0]!, 210) + tag(360, 306, animal)
        : sky('#ffefba', '#efbb74') +
          `<path d="M104 255L256 129L400 211L569 96" stroke="#b35d30" stroke-width="5" stroke-dasharray="10 14" fill="none"/>` +
          trail
            .map(([x, y], i) =>
              at(
                x!,
                y!,
                `<circle r="59" fill="${i <= step ? '#fffdf2' : '#ffdb9f'}" stroke="${i === step ? '#097372' : '#bd915e'}" stroke-width="6"/><g fill="#764f3e">${i <= step ? path : ''}</g>` +
                  tag(0, 68, i < step ? '✓' : String(i + 1), 52),
              ),
            )
            .join('');
      const controls = finished
        ? button('next', 'Next trail')
        : step === trail.length
          ? tracks.map(([name], i) => button('guess' + i, name)).join('')
          : button('step', 'Follow print ' + (step + 1));
      return board(
        finished
          ? animal + ' • ' + clue
          : step < trail.length
            ? 'Follow the prints in order.'
            : hint
              ? clue
              : 'Who made these prints?',
        canvas(art, 'Animal trail', true),
        controls + (!finished && step === trail.length ? button('hint', 'Clue') : ''),
        dots(tracks.length, track + Number(finished)),
      );
    },
    act(action, ctx) {
      if (action === 'step') advance();
      if (action === 'hint') hint = true;
      if (step === trail.length && action.startsWith('guess')) {
        if (tracks[pickIndex(action, 'guess')] === order[track]) {
          step++;
          ctx.tone(620);
        } else hint = true;
      }
      if (action === 'next') {
        track = (track + 1) % tracks.length;
        step = 0;
        hint = false;
      }
    },
    point(x, y, phase, ctx) {
      const target = trail[step];
      if (
        phase === 'start' &&
        target &&
        Math.hypot(x * 720 - target[0]!, y * 360 - target[1]!) < 85
      ) {
        advance();
        ctx.refresh();
      }
    },
  };
}
