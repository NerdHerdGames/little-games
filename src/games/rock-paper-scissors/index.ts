import { button, type Activity, type ActivityContext, type GameSpec } from '../../core/Activity';
import { picture } from './art';
import { BEAT, CHANT, MOVES, result, type Move } from './rules';

export const rockPaperScissors: GameSpec = {
  id: 'rock-paper-scissors',
  title: 'Rock, Paper, Scissors',
  categories: ['relax'],
  description: 'Pick your move and count along. Show your choice on Shoot!',
  symbol: '✌️',
  audioUrl: new URL('./chant.wav', import.meta.url).href,
  create,
};

function side(name: string, move?: Move) {
  const contents = move ? picture(move) : '<span class="rps-secret" aria-hidden="true">?</span>';
  return `<div class="rps-side"><b>${name}</b>
    <div class="rps-card" data-move="${move ?? 'hidden'}">${contents}${move ? `<strong>${move}</strong>` : ''}</div>
  </div>`;
}

function playBeat(ctx: ActivityContext, beat: number) {
  if (!ctx.muted) ctx.clip?.(beat * BEAT, BEAT);
}

export function create(random = Math.random): Activity {
  let round: { player: Move; computer: Move; beat: number } | undefined;
  let elapsed = 0;
  return {
    act(action, ctx) {
      if (action === 'again' && round?.beat === CHANT.length) {
        round = undefined;
        return;
      }
      const player = MOVES.find((move) => move === action);
      if (round || !player) return;
      round = { player, computer: MOVES[Math.floor(random() * MOVES.length)]!, beat: 0 };
      elapsed = 0;
      playBeat(ctx, 0);
    },
    tick(seconds, ctx) {
      if (!round || round.beat === CHANT.length) return;
      elapsed += seconds;
      if (elapsed < BEAT) return;
      elapsed -= BEAT;
      round.beat++;
      if (round.beat < CHANT.length) playBeat(ctx, round.beat);
      ctx.refresh();
    },
    render() {
      if (!round) {
        return `<section class="rps-pick">
          <h2>Pick your move!</h2>
          <div class="rps-options">${MOVES.map(
            (move) =>
              `<button class="rps-card" data-action="${move}" data-move="${move}">${picture(move)}<strong>${move}</strong></button>`,
          ).join('')}</div>
        </section>`;
      }
      const { player, computer, beat } = round;
      const revealed = beat >= CHANT.length - 1;
      const outcome = beat === CHANT.length ? result(player, computer) : undefined;
      const message = outcome
        ? `<h2>${outcome.title}</h2><p>${outcome.detail}</p>${button('again', 'Play again')}`
        : `<h2>${CHANT[beat]}</h2><div class="rps-dots" aria-hidden="true">${CHANT.map(
            (_, i) => `<i class="${i <= beat ? 'filled' : ''}"></i>`,
          ).join('')}</div>`;
      return `<section class="rps-round ${revealed ? 'rps-show' : 'rps-count'}" role="status">
        ${side('You', revealed ? player : undefined)}
        <div class="rps-call">${message}</div>
        ${side('Computer', revealed ? computer : undefined)}
      </section>`;
    },
  };
}
