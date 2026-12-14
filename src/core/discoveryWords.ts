import { LetterSpeech } from '../accessibility/LetterSpeech';
import {
  type Activity,
  board,
  button,
  canvas,
  glyph,
  at,
  scene,
  shuffle,
  repeat,
  sky,
  tag,
  text,
  type Season,
} from '../ui/discovery';

export interface WordCard {
  answer: string;
  symbol: string;
  clue: string;
  place?: Season;
  object?: string;
  verb?: string;
  sky?: boolean;
}

const ink = '#183952';
function gear(x: number, y: number, r: number, turn: boolean) {
  return at(
    x,
    y,
    `<g fill="#ffc468" stroke="${ink}" stroke-width="4">
 ${turn ? '<animateTransform attributeName="transform" type="rotate" from="0" to="45" dur=".6s" />' : ''}
 ${repeat(8, (i) => `<rect x="-11" y="-65" height="24" width="22" rx="4" transform="rotate(${i * 45})"/>`)}
 <circle r="50"/><circle r="30" fill="#fa995a"/><circle r="12" fill="#fff4ce"/></g>`,
    r / 65,
  );
}

function factory(card: WordCard, assembled: number, move: boolean) {
  const ready = assembled === card.answer.length;
  const spinning = assembled > 0 && move;
  return (
    sky('#b7eaf4', '#fff3ce') +
    `<path d="M0 192H141V114H302M720 167H598V93H531" fill="none" stroke="${ink}" stroke-width="38"/>
 <path d="M0 192H141V114H302M720 167H598V93H531" fill="none" stroke="#9ac7d1" stroke-width="28"/>
 ${gear(105, 184, 70, spinning)}${gear(175, 236, 39, spinning)}${gear(614, 178, 64, spinning)}
 <g stroke="${ink}" stroke-width="5">
 <rect x="187" y="41" width="346" height="266" rx="45" fill="#269c9e"/>
 <rect x="199" y="50" width="322" height="232" rx="42" fill="#73e2d9"/>
 <rect x="237" y="78" width="246" height="181" rx="28" fill="${ready ? '#ffdf6f' : '#fffdf2'}"/>
 <path d="M31 313H688" stroke="#405979" stroke-linecap="round" stroke-width="54"/>
 ${repeat(15, (i) => at(53 + 44 * i, 311, '<circle r="17" fill="#9bb9d5"/><circle r="4" fill="#fffefa"/>'))}
 </g>
 ${repeat(card.answer.length, (i) =>
   at(
     360 + (i - (card.answer.length - 1) / 2) * 72,
     285,
     `<rect x="-31" y="-32" width="62" height="62" rx="11" stroke="${ink}" stroke-width="4" fill="${i < assembled ? '#ffdc67' : '#f8ffff'}"/>${text(0, 15, i < assembled ? card.answer[i]! : '·', 46)}`,
   ),
 )}
 ${tag(360, 44, card.clue, 466)}
 <g>${ready && move ? '<animateTransform attributeName="transform" type="translate" values="0 18;0 -10;0 0" dur=".62s"/>' : ''}
 ${ready ? repeat(6, (i) => glyph(i < 3 ? 279 : 441, 114 + 44 * (i % 3), '✦', 30)) : ''}
 <g style="filter:${ready ? 'none' : 'brightness(0) opacity(.52)'}">${glyph(360, 161, card.symbol, ready ? 132 : 91)}</g></g>`
  );
}

function story(card: WordCard, complete: boolean, move: boolean) {
  const targetY = card.sky ? 112 : 213;
  const flight = complete && move;
  return (
    scene(card.place) +
    tag(360, 47, card.clue, 490) +
    `<ellipse cx="237" cy="283" rx="89" ry="12" fill="#174a622a"/>
 <path d="M324 200Q360 108 442 ${targetY}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" stroke-dasharray="5 13"/>
 <g>${flight ? '<animateTransform attributeName="transform" type="translate" values="-72 0;-30 -18;0 0" dur=".82s"/>' : ''}
 ${glyph(237, 202, card.symbol, 151)}</g>
 <g>${flight ? '<animateTransform attributeName="transform" type="translate" values="28 0;12 -28;0 0" dur=".85s"/>' : ''}
 ${glyph(509, targetY, card.object!, 112)}</g>
 ${complete ? glyph(357, 138, '✨', 70) : ''}`
  );
}

function pieceIcon(card: WordCard, i: number, length: number) {
  if (!card.object) return '';
  const picture = i === 1 ? card.symbol : i === 2 ? card.verb : i === length - 1 ? card.object : '';
  return picture ? `<span aria-hidden="true">${picture}</span>` : '';
}

export function buildWords(cards: readonly WordCard[]): Activity {
  let current = 0,
    hint = false,
    wrong = false;
  const used: number[] = [];
  const solutions = cards.map((card) => card.answer.split(card.object ? ' ' : ''));
  function order() {
    const pieces = solutions[current]!;
    const indices = shuffle(pieces.map((_, i) => i));
    // The cards should give the child a puzzle even on a lucky shuffle.
    if (indices.every((value, i) => pieces[value] === pieces[i])) indices.push(indices.shift()!);
    return indices;
  }
  let deck = order();
  let voice: LetterSpeech | undefined;
  const reset = () => {
    wrong = false;
    hint = false;
    used.length = 0;
    voice?.stop();
  };
  return {
    render(ctx) {
      const card = cards[current]!;
      const sentence = Boolean(card.object);
      const pieces = solutions[current]!;
      const complete = used.length === pieces.length;
      const answer = card.answer + (sentence ? '.' : '!');
      const expected = pieces[used.length];
      const tip = wrong
        ? `Try “${expected}” next.`
        : sentence
          ? 'Tap the word cards to tell the story.'
          : 'Tap the letters to build the word.';
      const image = sentence
        ? story(card, complete, !ctx.reducedMotion)
        : factory(card, used.length, !ctx.reducedMotion);
      const choices = deck
        .map((i) => {
          const piece = pieces[i]!;
          if (used.includes(i)) return `<span class="lang-done" aria-hidden="true">✓</span>`;
          const suggest = hint && piece === expected;
          const label = `${pieceIcon(card, i, pieces.length)}<strong>${piece}</strong>`;
          return button(
            'letter' + i,
            suggest ? `<span class="lang-next">→</span>${label}` : label,
            undefined,
            piece,
          );
        })
        .join('');
      const tools = complete
        ? button('next', sentence ? 'Next story →' : 'Next word →') +
          button('again', 'Make it again')
        : `<div class="lang-deck ${sentence ? 'lang-words' : 'lang-letters'}">${choices}</div>`;
      const phrase = pieces
        .map(
          (piece, i) =>
            `<span class="${i < used.length ? 'lang-used' : i === used.length ? 'lang-open' : ''}">${i < used.length || hint ? piece : sentence ? '___' : '_'}</span>`,
        )
        .join('');
      if (!voice && typeof window !== 'undefined') voice = new LetterSpeech(() => ctx.muted);
      const hear =
        voice?.available && !ctx.muted ? button('hear', sentence ? 'Hear story' : 'Hear word') : '';
      const controls = complete
        ? hear
        : button('hint', hint ? 'Hide hint' : 'Show hint', hint) + button('again', 'Clear') + hear;
      const below =
        (sentence || hint
          ? `<div class="lang-phrase" aria-label="${complete || hint ? answer : pieces.slice(0, used.length).join(sentence ? ' ' : '')}">${phrase}${sentence && complete ? '.' : ''}</div>`
          : '') + (controls ? `<div class="ag-tools">${controls}</div>` : '');
      return board(
        complete ? answer : tip,
        canvas(image, complete ? answer : card.clue),
        tools,
        below,
      );
    },
    act(action, ctx) {
      const card = cards[current]!;
      const pieces = solutions[current]!;
      if (action === 'hear') {
        if (!ctx.muted) voice?.name(card.object ? card.answer + '.' : card.answer.toLowerCase());
        return;
      }
      if (action === 'again') return reset();
      if (action === 'next' && used.length === pieces.length) {
        current = (current + 1) % cards.length;
        deck = order();
        return reset();
      }
      if (action === 'hint') {
        hint = !hint;
        wrong = false;
        return;
      }
      if (!/^letter\d+$/.test(action)) return;
      const i = Number(action.slice(6));
      if (!pieces[i] || used.includes(i)) return;
      wrong = pieces[i] !== pieces[used.length];
      if (wrong) return;
      used.push(i);
      ctx.tone(370 + used.length * 70, 0.2);
      if (used.length === pieces.length) ctx.tone(880, 0.33, 'sine', 0.13);
    },
    destroy() {
      voice?.destroy();
    },
  };
}
