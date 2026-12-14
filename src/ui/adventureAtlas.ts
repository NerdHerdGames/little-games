import { caption, icon } from './adventureArt';

// Schematic atlas shared by the puzzle and map pins. The globe uses geographic coordinates.
export const continents: readonly [string, string, number, number, number, number, string][] = [
  [
    'North America',
    'M51 80L125 46 204 60 262 43 247 100 203 134 167 181 199 216 158 202 99 140 85 97Z',
    145,
    106,
    47,
    -103,
    '#ed9b71',
  ],
  [
    'South America',
    'M195 211L241 210 291 254 266 299 232 316 209 376 194 314 196 281 173 246Z',
    227,
    262,
    -14,
    -59,
    '#82ce9b',
  ],
  [
    'Europe',
    'M352 133L365 105 392 105 422 62 463 71 458 132 424 135 415 151 396 135 363 154Z',
    416,
    112,
    50,
    19,
    '#e8b4e7',
  ],
  [
    'Africa',
    'M361 157L423 148 467 210 503 206 469 249 464 296 431 324 400 239 360 232 333 195Z',
    411,
    209,
    6,
    21,
    '#ffd469',
  ],
  [
    'Asia',
    'M463 71L528 42 637 55 744 86 702 124 687 113 648 182 609 191 627 239 576 194 542 235 515 169 479 199 442 149 458 132Z',
    560,
    121,
    35,
    95,
    '#a2c978',
  ],
  [
    'Australia',
    'M637 284L681 260 699 273 713 250 741 300 721 335 695 307 631 316Z',
    687,
    294,
    -25,
    134,
    '#f1929a',
  ],
  [
    'Antarctica',
    'M36 426L95 408 156 413 211 386 281 406 366 398 410 409 466 390 607 401 687 393 770 427Z',
    435,
    416,
    -81,
    0,
    '#fcfbf1',
  ],
];
export const places: readonly [string, string, string, number, number, string, string, string][] = [
  [
    'France',
    'Eiffel Tower',
    'This tall tower in Paris is built from iron.',
    49,
    2,
    '#153a82',
    '#fff',
    '#eb4747',
  ],
  ['Italy', 'Colosseum', 'This round arena stands in Rome.', 42, 12, '#15925c', '#fff', '#e34545'],
  ['Japan', 'Mount Fuji', 'This snowy peak is a volcano.', 35, 139, '#fff', '#bb163f', '#fff'],
  [
    'Canada',
    'CN Tower',
    'This tower looks out over a lake in Toronto.',
    44,
    -79,
    '#d52635',
    '#fff',
    '#d52635',
  ],
  [
    'India',
    'Taj Mahal',
    'This white marble building stands beside a river in Agra.',
    27,
    78,
    '#f3a452',
    '#fff',
    '#228341',
  ],
  [
    'Egypt',
    'Pyramids of Giza',
    'These ancient stone pyramids are near the Nile.',
    30,
    31,
    '#d92d32',
    '#fff',
    '#222',
  ],
  [
    'Brazil',
    'Sugarloaf Mountain',
    'A cable car travels up this mountain in Rio.',
    -23,
    -43,
    '#179544',
    '#ffdc26',
    '#24419a',
  ],
  [
    'Australia',
    'Sydney Opera House',
    'Its roofs look like great white sails.',
    -34,
    151,
    '#193879',
    '#fff',
    '#e83b41',
  ],
];
export function atlas(visible = (i: number) => i >= 0, labels = false): string {
  return (
    '<rect width="800" height="440" fill="#a9dcf5"/>' +
    continents
      .map(
        ([name, path, x, y, , , color], i) =>
          `<path d="${path}" fill="${visible(i) ? color : '#def2fb'}" stroke="#254f6e" stroke-width="3" stroke-linejoin="round" stroke-dasharray="${visible(i) ? 'none' : '7 6'}"/>${labels ? caption(x, y, name, 17) : ''}`,
      )
      .join('')
  );
}
export function pin(lat: number, lon: number): string {
  return icon(400 + lon * 2.05, 220 - lat * 2.02 - 18, '📍', 48);
}
export function banner(i: number): string {
  const [name, , , , , a, b, c] = places[i]!;
  const stripes = [a, b, c]
    .map((s, j) => `<rect x="${j * 30}" width="30" height="60" fill="${s}"/>`)
    .join('');
  const marks = [
    '',
    '',
    '<circle cx="45" cy="30" r="18" fill="#bd1941"/>',
    icon(45, 30, '🍁', 26),
    '<circle cx="45" cy="30" r="9" fill="none" stroke="#183c79" stroke-width="2"/>' +
      Array.from(
        { length: 12 },
        (_, j) =>
          `<path stroke="#183c79" stroke-width=".7" d="M45 21V39" transform="rotate(${j * 15} 45 30)"/>`,
      ).join(''),
    caption(45, 35, '♛', 15, '#9e7223'),
    '<path fill="#ffd129" d="M7 30L45 5 83 30 45 55Z"/><circle cx="45" cy="30" r="15" fill="#243a85"/><path d="M31 26Q49 26 59 36" fill="none" stroke="white" stroke-width="3"/>',
    '<path d="M0 0L43 29M0 29L43 0M20 0V30M0 15H43" stroke="white" stroke-width="6"/><path d="M0 0L43 29M0 29L43 0M20 0V30M0 15H43" stroke="#da2a49" stroke-width="3"/>' +
      [
        [20, 53],
        [67, 14],
        [60, 30],
        [78, 26],
        [70, 53],
        [73, 38],
      ]
        .map(([x, y]) => caption(x!, y!, '★', 10, 'white'))
        .join(''),
  ];
  const base =
    i === 4 || i === 5
      ? `<g transform="translate(90) scale(1.5 .6667) rotate(90)">${stripes}</g>`
      : i <= 1
        ? stripes
        : i === 3
          ? `<rect width="90" height="60" fill="white"/><path d="M11 0V60M79 0V60" stroke="${a}" stroke-width="22"/>`
          : `<rect width="90" height="60" fill="${a}"/>`;
  return `<svg viewBox="0 0 90 60" width="88" style="display:block;margin:auto;border:1px solid #203550" aria-label="Flag of ${name}">${base}${marks[i]}</svg>`;
}
