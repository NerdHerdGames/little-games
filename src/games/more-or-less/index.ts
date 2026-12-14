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
const ink = '#183952';
const tasks = [
  [1, 4, 0],
  [2, 3, 1],
  [6, 4, -1],
  [7, 3, 0],
  [0, 2, 1],
  [8, 7, -1],
  [0, 5, 0],
  [3, 5, 1],
  [4, 2, -1],
  [6, 6, -1],
  [1, 1, 1],
  [2, 7, 0],
] as const;
const fruit = ['orange', 'apple', 'pear'];
function produce(index: number) {
  const skin = ['#fe9b26', '#ff685b', '#c6dc58'][index];
  const shape =
    index === 2
      ? '<path d="M-8 -13Q0 -21 8 -13C11 0 22 2 17 14Q0 28 -17 14C-22 2 -11 0 -8 -13Z"/>'
      : index === 1
        ? '<path d="M0 -12C-24 -21 -27 9 -11 19Q-6 22 0 18Q6 22 11 19C27 9 24 -21 0 -12Z"/>'
        : '<circle r="18" cy="3"/>';
  return `<g stroke="${ink}" stroke-width="2.5" fill="${skin}">${shape}
 <path d="M0 -13L1 -21" stroke-linecap="round"/>
 <path d="M0 -14Q4 -28 16 -23Q12 -12 0 -14Z" fill="#55be82"/>
 <path d="M-11 6Q-13 0 -9 -4" stroke="#fff8d6" fill="none" stroke-linecap="round"/></g>`;
}
function basket(x: number, y: number, n: number, side: string, index: number) {
  const editable = side === 'Left';
  return at(
    x,
    y,
    `<path d="M-111 115L0 0L111 115" fill="none" stroke="${ink}" stroke-width="4"/>
 <circle r="9" fill="#ffd45a" stroke="${ink}" stroke-width="4"/>
 ${repeat(n, (i) => at(((i % 4) - (Math.min(4, n - 4 * Math.floor(i / 4)) - 1) / 2) * 48, 96 - Math.floor(i / 4) * 44, produce(index)))}
 <g stroke="${ink}" stroke-width="4">
 <path d="M-108 115H108Q93 161 0 161T-108 115Z" fill="${editable ? '#ffb73c' : '#77c6cb'}"/>
 <rect x="-117" y="107" width="234" height="17" rx="8" fill="${editable ? '#ffde7c' : '#a2e9e4'}"/>
 </g>
 ${tag(0, 149, side + ' · ' + n, 150)}`,
  );
}
const signs = ['&lt;', '=', '&gt;'];
const names = ['less than', 'equal to', 'more than'];
function compare(a: number, b: number) {
  return `${a} is ${names[Math.sign(a - b) + 1]} ${b}.`;
}
export function create(): Activity {
  let round = 0,
    left: number = tasks[0][0],
    quiz = false,
    answer = false,
    hint = false;
  const task = () => tasks[round % tasks.length]!;
  const solved = () => (quiz ? answer : Math.sign(left - task()[1]) === task()[2]);
  function begin() {
    const [initial, right] = task();
    left = quiz && round % 3 === 2 ? right : initial;
    hint = false;
    answer = false;
  }
  return {
    render() {
      const [, right, goal] = task();
      const delta = Math.sign(left - right) * 34;
      const index = round % fruit.length;
      const done = solved();
      const sign = quiz && !done ? '?' : signs[Math.sign(left - right) + 1]!;
      const art =
        sky('#c6edff', '#fff3da') +
        `<path d="M0 272H720V360H0Z" fill="#efbd88"/><path d="M0 272H720M0 325H720" stroke="#d29562" stroke-width="4"/>
    <g stroke="${ink}" stroke-width="5" stroke-linejoin="round">
    ${repeat(12, (i) => `<path d="M${i * 60} -10h60V21a30 30 0 0 1 -60 0Z" fill="${i % 2 ? '#fff5df' : '#f08278'}"/>`)}
    <path d="M292 316L343 105H377L428 316Z" fill="#68b7d9"/>
    <rect x="266" y="302" width="188" height="30" rx="13" fill="#4a87ab"/>
    <path d="M166 ${114 + delta}L554 ${114 - delta}" stroke-width="14"/>
    <circle cx="360" cy="114" r="19" fill="#ffbf39"/>
    <circle cx="360" cy="228" r="48" fill="#fff9e2"/></g>
    ${text(360, 247, sign, 60)}
    ${basket(166, 114 + delta, left, 'Left', index)}
    ${basket(554, 114 - delta, right, 'Right', index)}`;
      const label = `Left basket has ${left}. Right basket has ${right}.`;
      const prompt = done
        ? `Yes! ${compare(left, right)}`
        : quiz
          ? hint
            ? 'Count the fruit in each basket. Compare the numbers.'
            : 'Which basket has more fruit?'
          : goal === 0
            ? 'Make both baskets hold the same number.'
            : goal === 1
              ? 'Put more fruit on the left than on the right.'
              : 'Put fewer pieces on the left than on the right.';
      const controls = quiz
        ? button('left', 'Left') + button('same', 'Same number') + button('right', 'Right')
        : (left < 8 ? button('add', '+ One ' + fruit[index]) : '') +
          (left > 0 ? button('remove', '− One ' + fruit[index]) : '');
      return board(
        prompt,
        canvas(art, label),
        (done && quiz ? '' : controls) + (done ? button('next', 'Next →') : ''),
        `<div class="ag-tools">${button('mode', quiz ? 'Fill the baskets' : 'Compare baskets')}</div>`,
      );
    },
    act(action, ctx) {
      if (action === 'mode') {
        quiz = !quiz;
        round = 0;
        begin();
        return;
      }
      if (action === 'next' && solved()) {
        round++;
        begin();
        return;
      }
      if (quiz) {
        if (answer || !['left', 'same', 'right'].includes(action)) return;
        answer = action === ['right', 'same', 'left'][Math.sign(left - task()[1]) + 1];
        hint = !answer;
      } else {
        if (action !== 'add' && action !== 'remove') return;
        left = Math.max(0, Math.min(8, left + (action === 'add' ? 1 : -1)));
      }
      if (solved()) {
        ctx.tone(530, 0.18);
        ctx.tone(710, 0.31, 'sine', 0.13);
      } else if (!quiz) ctx.tone(230 + left * 36, 0.14);
    },
  };
}
