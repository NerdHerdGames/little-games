import {
  type Activity,
  at,
  board,
  button,
  canvas,
  glyph,
  options,
  pickIndex,
  repeat,
  scene,
} from '../../ui/discovery';

const items = [
  '🐠 Sunfish',
  '🐟 Bluefin',
  '🐡 Puffer',
  '🌿 Fern',
  '🐚 Shell',
  '🪨 Stone',
  '🏰 Castle',
  '🪸 Coral',
];
interface Resident {
  kind: number;
  x: number;
  y: number;
}
function fish(kind: number) {
  const [body, fin] = [
    ['#ffb328', '#ff722a'],
    ['#3bdbed', '#367dee'],
    ['#ffce6e', '#f19756'],
  ][kind]!;
  return `<g stroke="#123956" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
 <path fill="${fin}" d="M-27 0L-54 -23Q-44 0 -54 23Z M-17 -13Q-18 -46 14 -17 M-18 12Q-24 41 4 18"/>
 <ellipse rx="38" ry="${kind === 2 ? 32 : 22}" fill="${body}"/>
 ${kind === 2 ? repeat(6, (i) => `<circle fill="#b56232" stroke="none" cx="${-20 + (i % 3) * 12}" cy="${-16 + Math.floor(i / 3) * 25}" r="4"/>`) : `<path d="M -7 -20 Q -16 0 -7 20" stroke="#fffbe3" stroke-width="11" fill="none"/>`}
 <path d="M2 -2Q-30 -9 -20 8Q-12 14 2 -2" fill="${fin}"/>
 <circle cx="19" cy="-5" r="7" fill="#163353"/><circle cx="21" cy="-7" r="2.5" stroke="none" fill="white"/>
 <path d="M20 8q6 6 12 0" stroke-width="2.5" fill="none"/>
 </g>`;
}

export function create(): Activity {
  let selected = 0,
    feeding = false;
  const tank: Resident[] = [
    { kind: 1, x: 197, y: 173 },
    { kind: 0, x: 445, y: 122 },
    { kind: 6, x: 307, y: 275 },
  ];
  return {
    render(ctx) {
      const count = tank.filter((r) => r.kind < 3).length;
      const decor = tank
        .filter((r) => r.kind >= 3)
        .map((r) => glyph(r.x, r.y, items[r.kind]!.split(' ')[0]!, 85))
        .join('');
      const swimmers = tank
        .filter((r) => r.kind < 3)
        .map((r, i) => {
          const x = feeding ? 145 + (i * 420) / Math.max(1, count - 1) : r.x;
          const y = feeding ? 83 + (i % 2) * 36 : r.y;
          const motion = ctx.reducedMotion
            ? ''
            : `<animateTransform attributeName="transform" type="translate" values="-36 0;36 8;-36 0" dur="${5 + i * 0.7}s" repeatCount="indefinite"/>`;
          return at(
            x,
            y,
            `<g>${motion}<g transform="scale(${x > 360 ? -1 : 1} 1)">${fish(r.kind)}</g></g>`,
          );
        })
        .join('');
      const food = feeding
        ? repeat(
            15,
            (i) =>
              `<circle cx="${108 + i * 36}" cy="${23 + ((i * 7) % 18)}" r="5" fill="#fc9644" stroke="#7e4a18" stroke-width="2"/>`,
          )
        : '';
      const prompt = feeding
        ? 'Snack time! Tap Swim to let the fish explore.'
        : tank.length >= 18
          ? 'A full tank! Undo a piece to make space.'
          : 'Choose a fish or decoration. Tap the tank to add it.';
      return board(
        prompt,
        canvas(scene('sea') + decor + swimmers + food, `Aquarium with ${count} fish`, true),
        options(items, selected),
        `<div class="ag-tools">${button('feed', feeding ? '🐟 Swim' : '🥣 Feed', feeding)}${button('undo', '↶ Undo')}${button('empty', 'Empty tank')}</div>`,
      );
    },
    act(action) {
      const i = pickIndex(action);
      if (items[i]) {
        selected = i;
        feeding = false;
      }
      if (action === 'feed' && tank.some((r) => r.kind < 3)) feeding = !feeding;
      if (action === 'undo') {
        tank.pop();
        feeding = false;
      }
      if (action === 'empty') {
        tank.length = 0;
        feeding = false;
      }
    },
    point(x, y, phase, ctx) {
      if (phase !== 'start' || tank.length >= 18) return;
      feeding = false;
      tank.push({
        kind: selected,
        x: Math.max(94, Math.min(x * 720, 626)),
        y:
          selected < 3
            ? Math.max(50, Math.min(y * 360, 242))
            : Math.max(265, Math.min(y * 360, 309)),
      });
      ctx.tone(460 + selected * 47);
      ctx.refresh();
    },
  };
}
