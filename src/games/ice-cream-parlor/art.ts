import type { Flavor, Topping, Sundae, Dish } from './rules';
import { gleams } from '../../ui/kitchen';

const outline = '#533147';
const scoopShape =
  'M-40 13C-43 -12 -29 -37 -3 -39C24 -42 43 -17 40 12C57 23 42 38 27 31C21 41 9 36 4 34Q-10 44 -24 32C-38 42 -58 25 -40 13Z';
const colors: Record<Flavor, [string, string]> = {
  Strawberry: ['#ff95af', '#b6375e'],
  Vanilla: ['#fff3c3', '#d49545'],
  Cocoa: ['#aa6654', '#522f29'],
  Mint: ['#8ef2c4', '#187e72'],
  Mango: ['#ffc446', '#e76827'],
  Berry: ['#bd99fb', '#7045a6'],
};
const group = (x: number, y: number, art: string, scale = 1) =>
  `<g transform="translate(${x} ${y}) scale(${scale})">${art}</g>`;
const dot = (x: number, y: number, r: number, fill: string) =>
  `<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}"/>`;

export function scoop(flavor: Flavor) {
  const [main, dark] = colors[flavor];
  const bits: Record<Flavor, string> = {
    Strawberry: '<path d="M-3 0Q0 -9 3 0Q3 5 0 5T-3 0Z"/>',
    Vanilla: '<path d="M-2 -3L2 2V4H-2Z"/>',
    Cocoa: '<path d="M-4 1L0 -5L5 1L0 5Z"/>',
    Mint: '<path d="M-4 -3L3 -4L5 2L-3 4Z" fill="#5d3e45"/>',
    Mango: '<path d="M-6 3Q-5 -6 7 -4L3 3Z"/>',
    Berry: '<circle r="4"/><circle cx="-2" cy="1" r="1" fill="white"/>',
  };
  return `<path d="${scoopShape}" fill="${main}" stroke="${outline}" stroke-width="3"/>
 <path d="M-38 22Q9 33 23 3Q34 -8 26 -26Q43 -8 38 14C52 28 37 34 26 28Q21 36 4 31Q-10 41 -24 29Q-37 37 -44 25Z" fill="${dark}" opacity=".37"/>
 <path d="M-28 -13Q-21 -28 -5 -29" stroke="white" opacity=".67" stroke-width="7" stroke-linecap="round" fill="none"/>
 <g fill="${dark}">${[
   [-29, 6],
   [-10, -9],
   [9, 2],
   [17, -18],
   [29, 14],
   [-12, 21],
   [8, 21],
 ]
   .map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${i * 73})">${bits[flavor]}</g>`)
   .join('')}</g>`;
}

const sprinkleColors = ['#2e78c1', '#ffdc45', '#ef4772', '#3ac496', '#fc773e'];
const sprinkles = Array.from({ length: 20 }, (_, i) => {
  const x = ((i % 5) - 2) * 13 + (i % 2 ? 3 : -2),
    y = Math.floor(i / 5) * 10 - 14 + ((i * 47) % 7);
  return `<rect x="-5" y="-2" width="10" height="4" rx="2" fill="${sprinkleColors[(i * 7 + Math.floor(i / 5)) % 5]}" stroke="${outline}" stroke-width=".7" transform="translate(${x} ${y}) rotate(${i * 127})"/>`;
}).join('');
const hearts = Array.from(
  { length: 7 },
  (_, i) =>
    `<path d="M0 6C-18 -6 -2 -11 0 -4C4 -12 17 -6 0 6Z" fill="#fa497a" stroke="${outline}" stroke-width="1" transform="translate(${(i % 4) * 17 - 26 + (i >= 4 ? 9 : 0)} ${i >= 4 ? 12 : -6}) rotate(${i % 2 ? -21 : 24})"/>`,
).join('');
const extras: Record<Topping, string> = {
  Sprinkles: sprinkles,
  Hearts: hearts,
  Cherry: `<path d="M0 0Q-4 -24 12 -32" fill="none" stroke="${outline}" stroke-width="4" stroke-linecap="round"/><path fill="#7cd478" stroke="${outline}" stroke-width="2.5" d="M3 -22Q-7 -38 -23 -31Q-18 -16 3 -22Z"/><circle r="15" fill="#f6395b" stroke="${outline}" stroke-width="2.5"/>${dot(-5, -6, 4, '#ffb6b6')}`,
  Fudge: `<path d="M-36 -12Q-29 -35 0 -37Q28 -36 38 -12Q39 0 34 3Q28 5 27 -11Q20 -16 20 5Q19 18 11 16Q5 15 6 -2Q4 -14 -5 -10Q-10 -9 -10 -2Q-17 7 -20 -6Q-27 -15 -27 2Q-30 15 -36 7Z" stroke="${outline}" stroke-width="2.5" fill="#763932"/><path d="M-23 -23Q-18 -30 1 -31" stroke="#d88b69" fill="none" stroke-width="4" stroke-linecap="round"/>`,
  Cream: `<path d="M-24 8Q-40 4 -26 -7Q-28 -16 -18 -17Q-21 -25 -10 -27Q2 -28 -1 -39Q15 -36 15 -24Q26 -22 21 -14Q31 -11 27 -5Q38 10 17 10Z" fill="#fffcf1" stroke="${outline}" stroke-width="2.5"/><path d="M-26 -7Q-9 -5 4 -10M-18 -17Q-8 -15 0 -19M27 -5Q17 -2 10 -3" stroke="#dcb88d" fill="none" stroke-width="3"/>`,
  Wafer: `<g transform="rotate(27)"><rect x="-9" y="-43" width="18" height="84" rx="4" fill="#ffce78" stroke="${outline}" stroke-width="2.5"/>${Array.from({ length: 5 }, (_, i) => `<path d="M-8 ${i * 15 - 31}l16 -9v8l-16 9Z" fill="#a95138"/>`).join('')}</g>`,
};
export function topping(t: Topping) {
  return group(0, t === 'Fudge' || t === 'Cream' || t === 'Cherry' ? 12 : 0, extras[t], 1.15);
}

function bowl(dish: Dish) {
  return dish === 'Cone'
    ? `<path d="M-87 0L-9 169Q0 186 9 169L87 0Z" fill="#fbb761" stroke="#583547" stroke-width="6"/>
 <path d="M-86 1L-4 172Q22 125 14 57Z" fill="#e98836" opacity=".46"/>
 <g stroke="#b3632f" stroke-width="4">${[0, 1, 2, 3, 4, 5, 6]
   .map((i) => {
     const offset = -76 + i * 25,
       length = (78 - offset) / 1.5;
     return `<path d="M${offset} 10l${length} ${length}M${-offset} 10l${-length} ${length}"/>`;
   })
   .join(
     '',
   )}</g><rect x="-97" y="-12" width="194" height="29" rx="13" fill="#ffcf76" stroke="#583547" stroke-width="6"/>`
    : `<path d="M-107 0Q-99 94 -14 104L-10 140L-62 154Q-79 175 0 175T62 154L10 140L14 104Q98 92 107 0Z" fill="#8edcf4" stroke="${outline}" stroke-width="6"/>
 <path d="M-88 22Q-72 74 -30 79M-7 116V137" fill="none" stroke="#e2faff" stroke-width="12" stroke-linecap="round"/>
 <path d="M18 91Q67 79 85 28" fill="none" stroke="#49a1cb" stroke-width="16" stroke-linecap="round"/>
 <rect x="-120" y="-12" width="240" height="30" rx="13" fill="#fff6db" stroke="${outline}" stroke-width="6"/>`;
}
export function dishIcon(d: Dish) {
  return group(0, -35, bowl(d), 0.41);
}
export function dessert(s: Sundae, served = false, animate = false) {
  const y = 326 - (Math.max(1, s.scoops.length) - 1) * 6;
  const top = y - 43 - 75 * (s.scoops.length - 1);
  const wafer = s.extras.includes('Wafer') ? group(315, top - 43, extras.Wafer, 1.62) : '';
  const finish = (['Fudge', 'Sprinkles', 'Hearts', 'Cream', 'Cherry'] as const)
    .map((t) => {
      if (!s.extras.includes(t)) return '';
      const shift =
        t === 'Cream' ? -75 : t === 'Cherry' ? (s.extras.includes('Cream') ? -119 : -82) : 0;
      return group(
        240,
        top + shift,
        extras[t],
        t === 'Cream' ? 1.29 : t === 'Cherry' ? 1.37 : 2.06,
      );
    })
    .join('');
  const emptyScoop = s.scoops.length
    ? ''
    : group(
        240,
        y - 87,
        `
    <path d="${scoopShape}" fill="white" fill-opacity=".68" stroke="#328680" stroke-width="3" stroke-dasharray="6 4"/>
    <path d="M-10 -11C-10 -25 12 -25 12 -11Q12 -5 4 0Q0 2 0 7" fill="none" stroke="#328680" stroke-width="6" stroke-linecap="round"/>
    ${dot(0, 18, 3.5, '#328680')}`,
        2.15,
      );
  return `<svg viewBox="0 -68 480 606" role="img" aria-label="${s.dish} with ${[...s.scoops, ...s.extras].join(', ') || 'no scoops'}">
 <ellipse cx="240" cy="${y + 176}" rx="121" ry="17" fill="#8d514e" opacity=".27"/>
 ${served ? gleams() : ''}${emptyScoop}${group(240, y, bowl(s.dish))}${wafer}
 ${s.scoops.map((flavor, i) => group(240, y - 43 - 75 * i, `<g class="${animate && i === s.scoops.length - 1 ? 'k-arrive' : ''}">${scoop(flavor)}</g>`, 2.15)).join('')}
 ${finish}</svg>`;
}
