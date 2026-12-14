import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { lane, animate, aimForTouch, aimTransform } from './art';
import { Bowling, FRAMES } from './rules';

function scoreboard(game: Bowling) {
  const cells = Array.from({ length: FRAMES }, (_, i) => {
    const score = game.scores[i];
    const current = i + 1 === game.frame;
    return `<li ${current ? 'aria-current="step"' : ''} aria-label="Frame ${i + 1}, ${score ?? 'incomplete'}"><span>${i + 1}</span><b>${score ?? (current ? '•' : '–')}</b></li>`;
  }).join('');
  return `<div class="bw-board"><div><span>Frame ${game.frame} of ${FRAMES}</span><strong>${game.total} ${game.total === 1 ? 'pin' : 'pins'}</strong></div><ol aria-label="Pins per frame">${cells}</ol></div>`;
}

function controls(game: Bowling) {
  const aiming = game.phase === 'aim';
  const rolling = game.phase === 'rolling';
  const finished = game.phase === 'finished';
  const word = finished
    ? 'Game complete!'
    : aiming || rolling
      ? `Roll ${game.roll} of 2`
      : 'Frame complete!';
  const hint = finished
    ? `You knocked down ${game.total} ${game.total === 1 ? 'pin' : 'pins'} in five frames.`
    : game.message;
  const roll = rolling ? '<button disabled>Rolling…</button>' : button('roll', 'Roll ball');
  return `<aside class="bw-side">
 ${scoreboard(game)}
 <div class="bw-status" role="status"><b>${word}</b><span>${hint}</span></div>
 ${
   aiming || rolling
     ? `<fieldset aria-label="Aim and speed" ${rolling ? 'disabled' : ''}>
 <div class="bw-aim">${button('left', '←', undefined, 'Aim left')}${button('center', 'Center', undefined, 'Aim straight ahead')}${button('right', '→', undefined, 'Aim right')}</div>
 <div class="bw-speed">${button('gentle', 'Gentle', game.gentle)}${button('strong', 'Strong', !game.gentle)}</div>
 </fieldset>`
     : ''
 }
 <div class="bw-primary">${aiming || rolling ? roll : finished ? button('again', 'Play again') : button('next', 'Next frame ›')}</div>
 </aside>`;
}

function chime(ctx: ActivityContext, hit: boolean, cleared: boolean): void {
  if (!hit || ctx.muted) return;
  ctx.tone(523, 0.21);
  ctx.tone(659, 0.21, 'sine', 0.12);
  if (cleared) ctx.tone(784, 0.34, 'sine', 0.24);
}

export function create(): Activity {
  let game = new Bowling();
  let previousStanding = 10;
  let hits = 0;
  function advance(seconds: number, ctx: ActivityContext) {
    game.advance(seconds);
    const standing = game.standing;
    if (standing < previousStanding) {
      if (!ctx.muted && !ctx.reducedMotion) ctx.tone(205 + standing * 15, 0.14, 'triangle', 0, 0.5);
      hits += previousStanding - standing;
      previousStanding = standing;
    }
    if (game.phase !== 'rolling') {
      chime(ctx, hits > 0, standing === 0);
      ctx.refresh();
    } else animate(ctx.root, game);
  }
  return {
    render() {
      return `<div class="bw-layout"><div class="bw-view">${lane(game)}</div>${controls(game)}</div>`;
    },
    act(action, ctx) {
      if (action === 'again' && game.phase === 'finished') {
        game = new Bowling();
        return;
      }
      if (action === 'next') {
        game.next();
        return;
      }
      if (game.phase !== 'aim') return;
      if (action === 'left') game.aimAt(game.aim - 0.5);
      if (action === 'right') game.aimAt(game.aim + 0.5);
      if (action === 'center') game.aimAt(0);
      if (action === 'gentle' || action === 'strong') game.gentle = action === 'gentle';
      if (action === 'roll') {
        hits = 0;
        previousStanding = game.standing;
        game.launch();
        if (ctx.reducedMotion) advance(3, ctx);
        else if (!ctx.muted) ctx.tone(138, 0.55, 'sine', 0, 0.4);
      }
    },
    point(x, y, phase, ctx) {
      if (game.phase !== 'aim' || phase === 'end' || phase === 'cancel') return;
      game.aimAt(aimForTouch(x, y));
      ctx.root.querySelector?.('.bw-guide')?.setAttribute('transform', aimTransform(game.aim));
    },
    tick(seconds, ctx) {
      if (game.phase === 'rolling') advance(seconds, ctx);
    },
  };
}
