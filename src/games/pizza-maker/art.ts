import { stage, type Pizza, type Topping } from './rules';
import { gleams } from '../../ui/kitchen';

const ink = '#663c31';
const circle = (x: number, y: number, r: number, fill: string, stroke = 'none', width = 3) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}" stroke-width="${width}"/>`;
const repeat = (n: number, draw: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => draw(i)).join('');
function at(x: number, y: number, art: string, deg = 0, scale = 1) {
  return `<g transform="translate(${x} ${y}) rotate(${deg}) scale(${scale})">${art}</g>`;
}

const foods: Record<Topping, string> = {
  Pepperoni:
    circle(0, 0, 21, '#dc3a32', '#8a2b25') +
    circle(-6, -7, 5, '#ff9160') +
    circle(10, -3, 4, '#ff9160') +
    circle(-1, 10, 4, '#ff9160') +
    circle(-13, 4, 2, '#ff9160'),
  Mushroom: `<path fill="#fff4d6" d="M-8 -10L-12 18Q0 23 12 18L8 -10Z"/><path fill="#c8885f" d="M-22 4C-25 -29 25 -29 22 4Q0 13 -22 4Z"/><path stroke="#ffdeb4" fill="none" d="M-13 -6Q-9 -12 -3 -12"/>`,
  Olive:
    circle(0, 0, 18, '#44304b', '#291b29') +
    circle(0, 0, 8, '#ffde76', '#291b29') +
    '<path d="M-11 -6Q-7 -13 -1 -13" stroke="#a68ca1" fill="none"/>',
  Basil:
    '<path fill="#3fb05a" stroke="#175839" d="M-15 15Q-24 -15 17 -21Q24 18 -12 17Z"/><path d="M-19 22L9 -10M-5 5L-6 -8M-4 4L8 5" fill="none" stroke="#1b6033"/>',
  Pepper:
    '<path stroke="#276735" d="M-11 -13Q0 -32 11 -13Q34 -11 16 8Q16 28 0 18Q-16 28 -16 8Q-34 -11 -11 -13ZM-6 -5Q0 -15 6 -5Q14 -6 8 5Q6 13 0 9Q-6 13 -8 5Q-14 -6 -6 -5Z" fill-rule="evenodd" fill="#a6cd46"/>',
  Pineapple:
    '<path d="M-17 17L-10 -18L12 -18L20 16Q4 24 -17 17Z" fill="#ffe83d" stroke="#bc6818"/><path d="M-7 10L-4 -10M7 9L4 -10" fill="none" stroke="#f8b319"/>',
};
function food(type: Topping) {
  return `<g stroke="${ink}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round">${foods[type]}</g>`;
}
export const thumbnail = (type: Topping) => at(0, 0, food(type), -12, 1.9);

const pin = `<rect x="-135" y="-12" width="270" height="24" rx="10" fill="#ed7652" stroke="${ink}" stroke-width="5"/>
 <rect x="-91" y="-30" width="182" height="60" rx="17" fill="#ecaa5c" stroke="${ink}" stroke-width="5"/>
 <rect x="-79" y="-18" width="155" height="10" rx="5" fill="#ffda8e"/><path d="M-68 24H68" stroke="#d78549" stroke-width="5"/>`;
const spoon = `<rect x="0" y="-10" width="131" height="20" rx="10" fill="#8dbfd5" stroke="${ink}" stroke-width="5"/>
 <ellipse rx="46" ry="31" fill="#d8eef5" stroke="${ink}" stroke-width="5"/>
 <ellipse rx="37" ry="24" fill="#cd3829"/><path d="M-23 -6Q-14 -15 2 -14" fill="none" stroke="#ff906a" stroke-width="6" stroke-linecap="round"/>`;
const cheese = `<path d="M-89 39V-15L30 -75Q92 -68 96 -22V37L-89 51Z" stroke="${ink}" fill="#ffca3d" stroke-width="6"/>
 <path d="M-89 -15L30 -75Q92 -68 96 -22L-89 -15Z" fill="#ffe783" stroke="${ink}" stroke-width="6"/>
 ${circle(-55, 12, 12, '#ef9323')}${circle(21, 14, 18, '#ef9323')}${circle(69, 3, 10, '#ef9323')}`;
const cutter = `<rect x="10" y="-14" width="130" height="28" fill="#ee6743" stroke="${ink}" stroke-width="6" rx="13"/>${circle(0, 0, 51, '#bee1ed', ink, 6)}${circle(0, 0, 15, '#f9f4df', ink, 5)}<path d="M-37 -4Q-34 -30 -7 -35" fill="none" stroke="white" stroke-width="8" stroke-linecap="round"/>`;
export function tool(id: 'roll' | 'sauce' | 'cheese' | 'cut') {
  const illustration =
    id === 'roll'
      ? at(150, 100, pin, -25)
      : id === 'sauce'
        ? at(110, 119, spoon, -30)
        : id === 'cheese'
          ? at(150, 110, cheese, -8)
          : at(89, 121, cutter, -28);
  return `<svg class="k-big" aria-hidden="true" viewBox="0 0 300 200">${illustration}</svg>`;
}

const wood =
  circle(240, 240, 231, '#a76540', ink, 6) +
  circle(240, 234, 227, '#e8ac67', ink, 4) +
  circle(240, 234, 202, '#f1bb79', '#ad6b3d', 4) +
  repeat(7, (i) =>
    at(
      240,
      234,
      `<path d="M-31 -212Q0 -216 44 -211" fill="none" stroke="#c3874d" stroke-width="4" stroke-linecap="round"/>`,
      i * 52,
    ),
  );
const cheeseShreds = repeat(76, (i) =>
  at(
    0,
    0,
    at(
      0,
      18 + ((i * 67) % 124),
      `<rect x="-12" y="-5" width="26" height="10" rx="4" fill="${['#ffe999', '#fff6d4', '#ffd659'][i % 3]}"/>`,
      i * 83,
    ),
    i * 137.5,
  ),
);
function crust(p: Pizza) {
  const r = 98 + p.rolled * 28;
  return (
    circle(0, 6, r, '#9e4929', ink, 5) +
    circle(0, 0, r, p.baked ? '#ec993d' : '#ffdf9e', ink, 5) +
    (p.rolled === 3
      ? repeat(27, (i) =>
          at(
            0,
            0,
            `<ellipse cx="0" cy="-174" rx="${i % 3 === 1 ? 10 : 6}" ry="4" fill="${p.baked ? '#af562c' : '#eab86c'}"/>`,
            (i * 360) / 27,
          ),
        )
      : `<path d="M${-r * 0.77} -7 Q${-r * 0.8} ${-r * 0.6} -11 ${-r * 0.77}" stroke="#fff0ca" stroke-width="14" stroke-linecap="round" fill="none"/>`)
  );
}
export function pizza(p: Pizza, preview = false) {
  const state = stage(p);
  const toppings = p.pieces.map(({ x, y, type }, i) => at(x, y, food(type), i * 43)).join('');
  const cuts = repeat(p.cuts, (i) =>
    at(0, 0, '<path d="M0 -185V185" stroke="#633421" stroke-width="7"/>', (360 * i) / p.slices),
  );
  const overlay =
    state === 'roll'
      ? at(0, 55 - p.rolled * 52, pin, -7)
      : state === 'sauce'
        ? at(0, 0, spoon, -48)
        : state === 'cut'
          ? at(
              0,
              0,
              `<path d="M0 -189V189" stroke="${ink}" stroke-width="5" stroke-dasharray="10 10"/>${at(0, -161, cutter, 0, 0.53)}`,
              (360 * p.cuts) / p.slices,
            )
          : '';
  const sauce = p.sauce
    ? circle(0, 0, 41 * p.sauce + 42, '#dc4330', '#b42b22', 3) +
      circle(0, 0, 41 * p.sauce + 21, 'none', '#f56b38', 9)
    : '';
  const melted =
    circle(0, 0, 154, '#ffd365') +
    repeat(48, (i) =>
      at(
        0,
        0,
        circle(0, 15 + ((i * 31) % 125), i % 3 ? 9 : 6, i % 3 ? '#ffe285' : '#e7a649'),
        i * 137.5,
      ),
    );
  const cheeseLayer = p.cheese
    ? p.baked
      ? melted
      : circle(0, 0, 149, '#ffe897') + cheeseShreds
    : '';
  const name = p.pieces.length ? p.pieces.map((t) => t.type).join(', ') : 'Plain';
  const label = state === 'roll' ? 'Dough' : `${name} pizza`;
  return `<svg viewBox="0 0 480 480" ${preview ? '' : 'data-surface'} role="img" aria-label="${label}">
 ${preview ? '' : wood}${at(240, 234, crust(p) + sauce + cheeseLayer + toppings + cuts + (preview ? '' : overlay), 0, preview ? 1.22 : 1)}
 ${p.served ? gleams() : ''}</svg>`;
}
