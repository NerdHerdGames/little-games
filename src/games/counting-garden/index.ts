import {
  type Activity,
  at,
  board,
  button,
  canvas,
  repeat,
  sky,
  tag,
  text,
} from '../../ui/discovery';

const goals = [3, 1, 5, 2, 6, 4];
type Bed = 'empty' | 'seed' | 'flower' | 'picked';
const roots = ['carrot', 'beet', 'radish'] as const;
const leaves =
  '<path d="M0 7Q-45 2 -39 -24Q-9 -25 0 7M0 7Q1 -30 40 -27Q39 1 0 7" fill="#74c947" stroke="#244a3b" stroke-width="4"/>';

function vegetable(crop: number) {
  const root = [
    '<path d="M-24 -12Q-31 -35 1 -33T25 -9L7 45Q2 59 -5 44Z" fill="#ff923a"/><path d="M-17 -3H-4M19 9H6M-9 23H1" stroke="#a74b21"/>',
    '<path d="M-29 -4Q-30 -31 0 -29Q34 -32 31 -4Q28 24 3 36L0 48L-6 35Q-28 20 -29 -4Z" fill="#ad4787"/>',
    '<path d="M-30 0Q-33 -31 0 -29Q33 -31 30 0Q24 23 0 31L-4 44L-9 28Q-33 20 -30 0Z" fill="white"/><path d="M-30 0Q-33 -31 0 -29Q33 -31 30 0Q18 15 -30 0" fill="#f55567" stroke="none"/>',
  ][crop];
  return (
    at(0, -30, leaves, 0.82) +
    `<g stroke="#502e36" stroke-width="4" stroke-linejoin="round" stroke-linecap="round">${root}<path d="M-14 -16Q-10 -22 -2 -22" stroke="#fff" fill="none"/></g>`
  );
}
const flower =
  at(0, 26, leaves, 0.78) +
  '<path d="M0 -10V31" stroke="#296c38" stroke-width="7"/>' +
  at(
    0,
    -14,
    repeat(
      7,
      (i) =>
        `<ellipse transform="rotate(${(i * 360) / 7})" cy="-20" rx="13" ry="18" fill="#fffaf2" stroke="#7d4b28" stroke-width="2"/>`,
    ) + '<circle r="17" fill="#ffcf3a" stroke="#8c5328" stroke-width="3"/>',
  );
const field =
  sky() +
  '<circle cx="623" cy="59" r="37" fill="#ffdc69"/><path fill="#ffffffdd" d="M45 72Q4 45 70 40Q119 -28 153 38Q204 36 188 72ZM360 49Q336 28 368 23Q392 -18 435 19Q483 16 470 49Z"/>' +
  '<path d="M0 137Q114 13 385 96T720 78V360H0Z" fill="#64b99c"/><path d="M0 117Q107 61 372 117T720 114V360H0Z" fill="#b2dd78"/>' +
  repeat(48, (i) =>
    at(
      (i * 173) % 721,
      147 + ((i * 37) % 212),
      '<path d="M-8 -7L0 1 6 -10" fill="none" stroke="#65b569" stroke-width="4" stroke-linecap="round"/>',
    ),
  );
const bedCenters = Array.from(
  { length: 6 },
  (_, i) => [95 + (i % 3) * 155, 147 + Math.floor(i / 3) * 135] as const,
);
function basket(total: number, crop: number) {
  return at(
    596,
    232,
    `<path d="M-79 7Q-50 -155 44 -116Q71 -98 79 8" stroke="#80421e" fill="none" stroke-width="13"/>
 <rect x="-93" y="-9" width="186" height="58" rx="21" fill="#894220"/>
 ${repeat(total, (i) => at(-48 + (i % 3) * 48, -16 - 42 * Math.floor(i / 3), vegetable(crop), 0.68))}
 <path d="M-87 2H87L69 65H-69Z" fill="#edad55" stroke="#773c26" stroke-width="5"/>
 <path d="M-72 23H72M-69 43H69M-44 0L-35 65M0 0V65M44 0L35 65" fill="none" stroke="#b96a30" stroke-width="6"/>
 <rect x="-95" y="-6" width="190" height="14" rx="7" fill="#ffce74" stroke="#773c26" stroke-width="4"/>`,
  );
}
export function create(): Activity {
  let round = 0,
    counted = false,
    retry = false;
  const beds = Array<Bed>(6).fill('empty');
  const count = (bed: Bed) => beds.filter((b) => b === bed).length;
  const target = () => goals[round]!;
  function stage() {
    if (count('picked') === target()) return 'done';
    if (counted) return 'harvest';
    if (6 - count('empty') < target()) return 'plant';
    return count('seed') ? 'water' : 'count';
  }
  function tend(i: number) {
    const step = stage();
    if (step === 'plant' && beds[i] === 'empty') beds[i] = 'seed';
    else if (step === 'water' && beds[i] === 'seed') beds[i] = 'flower';
    else if (step === 'harvest' && beds[i] === 'flower') beds[i] = 'picked';
    else return false;
    return true;
  }
  return {
    render() {
      const crop = round % 3,
        goal = target(),
        picked = count('picked'),
        step = stage();
      const order =
        goal + ' ' + roots[crop] + (goal === 1 ? '' : roots[crop] === 'radish' ? 'es' : 's');
      const prompt = {
        plant: `Plant ${goal} ${goal === 1 ? 'seed' : 'seeds'}. Tap the soil.`,
        water: 'Tap each sprout to water it.',
        count: retry
          ? 'Count the flowers again. Choose the matching number.'
          : 'How many flowers grew?',
        harvest: 'Pick the vegetables for your basket.',
        done: `You picked ${order}!`,
      }[step];
      const art =
        field +
        bedCenters
          .map(([x, y], i) => {
            const symbol = {
              empty:
                step === 'plant'
                  ? '<path d="M-15 0H15M0 -15V15" stroke="#fff8cd" stroke-width="8" stroke-linecap="round"/>'
                  : '',
              seed: at(0, -11, leaves) + '<path d="M0 -10V20" stroke="#235836" stroke-width="7"/>',
              flower: counted ? vegetable(crop) : flower,
              picked: text(0, 13, '✓', 43, 'white'),
            }[beds[i]!];
            return at(
              x,
              y,
              `<ellipse rx="68" ry="33" cy="17" fill="#754127"/><ellipse rx="66" ry="30" cy="10" fill="#a25b36"/><ellipse rx="45" ry="17" cy="10" fill="#834427"/>${at(0, beds[i] === 'empty' ? 9 : 0, symbol)}`,
            );
          })
          .join('') +
        basket(picked, crop) +
        tag(595, 320, `${picked} / ${goal}`, 145);
      const controls =
        step === 'count'
          ? repeat(6, (i) => button('count' + (i + 1), String(i + 1)))
          : step === 'done'
            ? button('next', 'Next order →')
            : button(
                'help',
                step === 'plant' ? 'Plant one' : step === 'water' ? 'Water one' : 'Pick one',
              );
      const progress =
        step === 'plant' ? 6 - count('empty') : step === 'water' ? count('flower') : picked;
      const guide =
        step === 'count'
          ? ''
          : `<div class="ds-wide garden-list"><svg viewBox="-65 -65 130 130" width="110" aria-hidden="true">${vegetable(crop)}</svg>${order}<div class="garden-meter" aria-label="${progress} of ${goal}">${repeat(goal, (i) => `<span>${i < progress ? '✓' : ''}</span>`)}</div></div>`;
      return board(
        prompt,
        canvas(
          art,
          `${6 - count('empty')} planted, ${count('flower')} growing and ${picked} picked.`,
          step !== 'count' && step !== 'done',
        ),
        guide + controls,
      );
    },
    act(id, ctx) {
      if (id === 'next' && stage() === 'done') {
        round = (round + 1) % goals.length;
        beds.fill('empty');
        counted = false;
        retry = false;
        return;
      }
      if (id === 'help' && beds.some((_, i) => tend(i))) ctx.tone(420 + count('picked') * 44);
      if (id.startsWith('count') && stage() === 'count') {
        counted = Number(id.slice(5)) === target();
        retry = !counted;
        if (counted) ctx.tone(680);
      }
    },
    point(x, y, phase, ctx) {
      if (phase !== 'start') return;
      const i = bedCenters.findIndex(
        ([u, v]) => Math.abs(x * 720 - u) < 74 && Math.abs(y * 360 - v) < 66,
      );
      if (i >= 0 && tend(i)) {
        ctx.tone(420 + count('picked') * 44);
        ctx.refresh();
      }
    },
  };
}
