import {
  type Activity,
  at,
  board,
  button,
  canvas,
  glyph,
  repeat,
  sky,
  tag,
  text,
} from '../../ui/discovery';
const list = [
  ['🍎', 'apples', 3, 2],
  ['🍌', 'bananas', 4, 3],
  ['🥨', 'pretzels', 5, 5],
  ['🍒', 'cherries', 2, 4],
  ['🥑', 'avocados', 6, 3],
  ['🍓', 'strawberries', 4, 5],
] as const;
const coins = [1, 5, 10] as const;
const names = ['Penny', 'Nickel', 'Dime'];
function coin(value: number) {
  const fill = value === 1 ? '#eba477' : value === 5 ? '#e2ebee' : '#cdddee';
  const rim = value === 1 ? '#934628' : '#495d72';
  return `<g fill="${fill}" stroke="${rim}"><circle r="29" stroke-width="3"/><circle r="23" stroke-width="2" stroke-dasharray="2 2"/></g>${text(0, 8, value + '¢', 23)}`;
}
function costButton(value: number, i: number) {
  return button(
    'coin' + value,
    `<svg viewBox="-34 -34 68 68" width="65" aria-hidden="true">${coin(value)}</svg><span>${names[i]}</span>`,
    undefined,
    names[i] + ', ' + value + (value === 1 ? ' cent' : ' cents'),
  );
}
const counter =
  sky('#b5e8eb', '#fffde2') +
  '<path d="M48 0V264M668 0V264" stroke="#946048" stroke-width="23"/><path d="M0 221H720V360H0Z" fill="#e9aa67"/>' +
  repeat(4, (i) => `<path d="M0 ${238 + i * 39}H720" stroke="#c4864b" stroke-width="3"/>`) +
  repeat(12, (i) =>
    at(
      i * 60,
      0,
      `<rect y="-34" width="60" height="94" rx="25" fill="${i % 2 ? '#fffaf4' : '#ee6b59'}" stroke="#6b4243" stroke-width="3"/>`,
    ),
  );
function basket(item: string, packed: number) {
  return at(
    148,
    211,
    `<path d="M-97 7Q0 -178 97 7" fill="none" stroke="#8c502c" stroke-width="12"/>
 <rect x="-108" y="-14" width="216" height="62" rx="19" fill="#8c502c"/>
 ${repeat(packed, (i) => glyph(-63 + (i % 3) * 63, 3 - Math.floor(i / 3) * 50, item, 58))}
 <path d="M-110 17H110L92 83H-92Z" fill="#f1bc76" stroke="#703a20" stroke-width="5"/>
 <path d="M-100 40H100M-94 64H94M-67 21L-58 83M-25 21V83M25 21V83M67 21L58 83" fill="none" stroke="#b47035" stroke-width="7"/>
 <rect x="-117" y="10" width="234" height="16" rx="8" fill="#ffda87" stroke="#703a20" stroke-width="4"/>`,
  );
}
export function create(): Activity {
  let round = 0,
    packed = 0,
    wrong = false;
  const wallet: number[] = [];
  const paid = () => wallet.reduce((sum, coin) => sum + coin, 0);
  const price = () => list[round]![2] * list[round]![3];
  const full = () => packed === list[round]![2];
  return {
    render() {
      const [item, name, qty, cost] = list[round]!;
      const due = price() - paid(),
        done = full() && due === 0;
      const prompt = !full()
        ? wrong
          ? `Look for the ${name} on the list.`
          : 'Choose the right food to fill the basket.'
        : done
          ? 'Just right! The order is ready.'
          : due < 0
            ? `${-due}¢ extra. Take back a coin.`
            : `Pay ${price()}¢. Add ${due}¢ more.`;
      const art =
        counter +
        basket(item, packed) +
        tag(148, 100, `${qty} ${name}`, 260) +
        tag(148, 323, `${packed} of ${qty}`, 168) +
        at(
          305,
          79,
          `<rect width="386" height="261" rx="24" stroke="#183952" stroke-width="5" fill="#fffdf6"/>
 ${text(193, 43, `${qty} × ${cost}¢ = ${price()}¢`, 34)}
 <path d="M18 65H368" stroke="#b2ced6" stroke-width="4" stroke-dasharray="8 5"/>
 ${
   full()
     ? repeat(wallet.length, (i) =>
         at(39 + (i % 9) * 38, 93 + Math.floor(i / 9) * 40, coin(wallet[i]!), 0.62),
       )
     : repeat(qty, (i) =>
         at(
           72 + (i % 3) * 120,
           104 + Math.floor(i / 3) * 68,
           `<rect x="-49" y="-29" width="98" height="58" rx="16" fill="${i < packed ? '#a4e9c8' : '#e2f0f2'}"/>${glyph(-18, 0, item, 34)}${text(21, 9, i < packed ? '✓' : cost + '¢', 24)}`,
         ),
       )
 }
 <rect x="19" y="203" width="348" height="44" fill="#173853" rx="14"/>
 ${text(193, 234, full() ? `Paid ${paid()}¢` : `${cost}¢ each`, 26, '#ffffff')}`,
        );
      const showItems = [(round + 2) % list.length, round, (round + 1) % list.length];
      const tools = !full()
        ? '<div class="ds-wide">Pack the order</div>' +
          repeat(3, (i) => {
            const index = showItems[(i + round) % 3]!;
            const [symbol, food] = list[index]!;
            return button('item' + index, `<span aria-hidden="true">${symbol}</span> ${food}`);
          })
        : done
          ? button('next', 'Next customer →')
          : '<div class="ds-wide">Choose coins</div>' +
            coins.map(costButton).join('') +
            (wallet.length
              ? button('undo', 'Take back coin') + button('clear', 'Clear coins')
              : '');
      return board(
        prompt,
        canvas(
          art,
          `Order for ${qty} ${name} at ${cost} cents each. Packed ${packed}. Total ${price()} cents. Paid ${paid()} cents.`,
        ),
        tools,
      );
    },
    act(id, ctx) {
      if (!full()) {
        if (!id.startsWith('item')) return;
        wrong = id !== 'item' + round;
        if (!wrong) {
          packed++;
          ctx.tone(360 + packed * 40, 0.17);
        }
        return;
      }
      if (paid() === price()) {
        if (id === 'next') {
          round = (round + 1) % list.length;
          packed = 0;
          wallet.length = 0;
          wrong = false;
        }
        return;
      }
      if (id === 'undo') wallet.pop();
      if (id === 'clear') wallet.length = 0;
      const value = coins.find((coin) => id === 'coin' + coin);
      if (value && paid() < price()) {
        wallet.push(value);
        ctx.tone(494, 0.16);
        if (paid() === price()) ctx.tone(740, 0.27, 'sine', 0.14);
      }
    },
  };
}
