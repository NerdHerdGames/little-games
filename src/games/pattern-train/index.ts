import {
  type Activity,
  at,
  board,
  button,
  canvas,
  glyph,
  repeat,
  scene,
  shuffle,
  tag,
  text,
} from '../../ui/discovery';

const ink = '#183952';
const wheel = (x: number, y: number, r: number) =>
  at(x, y, `<circle r="${r}" fill="${ink}"/><circle r="${r * 0.55}" fill="#ffdc64"/>`);
const engine = `<g stroke="${ink}" stroke-width="4" stroke-linejoin="round">
<path d="M6 248L27 218H108V248Z" fill="#e34b58"/>
<rect x="19" y="175" width="83" height="55" rx="18" fill="#419de7"/>
<rect x="30" y="145" width="19" height="31" fill="#ffc455"/><rect x="25" y="139" width="30" height="13" rx="5" fill="#e54a4f"/>
<rect x="66" y="132" width="47" height="96" rx="7" fill="#ffb539"/>
<rect x="58" y="121" width="62" height="18" rx="7" fill="#ea5164"/>
<rect x="75" y="152" width="29" height="35" rx="5" fill="#a6effa"/>
<path d="M30 208Q40 220 51 208" fill="none" stroke-linecap="round"/>
<circle cx="31" cy="195" r="3"/><circle cx="51" cy="195" r="3"/>
</g>${wheel(40, 246, 17)}${wheel(90, 239, 24)}
<g fill="white" opacity=".85"><circle cx="42" cy="120" r="9"/><circle cx="53" cy="98" r="15"/><circle cx="86" cy="84" r="21"/></g>`;

const symbols: Record<string, string> = {
  Triangle: '<path d="M0 -23L24 20H-24Z" fill="#ef6561" stroke="#183952" stroke-width="3"/>',
  Circle: '<circle r="21" fill="#67bdf4" stroke="#183952" stroke-width="3"/>',
  Square:
    '<rect x="-20" y="-20" width="40" height="40" rx="6" fill="#fed455" stroke="#183952" stroke-width="3"/>',
  Star: glyph(0, 0, '⭐', 41),
  Cat: glyph(0, 0, '🐱', 42),
  Dog: glyph(0, 0, '🐶', 42),
  Berry: glyph(0, 0, '🍓', 42),
  Orange: glyph(0, 0, '🍊', 42),
  Grapes: glyph(0, 0, '🍇', 42),
};
const backdrops = ['meadow', 'autumn', 'polar', 'spring'] as const;
const patterns = [
  ['Triangle', 'Circle'],
  ['Cat', 'Cat', 'Dog'],
  ['1', '2', '3'],
  ['Square', 'Star', 'Triangle'],
  ['Berry', 'Orange', 'Orange'],
  ['1', '1', '2', '2'],
  ['Star', 'Circle', 'Square', 'Circle'],
  ['Grapes', 'Orange', 'Grapes', 'Berry'],
  ['2', '4', '6', '8'],
  ['Dog', 'Cat', 'Cat', 'Dog'],
];
function picture(name: string) {
  return symbols[name] ?? text(0, 15, name, 43);
}
function wagon(name: string, current: boolean) {
  const cargo = name ? picture(name) : text(0, 15, current ? '?' : '·', 39);
  return `<rect x="-33" y="-48" width="66" height="78" rx="10" fill="${name ? '#fffdf5' : current ? '#ffdd68' : '#ffffffac'}" stroke="${ink}" stroke-width="4" stroke-dasharray="${name || current ? 'none' : '6 4'}"/>
 ${at(0, -9, cargo)}
 ${name ? '<path d="M-32 21H32V34H-32Z" fill="#4bc0b1" stroke="#183952" stroke-width="3"/>' : ''}
 ${wheel(-18, 43, 10)}${wheel(18, 43, 10)}
 ${current ? `<path d="M-13 -81H13V-70H23L0 -52L-23 -70H-13Z" fill="#ffe581" stroke="${ink}" stroke-width="3"/>` : ''}`;
}
const shown = (pattern: string[]) => Math.max(5, 2 * pattern.length);
export function create(): Activity {
  let round = 0,
    placed = 0,
    hint = false,
    wrong = false;
  const decks = patterns.map((pattern) => shuffle([...new Set(pattern)]));
  return {
    render(ctx) {
      const pattern = patterns[round]!;
      const count = shown(pattern) + 3;
      const filled = shown(pattern) + placed;
      const finished = placed === 3;
      const width = 581 / count,
        scale = width / 73;
      const cargo = Array.from({ length: filled }, (_, i) => pattern[i % pattern.length]!);
      const target = filled % pattern.length;
      const rails =
        repeat(
          19,
          (i) =>
            `<path d="M${i * 40 - 19} 268l-8 11" stroke="#874b3b" stroke-width="11" stroke-linecap="round"/>`,
        ) + '<path d="M0 263H720M0 283H720" stroke="#183952" stroke-width="7"/>';
      const cars = repeat(count, (i) =>
        at(126 + (i + 0.5) * width, 263 - 53 * scale, wagon(cargo[i] ?? '', filled === i), scale),
      );
      const line = `<g>${finished && !ctx.reducedMotion ? '<animateTransform attributeName="transform" type="translate" values="0 0;-18 0;0 0" dur="1s"/>' : ''}
   <path d="M77 231H675" stroke="${ink}" stroke-width="8"/>${engine}${cars}</g>`;
      const guide =
        hint && !finished
          ? repeat(pattern.length, (i) =>
              at(
                360 + (i - (pattern.length - 1) / 2) * 82,
                69,
                `<rect x="-35" y="-35" width="70" height="70" rx="13" fill="${i === target ? '#ffdb5d' : '#fff'}" stroke="${ink}" stroke-width="${i === target ? 6 : 3}"/>${picture(pattern[i]!)}`,
              ),
            )
          : tag(360, 65, finished ? 'All aboard!' : 'What comes next?', 292);
      const art = scene(backdrops[round % backdrops.length]) + rails + line + guide;
      const choices = decks[round]!.map((name) =>
        button(
          'pick' + pattern.indexOf(name),
          `<svg aria-hidden="true" width="56" height="56" viewBox="-30 -30 60 60">${picture(name)}</svg>`,
          undefined,
          name,
        ),
      ).join('');
      const prompt = finished
        ? 'The pattern repeats. Your train is ready!'
        : wrong
          ? 'Look at the highlighted card above the train.'
          : hint
            ? 'Repeat this group. Match the marked card.'
            : 'Fill the three empty cars by repeating the pattern.';
      const label = `Train with ${cargo.join(', ')}. ${finished ? 'Complete.' : `${3 - placed} gaps.${hint ? ' Next is ' + pattern[target] + '.' : ''}`}`;
      return board(
        prompt,
        canvas(art, label),
        finished ? button('next', 'Next train →') : choices,
        finished
          ? ''
          : `<div class="ag-tools">${button('hint', hint ? 'Hide pattern' : 'Show pattern', hint)}</div>`,
      );
    },
    act(action, ctx) {
      const pattern = patterns[round]!;
      if (action === 'next' && placed === 3) {
        round = (round + 1) % patterns.length;
        placed = 0;
        hint = false;
        wrong = false;
        return;
      }
      if (action === 'hint') {
        hint = !hint;
        wrong = false;
        return;
      }
      if (!/^pick\d+$/.test(action) || placed === 3) return;
      const choice = pattern[Number(action.slice(4))];
      if (choice === undefined) return;
      wrong = choice !== pattern[(shown(pattern) + placed) % pattern.length];
      if (wrong) {
        hint = true;
        return;
      }
      placed++;
      ctx.tone(320 + placed * 94, 0.24);
      if (placed === 3) ctx.tone(780, 0.45, 'triangle', 0.18);
    },
  };
}
