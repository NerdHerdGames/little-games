import { orders, paints, type Mode } from './rules';

const ink = '#193550';
export const svg = (content: string, box = '0 0 240 140') =>
  `<svg aria-hidden="true" viewBox="${box}" fill="none" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${content}</svg>`;
const at = (x: number, y: number, scale: number, body: string, angle = 0) =>
  `<g transform="translate(${x} ${y}) rotate(${angle}) scale(${scale})">${body}</g>`;

const face = `<g fill="${ink}" stroke="none"><ellipse cx="-14" rx="4" ry="6"/><ellipse cx="14" rx="4" ry="6"/>
<g fill="#ff999c"><ellipse cx="-24" cy="7" rx="6" ry="3.5"/><ellipse cx="24" cy="7" rx="6" ry="3.5"/></g></g>
<path d="M-6 6q6 8 12 0" stroke-width="3"/>`;
const star = `<path fill="#ffda43" stroke-width="3" d="M0 -16Q2 -2 13 0Q2 2 0 16Q-2 2 -13 0Q-2 -2 0 -16Z"/>`;
const sparkles =
  at(15, 54, 0.75, star, -9) +
  at(219, 20, 0.72, star, 12) +
  at(225, 92, 0.85, star, 6) +
  '<path d="M44 102l-9 8m3-17-14 2m164-57 6-10" stroke="white" stroke-width="6"/>';

const pail = (color: string, label = '') => `
<path d="M-40 -24L-34 30Q0 47 34 30L40 -24" fill="${color}"/>
<path d="M-33 24Q-2 37 34 22L34 30Q0 47-33 30Z" stroke="none" fill="#132654" opacity=".19"/>
<path d="M-29 -15L-26 11" stroke="white" stroke-width="6" opacity=".58"/>
<path d="M-39 -19Q-62 32 0 29T39 -19" stroke-width="3"/>
<ellipse cy="-25" rx="42" ry="12" fill="#fff"/>
<ellipse cy="-24" rx="34" ry="7" stroke-width="2.5" fill="${color}"/>
<path d="M8 -20q9 2 9 11v8c0 8 12 8 12-1v-12q0-6 5-9" fill="${color}" stroke-width="2.5"/>
${
  label
    ? `<rect x="-22" y="-12" rx="10" width="44" height="34" fill="#fffdf6" stroke-width="3"/>
<text y="12" fill="${ink}" stroke="none" text-anchor="middle" font-size="${label.length > 1 ? 17 : 22}" font-family="Arial,sans-serif">${label}</text>`
    : at(-3, 6, 0.72, face)
}`;
export const can = (id: number) => svg(pail(paints[id]!.hex, paints[id]!.mark), '-48 -41 96 84');

const drop = (
  color: string,
) => `<path fill="${color}" d="M0-54C-8-31-38-14-38 8a38 36 0 0 0 76 0C38-14 8-31 0-54Z"/>
<path d="M-24-5l9-12" stroke="#fff" stroke-width="7" opacity=".75"/>${at(0, 12, 0.95, face)}`;

function bowlArt(color: string, first?: string, second?: string) {
  return `<path d="M-78-16Q-74 27-39 42H39Q74 27 78-16Z" fill="#59c8d4"/>
  <path d="M-62-3Q-50 30 5 40H-36Q-65 28-72-6Z" stroke="none" fill="#fff" opacity=".45"/>
  <ellipse cy="-16" rx="79" ry="23" fill="#fff"/>
  <ellipse cy="-16" rx="68" ry="16" fill="${color}" stroke-width="3"/>
  <g transform="translate(0 -16) scale(1 .22)" stroke="none">
    <g class="cl-swirl">
    <path fill="${first ?? color}" d="M-66 0a66 66 0 0 1 132 0Q30-55 0 0T-66 0"/>
    <path fill="${second ?? color}" d="M-66 0a66 66 0 0 0 132 0Q30-55 0 0T-66 0"/>
    <path d="M-52 4Q-44-54 12-44T47 8Q25 43-10 27" stroke="#fff" stroke-width="9" opacity=".6"/>
    </g>
  </g>${at(0, 19, 0.95, face)}`;
}
export const bowl = (color: string, first?: string, second?: string) =>
  svg(bowlArt(color, first, second), '-84 -44 168 91');

const basket = (color: string) => `<path d="M-48-8l7 44h82l7-44" fill="${color}"/>
<rect x="-52" y="-15" width="104" height="14" rx="6" fill="${color}"/>
<path d="M-29 9v15M29 9v15M-15 9v15M15 9v15M0 9v15" opacity=".5"/>`;
export const bin = (index: number) =>
  svg(basket(['#ffcf53', '#75d4c4', '#c2a6ff'][index]!), '-56 -18 112 58');

const animals = [
  `<g fill="#8fd955"><ellipse rx="48" ry="35"/><circle cx="-27" cy="-24" r="19"/><circle cx="27" cy="-24" r="19"/></g><ellipse fill="#8fd955" rx="44" ry="31" stroke="none"/><g fill="white"><circle cx="-23" cy="-19" r="11"/><circle cx="23" cy="-19" r="11"/></g>${at(0, -18, 1.62, face)}`,
  `<path fill="#ff8844" d="M-41-3L-42-44-17-27Q0-32 17-27L42-44 41-3 48 11Q0 67-48 11Z"/>
 <path fill="white" stroke-width="2.5" d="M-47 10Q-28 0 0 17Q28 0 47 10Q0 66-47 10Z"/>${at(0, 1, 1.18, face)}<ellipse cy="12" fill="${ink}" rx="5" ry="3"/>`,
  `<path fill="#d494f2" d="M-39 1a39 39 0 0 1 78 0q0 16 10 12 11 18-14 19-9 0-13-8-8 23-22 4-14 19-22-4-4 8-13 8-25-1-14-19 10 4 10-12Z"/>${face}<path d="M-24-16l6-6" stroke="white" stroke-width="7"/>`,
  `<path fill="#5fceab" d="M-35 5Q-36-35 2-32Q44-33 39 10L49 36H-39Z"/><path d="M-11-31l-12-12q26-6 34 10" fill="#ffcc45"/><ellipse rx="31" ry="25" fill="#fff"/>${face}<path d="M-10 8Q0-2 10 8L0 22Z" fill="#ffba29"/>`,
];
export const customer = (i: number) => svg(animals[i]!, '-59 -51 118 98');

const wheel = paints
  .map(({ hex }, i) =>
    at(0, 0, 1, `<path d="M0 0L-15-56Q0-60 15-56Z" fill="${hex}" stroke-width="3"/>`, i * 30),
  )
  .join('');
const awning = Array.from(
  { length: 6 },
  (_, i) =>
    `<path transform="translate(${36 + i * 28} 0)" d="M0 13h28v23a14 13 0 0 1-28 0Z" fill="${i % 2 ? '#fff8e3' : '#fa6464'}" stroke-width="3"/>`,
).join('');
const pictures = {
  free:
    at(58, 36, 0.69, pail('#f85357'), 34) +
    at(179, 36, 0.69, pail('#468eff'), -34) +
    '<path d="M92 46l12 33m44-33-12 33" stroke-width="12"/><path d="M92 46l12 33" stroke="#f85357" stroke-width="7"/><path d="M148 46l-12 33" stroke="#468eff" stroke-width="7"/>' +
    at(120, 94, 0.92, bowlArt('#ab6ee6')),
  guess:
    at(159, 58, 0.95, drop('#ff7e59'), 17) +
    at(
      86,
      64,
      1,
      `<path d="M-26 28l-24 30" stroke-width="21"/><path d="M-26 28l-24 30" stroke-width="13" stroke="#ff7b54"/><circle r="44" fill="#70c8fa"/><circle r="35" fill="#f2fdff" stroke-width="3"/><path d="M-12-10C-12-29 15-27 14-12Q14-3 0 3V8" stroke-width="9"/><circle cy="21" r="3" fill="${ink}"/>`,
      -8,
    ),
  make:
    at(66, 72, 0.94, drop('#3888f2'), -12) +
    at(174, 72, 0.94, drop('#ffdb36'), 12) +
    '<path d="M109 70h22m-11-11v22" stroke-width="8"/>',
  wheel: at(120, 70, 1.07, wheel + '<circle r="24" fill="white"/>' + at(0, -3, 0.61, face)),
  sort:
    at(66, 61, 0.64, pail('#ff555a', '●'), -18) +
    at(107, 48, 0.65, pail('#ffda3a', '▲'), 12) +
    at(159, 48, 0.64, pail('#54a1ff', '■'), -14) +
    at(86, 92, 1.02, basket('#ffbc48')) +
    at(158, 93, 1, basket('#69d7c8')),
  shop:
    '<path d="M47 28v90h146V28" fill="#fbe2ac"/><path d="M62 30v78h116V30" fill="#81d8ef"/>' +
    at(120, 81, 0.89, animals[1]!) +
    awning +
    '<rect x="37" y="106" width="166" height="20" rx="6" fill="#ffbf51"/>' +
    at(62, 91, 0.45, pail('#aa6ef3')) +
    at(181, 91, 0.45, pail('#37c889')),
};
export const illustration = (mode: Mode) =>
  svg(
    `<ellipse cx="120" cy="127" rx="84" ry="8" fill="${ink}" stroke="none" opacity=".14"/>${sparkles}${pictures[mode]}`,
  );
const landmarks = [
  `<g fill="#fff"><circle cx="-34" cy="12" r="17"/><circle cx="34" cy="12" r="17"/></g>
  <path d="M-34 12L-14-16H21L1 12H-34M1 12L-18-24M34 12L16-27H27" stroke="currentColor" stroke-width="9"/><path d="M-27-25h18"/>`,
  `<rect x="-45" y="-19" width="90" height="62" fill="currentColor"/><path d="M-56-17L0-61 56-17Z" fill="currentColor"/><rect x="-11" y="10" width="22" height="33" rx="4" fill="#ffdc76"/><g fill="#c7efff"><circle cy="-33" r="9"/><path d="M-36-5h17v20h-17zm55 0h17v20H19Z"/></g>`,
  `<path d="M-36-11L-61-23V23L-36 11M-8-19V-37H8" stroke-width="7" fill="currentColor"/><rect x="-43" y="-24" width="99" height="50" rx="25" fill="currentColor"/><g fill="#c7efff"><circle cx="-18" r="10"/><circle cx="8" r="10"/><circle cx="34" r="10"/></g>`,
  `<path d="M-55 4L-39 28H36L56 4ZM-4-66L-47-6H-4ZM5-48V-6H42Z" fill="currentColor"/>`,
];
export function town(count: number) {
  const places = [
    [75, 99],
    [172, 86],
    [126, 185],
    [298, 113],
  ];
  return svg(
    `<rect width="380" height="230" fill="#c2edff" stroke="none"/>
  <circle cx="334" cy="40" r="23" fill="#ffdb5e" stroke="none"/>
  <path d="M0 100Q48 16 126 97Q204 35 259 133H0" fill="#92d48b" stroke="none"/>
  <path d="M0 127H380V230H0Z" fill="#68cee3" stroke="none"/>
  <path d="M0 116Q211 102 256 147H0" fill="#ffe19a" stroke="none"/>
  <path d="M20 179h29m243-8h48m-84 40h22M35 33h47m-22-10h12" stroke="white" stroke-width="8"/>
  ${landmarks.map((art, i) => `<g style="color:${i < count ? paints[orders[i]!.color].hex : '#fffdfa'}">${at(places[i]![0]!, places[i]![1]!, 1, art)}</g>`).join('')}`,
    '0 0 380 230',
  );
}
