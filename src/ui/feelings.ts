import { LetterSpeech } from '../accessibility/LetterSpeech';
import { button, type ActivityContext } from '../core/Activity';

export const feelings = [
  'Happy',
  'Sad',
  'Angry',
  'Surprised',
  'Worried',
  'Calm',
  'Excited',
  'Tired',
] as const;
export type Feeling = (typeof feelings)[number];
export const friends = ['Bear', 'Bunny', 'Fox', 'Kitten'] as const;
export type Friend = (typeof friends)[number];

const ink = '#302741';
const palette = {
  Bear: ['#dc9453', '#ffc889', '#fff0cd'],
  Bunny: ['#f8e6eb', '#ffabb3', '#fffaf4'],
  Fox: ['#fa8440', '#783e46', '#fff3da'],
  Kitten: ['#9a9edb', '#ffb1ac', '#f1ecff'],
} as const;

function ears(friend: Friend) {
  const [fur, inner] = palette[friend];
  const ear =
    friend === 'Bear'
      ? `<circle cx="53" cy="-43" r="26" fill="${fur}"/><circle cx="53" cy="-43" r="14" fill="${inner}" stroke="none"/>`
      : friend === 'Bunny'
        ? `<g transform="rotate(17 34 -45)"><rect x="13" y="-115" width="40" height="91" rx="20" fill="${fur}"/><rect x="24" y="-101" width="18" height="63" rx="9" stroke="none" fill="${inner}"/></g>`
        : `<path d="M21 -46Q64 -90 72 -77Q79 -67 69 -13" fill="${fur}"/><path d="M38 -43L63 -65L61 -29Z" fill="${inner}" stroke="none"/>`;
  return ear + '<g transform="scale(-1 1)">' + ear + '</g>';
}

export const clues: Record<Feeling, string> = {
  Happy: 'A smile curves up.',
  Sad: 'A frown and a tear.',
  Angry: 'The eyebrows point down in the middle.',
  Surprised: 'Round eyes and an O-shaped mouth.',
  Worried: 'The eyebrows lift in the middle.',
  Calm: 'Closed eyes and a little smile.',
  Excited: 'Eyes like rainbows and a big grin.',
  Tired: 'Droopy eyes and a yawn.',
};
function expression(mood: Feeling | undefined) {
  const dot = (size: number) =>
    `<ellipse cx="30" cy="1" rx="${size}" ry="${size + 2}" fill="${ink}" stroke="none"/><circle cx="27" cy="-3" r="3" fill="white" stroke="none"/>`;
  const line = (d: string) => `<path d="${d}" fill="none"/>`;
  const eye =
    mood === 'Calm'
      ? line('M18 1Q29 13 42 1')
      : mood === 'Excited'
        ? line('M18 6Q30 -14 42 6')
        : mood === 'Tired'
          ? line('M18 3Q30 11 42 3M21 15L36 15')
          : mood === 'Surprised'
            ? '<circle cx="30" r="17" fill="#fff" stroke-width="3"/>' + dot(9)
            : dot(8);
  const eyebrow =
    mood === 'Angry'
      ? 'M13 -12L44 -24'
      : mood === 'Worried' || mood === 'Sad'
        ? 'M15 -25Q23 -15 40 -16'
        : mood === 'Surprised'
          ? 'M18 -24Q28 -36 41 -26'
          : mood === 'Excited'
            ? 'M17 -15Q29 -27 41 -17'
            : 'M19 -17Q27 -22 38 -18';
  const side =
    eye +
    line(eyebrow) +
    '<ellipse cx="48" cy="21" rx="12" ry="7" fill="#ff8085" opacity=".62" stroke="none"/>';
  const mouth = {
    Happy: line('M-21 26Q0 51 21 26'),
    Sad:
      line('M-17 39Q0 19 17 39') +
      '<path d="M-40 12Q-59 39 -40 39Q-21 39 -40 12" stroke-width="3" fill="#76def9"/>',
    Angry: line('M-19 37L-10 28H10L19 37'),
    Worried: line('M-17 35Q-10 23 0 33T17 30'),
    Calm: line('M-13 28Q0 40 13 28'),
    Excited:
      '<path d="M-24 23Q-17 65 17 45Q23 38 24 23Z" fill="#582f4a"/><path d="M-13 42Q0 32 15 42Q1 54 -13 42" fill="#ff909c" stroke="none"/>',
    Tired: '<ellipse cy="34" rx="10" ry="15" fill="#79415b"/>',
    Surprised: '<circle cy="35" r="12" fill="#79415b"/>',
  };
  return (
    side +
    '<g transform="scale(-1 1)">' +
    side +
    '</g><path d="M-7 12Q0 9 7 12L0 17Z" fill="' +
    ink +
    '"/>' +
    (mood ? mouth[mood] : line('M-9 31H9'))
  );
}

// Draw around the origin so the same face works on buttons and inside the stories.
export function face(friend: Friend, feeling?: Feeling) {
  const [fur, , cream] = palette[friend];
  const cheeks =
    friend === 'Fox'
      ? 'M-73 12Q-54 -12 0 15Q54 -12 73 12Q67 65 0 65Q-67 65 -73 12'
      : 'M-48 28C-48 -10 48 -10 48 28Q48 61 0 61Q-48 61 -48 28';
  return `<g stroke="${ink}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round">
  ${ears(friend)}
  <path d="M-76 6Q-76 -62 0 -62T76 6Q76 66 0 66T-76 6Z" fill="${fur}"/>
  <path d="${cheeks}" stroke="none" fill="${cream}"/>
  ${friend === 'Kitten' ? '<path d="M-17 -55L-14 -42M0 -58V-38M17 -55L14 -42M-68 9L-54 11M68 9L54 11M-69 26L-53 23M69 26L53 23" stroke="#625994" stroke-width="7"/>' : ''}
  ${expression(feeling)}</g>`;
}

export function portrait(friend: Friend, mood: Feeling) {
  return `<svg viewBox="-90 -92 180 175" aria-hidden="true">${friend === 'Bunny' ? '<g transform="translate(0 17) scale(.92)">' + face(friend, mood) + '</g>' : face(friend, mood)}</svg>`;
}

export function character(
  friend: Friend,
  mood: Feeling | undefined,
  x: number,
  y: number,
  scale: number,
) {
  return `<g transform="translate(${x} ${y}) scale(${scale})">
    <path d="M-72 157Q-77 49 0 49T72 157" fill="#36aba6" stroke="${ink}" stroke-width="5"/>
    <path d="M0 118C-50 87 -8 73 0 89C8 73 50 87 0 118" fill="#fff6ce"/>
    ${face(friend, mood)}</g>`;
}

export function reading() {
  let speech: LetterSpeech | undefined;
  return {
    control(ctx: ActivityContext) {
      if (!speech && typeof window !== 'undefined')
        speech = new LetterSpeech(() => ctx.muted, ctx.refresh);
      return speech?.available && !ctx.muted ? button('hear', 'Read aloud') : '';
    },
    play(text: string, ctx: ActivityContext) {
      if (!ctx.muted) speech?.name(text);
    },
    stop() {
      speech?.stop();
    },
    destroy: () => speech?.destroy(),
  };
}
