import { LetterSpeech } from '../../accessibility/LetterSpeech';
import {
  type Activity,
  at,
  board,
  button,
  canvas,
  pickIndex,
  repeat,
  sky,
  tag,
  text,
} from '../../ui/discovery';
import {
  pointAt,
  startTrace,
  strokeLength,
  tracePoint,
  type TraceState,
} from '../alphabet-tracing/rules';
import { digits } from './digits';

function marker(state: TraceState, n: number) {
  if (state.complete) return '';
  const stroke = digits[n]!.strokes[state.stroke]!;
  const here = pointAt(stroke, state.distance);
  const ahead = pointAt(stroke, state.distance + 19);
  const angle = (Math.atan2(ahead.y - here.y, ahead.x - here.x) * 180) / Math.PI;
  return at(
    here.x,
    here.y,
    `<circle r="30" fill="#ffda50" stroke="#173854" stroke-width="4"/><path d="M-7 -12L7 0 -7 12" stroke="#173854" stroke-width="7" transform="rotate(${angle})" fill="none" stroke-linecap="round" stroke-linejoin="round"/>`,
  );
}

function trail(state: TraceState, n: number) {
  const tracks = digits[n]!.strokes.map((stroke, i) => {
    const points = stroke.map((p) => p.x + ',' + p.y).join(' ');
    const amount =
      i < state.stroke ? strokeLength(stroke) : i === state.stroke ? state.distance : 0;
    return `<g fill="none" stroke-linejoin="round" stroke-linecap="round">
 <polyline points="${points}" stroke="#fff" stroke-width="60"/>
 <polyline points="${points}" stroke="#c5ddec" stroke-width="45"/>
 <polyline points="${points}" stroke="#4d799e" stroke-width="6" stroke-dasharray="3 14"/>
 <polyline data-ink="${i}" points="${points}" stroke="#146d9b" stroke-width="41" stroke-dasharray="${amount} 2000"/></g>`;
  }).join('');
  return tracks + `<g data-marker>${marker(state, n)}</g>`;
}

function starAt(i: number, n: number, quiz: boolean) {
  const width = quiz ? 130 : 83;
  const row = Math.floor(i / 3),
    cols = Math.min(3, n - 3 * row);
  return {
    x: (quiz ? 360 : 548) + ((i % 3) - (cols - 1) / 2) * width,
    y: (quiz ? 179 : 209) + (row - (Math.ceil(n / 3) - 1) / 2) * (quiz ? 109 : 82),
  };
}
function star(label: number) {
  return `<path d="M0 -39L12 -15 39 -10 20 10 24 37 0 25 -24 37 -20 10 -39 -10 -12 -15Z" fill="${label ? '#93efd1' : '#ffda57'}" stroke="#593e31" stroke-width="4" stroke-linejoin="round"/>
 ${label ? text(0, 11, String(label), 31) : '<path d="M-8 -3v3m16-3v3M-6 8Q0 15 6 8" fill="none" stroke="#553034" stroke-width="4" stroke-linecap="round"/>'}`;
}
export function create(): Activity {
  let n = 1,
    state = startTrace(),
    quiz = false,
    answer = false,
    hint = '';
  let speech: LetterSpeech | undefined;
  const seen: number[] = [];
  const completed = new Set<number>();
  function choose(num: number) {
    speech?.stop();
    n = num;
    state = startTrace();
    answer = false;
    hint = '';
    seen.length = 0;
  }
  return {
    render(ctx) {
      const digit = digits[n]!;
      const done = quiz ? answer : state.complete;
      const skyArt =
        sky('#a9ddfc', '#ebf8ff') +
        '<path fill="#75c7b2" d="M0 327Q76 255 196 327T469 322T720 315V360H0Z"/><path fill="#a3e599" d="M0 285Q76 275 161 327T409 334T720 301V360H0Z"/>';
      const stars = repeat(n, (i) => {
        const { x, y } = starAt(i, n, quiz);
        return at(x, y, star(seen.indexOf(i) + 1), quiz ? 1.17 : 0.86);
      });
      const art =
        skyArt +
        (quiz ? '' : trail(state, n) + tag(547, 51, n + ' • ' + digit.name, 235)) +
        (n ? stars : text(quiz ? 360 : 548, 198, 'No stars', 37));
      const prompt = done
        ? quiz
          ? `Yes, ${digit.name}!`
          : `You traced ${digit.name}!`
        : quiz
          ? hint || 'How many stars? Tap each one to count, then pick a number.'
          : state.stroke > 0
            ? 'Lift your finger. Start the next line at the arrow.'
            : 'Follow the yellow arrow along the trail.';
      const keys = repeat(10, (i) =>
        button(
          'pick' + i,
          String(i) + (completed.has(i) && !quiz ? '<small aria-hidden="true">✓</small>' : ''),
          quiz ? answer && n === i : n === i,
        ),
      );
      if (!speech && typeof window !== 'undefined') speech = new LetterSpeech(() => ctx.muted);
      const hear =
        (!quiz || answer) && !ctx.muted && speech?.available ? button('hear', 'Hear number') : '';
      return board(
        prompt,
        canvas(art, quiz ? 'Count the stars' : 'Trace ' + digit.name, true).replace(
          'data-surface',
          quiz ? 'data-surface' : 'data-surface data-trace',
        ),
        `<div class="nt-keys">${keys}</div>${button('switch', quiz ? 'Trace numbers' : 'Count stars')}`,
        `<div class="ag-tools">${button('again', quiz ? 'Count again' : 'Trace again')}${hear}${button('next', quiz ? 'New stars' : 'Next →')}</div>`,
      );
    },
    act(id, ctx) {
      const picked = pickIndex(id);
      if (id === 'switch') {
        quiz = !quiz;
        choose(quiz ? Math.floor(Math.random() * 10) : n);
      }
      if (id === 'again') choose(n);
      if (id === 'next') choose((n + (quiz ? 3 : 1)) % 10);
      if (id === 'hear' && !ctx.muted) speech?.name(digits[n]!.name);
      if (!digits[picked]) return;
      if (!quiz) choose(picked);
      else if (!answer) {
        answer = picked === n;
        if (answer) ctx.tone(720);
        else
          hint =
            n === 0
              ? 'No stars this time. Which number means none?'
              : 'Tap each star once to check the count.';
      }
    },
    point(x, y, phase, ctx) {
      if (quiz) {
        if (phase !== 'start' || answer) return;
        for (let i = 0; i < n; i++) {
          const spot = starAt(i, n, true);
          if (!seen.includes(i) && Math.hypot(spot.x - x * 720, spot.y - y * 360) < 55) {
            seen.push(i);
            ctx.tone(330 + seen.length * 43);
            hint =
              seen.length === n
                ? 'Now choose the matching number.'
                : 'Keep counting the yellow stars.';
            ctx.refresh();
            break;
          }
        }
        return;
      }
      if (state.complete) return;
      const previous = state;
      state = tracePoint(digits[n]!, state, { x: x * 720, y: y * 360 }, phase);
      if (previous.stroke !== state.stroke) {
        if (state.complete) completed.add(n);
        ctx.tone(state.complete ? 760 : 550);
        ctx.refresh();
      } else if (previous.distance !== state.distance) {
        // Only move the handle and ink while drawing. Keep the keypad and SVG mounted.
        ctx.root
          .querySelector(`[data-ink="${state.stroke}"]`)
          ?.setAttribute('stroke-dasharray', state.distance + ' 2000');
        const handle = ctx.root.querySelector('[data-marker]');
        if (handle) handle.innerHTML = marker(state, n);
      }
    },
    destroy() {
      speech?.destroy();
    },
  };
}
