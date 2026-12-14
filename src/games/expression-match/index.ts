import { button, type Activity } from '../../core/Activity';
import { shuffle } from '../../ui/discovery';
import {
  character,
  clues,
  feelings,
  friends,
  portrait,
  reading,
  type Feeling,
  type Friend,
} from '../../ui/feelings';

function picture(friend: Friend, mood: Feeling) {
  const flower =
    '<g fill="#fff9ea"><circle cx="-10" r="8"/><circle cx="10" r="8"/><circle cy="-10" r="8"/><circle cy="10" r="8"/><circle fill="#ffc447" r="7"/></g>';
  return `<svg class="fm-picture" viewBox="0 0 440 340" role="img" aria-label="${friend}. ${clues[mood]}">
    <rect width="440" height="340" fill="#abe6fa"/>
    <circle cx="365" cy="67" r="39" fill="#ffda64" stroke="#fff4ac" stroke-width="10"/>
    <path d="M-10 84C-36 19 34 53 36 53C48 4 117 20 118 63Q174 56 155 88Z" fill="white"/>
    <path d="M0 213Q126 107 268 236Q369 155 440 186V340H0Z" fill="#75c6ab"/>
    <path d="M0 262Q300 169 440 254V340H0Z" fill="#b7e28c"/>
    <g transform="translate(48 276)">${flower}</g><g transform="translate(380 268)">${flower}</g>
    <g transform="translate(404 304) scale(.75)">${flower}</g>
    ${character(friend, mood, 220, friend === 'Bunny' ? 181 : 155, friend === 'Bunny' ? 1.4 : 1.76)}
  </svg>`;
}

export function create(): Activity {
  const reader = reading();
  let words = false,
    hint = false,
    solved = false;
  let attempt: Feeling | undefined;
  let round = 0;
  let order = [...feelings];
  const target = () => order[round]!;
  const friend = () => friends[round % friends.length]!;
  const other = () => friends[(round + 1) % friends.length]!;
  function deal() {
    const others = shuffle(feelings.filter((m) => m !== target()));
    return shuffle([target(), ...others.slice(0, 2)]);
  }
  let cards = deal();
  function message() {
    if (solved) return `You matched ${target().toLowerCase()}! ${clues[target()]}`;
    if (hint || attempt)
      return clues[target()] + (words ? ' Look for a word starting with ' + target()[0] + '.' : '');
    return words ? 'Which word fits this picture?' : 'Which friend makes the same face?';
  }
  return {
    render(ctx) {
      const choices = cards
        .map((mood) => {
          const matched = solved && mood === target();
          const caption = matched
            ? '✓ ' + mood
            : words
              ? mood
              : attempt === mood
                ? 'Try another'
                : '';
          const label = words ? mood : other() + '. ' + clues[mood];
          return `<button data-action="pick-${mood}" aria-label="${label}" class="${matched ? 'fm-correct' : attempt === mood ? 'fm-tried' : ''}" ${solved ? 'disabled' : ''}>
          ${words ? '' : portrait(other(), mood)}<span>${caption}</span></button>`;
        })
        .join('');
      const prompt = `<p class="fm-feedback" role="status">${message()}</p>`;
      return `<div class="fm-bar">
        ${button('faces', 'Match faces', !words)}${button('words', 'Match words', words)}
        ${reader.control(ctx)}
      </div>
      <div class="fm-layout">
        <div class="fm-scene">${picture(friend(), target())}</div>
        <section class="fm-panel">
          ${prompt}
          <div class="fm-choices ${words ? 'fm-words' : ''}">${choices}</div>
          <div class="fm-actions">${solved ? button('next', 'Next face →') : button('hint', hint ? 'Hide clue' : 'Show clue', hint)}</div>
        </section>
      </div>`;
    },
    act(id, ctx) {
      if (id === 'hear') {
        reader.play(message() + (words && !solved ? ' ' + cards.join('. ') : ''), ctx);
        return;
      }
      reader.stop();
      if (id === 'words' || id === 'faces') {
        if (words === (id === 'words')) return;
        words = id === 'words';
      } else if (id === 'next' && solved) {
        round++;
        if (round === order.length) {
          const last = order[round - 1];
          order = shuffle(feelings);
          if (order[0] === last) order.push(order.shift()!);
          round = 0;
        }
      } else if (!solved && id === 'hint') {
        hint = !hint;
        attempt = undefined;
        return;
      } else {
        const chosen = cards.find((m) => 'pick-' + m === id);
        if (!chosen || solved) return;
        solved = chosen === target();
        attempt = solved ? undefined : chosen;
        if (solved) {
          ctx.tone(523);
          ctx.tone(659, 0.28, 'sine', 0.14);
        }
        return;
      }
      solved = hint = false;
      attempt = undefined;
      cards = deal();
    },
    destroy: reader.destroy,
  };
}
