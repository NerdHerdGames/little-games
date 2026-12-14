import { character, type Friend, type Feeling } from '../../ui/feelings';

function block(x: number, y: number, color: string, rotation = 0) {
  return `<rect x="-26" y="-26" width="52" height="52" rx="7" fill="${color}" transform="translate(${x} ${y}) rotate(${rotation})"/>`;
}
const stories: readonly { friend: Friend; text: string; art: string; night?: boolean }[] = [
  {
    friend: 'Bear',
    text: 'Bear gets a gift from a friend.',
    art: `
    <rect x="298" y="123" width="148" height="118" rx="10" fill="#fe8475"/>
    <rect x="288" y="114" width="168" height="34" rx="8" fill="#ffafa1"/>
    <path fill="#ffdb58" d="M359 114H385V241H359ZM372 114C243 98 336 16 372 103C408 16 501 98 372 114Z"/>
    <path d="M271 83L258 68M467 93L480 80M415 43L419 28" stroke="#814687" stroke-width="8"/>`,
  },
  {
    friend: 'Bunny',
    text: 'Bunny’s block tower tumbles down.',
    art: `
    ${block(312, 214, '#f9ca57')}${block(312, 160, '#7eb9ee')}${block(345, 101, '#fc8b85', 22)}
    ${block(377, 209, '#9cdf8c', -8)}${block(430, 157, '#b799dd', 32)}
    <path d="M306 88Q300 58 320 49M371 52Q414 65 423 90" fill="none"/>`,
  },
  {
    friend: 'Fox',
    text: 'Fox is about to sing on stage.',
    art: `
    <path d="M376 241V128M338 241H414" stroke-width="10"/>
    <g transform="translate(370 110) rotate(-39)"><rect x="-20" width="40" height="86" rx="16" fill="#9fa9c2"/>
    <circle r="36" fill="#fcaf6c"/><path d="M-30 -16H30M-34 0H34M-30 16H30" stroke-width="4"/></g>
    <path d="M415 101V40L464 26V84" fill="none" stroke-width="9"/><ellipse cx="402" cy="101" rx="13" ry="10"/><ellipse cx="451" cy="84" rx="13" ry="10"/>`,
  },
  {
    friend: 'Kitten',
    text: 'Kitten finds a butterfly on a flower.',
    art: `
    <path d="M385 245V161M385 227Q321 231 318 188Q357 184 385 227M385 211Q453 218 459 177Q413 173 385 211" fill="#58bf85"/>
    <g transform="translate(385 144)" fill="#fff2cb">${[0, 72, 144, 216, 288].map((a) => `<ellipse cy="-27" rx="19" ry="25" transform="rotate(${a})"/>`).join('')}<circle fill="#ffc648" r="21"/></g>
    <g transform="translate(326 85) rotate(-25)"><path d="M0 0Q-44 -82 -49 -29Q-45 9 -22 11Q-48 40 -21 43Q-6 43 0 15Q6 43 21 43Q48 40 22 11Q45 9 49 -29Q44 -82 0 0Z" fill="#b28cf3"/><path d="M0 20V-27M0 -20L16 -30"/></g>`,
  },
  {
    friend: 'Bear',
    text: 'It starts to rain during Bear’s picnic.',
    art: `
    <path d="M309 98C267 98 263 40 319 46C337 -7 421 6 417 57C487 27 489 100 439 98Z" fill="#93aace"/>
    <path d="M312 118L302 139M355 118L345 139M397 118L387 139M441 118L431 139" stroke="#2988b9" stroke-width="10"/>
    <path d="M330 207C318 134 425 134 413 207" fill="none" stroke-width="11"/>
    <path d="M297 187H445L426 244H316Z" fill="#edac58"/><rect x="291" y="175" width="160" height="24" rx="9" fill="#ffdb80"/>
    <path d="M330 219H413M354 202V242M391 202V242" stroke-width="4"/>`,
  },
  {
    friend: 'Bunny',
    text: 'Bunny tries a new slide for the first time.',
    art: `
    <path d="M294 238V71H371V238M294 115H371M294 161H371M294 207H371" fill="none" stroke-width="12"/>
    <path d="M307 63H381C430 63 386 194 472 194V232C340 232 391 105 352 105H307Z" fill="#ffbb49"/>
    <path d="M296 81V48C296 11 354 11 354 48V81" fill="none" stroke="#b23e57" stroke-width="11"/>`,
  },
  {
    friend: 'Fox',
    text: 'Fox hears fireworks outside at night.',
    night: true,
    art: [
      [361, 96, '#ffc94b'],
      [448, 172, '#ff91b5'],
      [278, 161, '#87dfef'],
    ]
      .map(
        (
          [x, y, color],
          i,
        ) => `<g transform="translate(${x} ${y}) scale(${i ? 0.66 : 1})" stroke="${color}" stroke-width="8">
      ${Array.from({ length: 12 }, (_, n) => `<path d="M0 23V57M0 74V76" transform="rotate(${n * 30})"/>`).join('')}</g>`,
      )
      .join(''),
  },
  {
    friend: 'Kitten',
    text: 'It’s bedtime. Kitten wants one more story.',
    night: true,
    art: `
    <path d="M425 35C373 11 326 70 360 108C380 132 425 132 447 93C389 102 384 54 425 35Z" fill="#ffdf77"/>
    <path d="M273 152Q325 137 367 168Q409 137 461 152V246Q404 232 367 260Q330 232 273 246Z" fill="#fff3d3"/>
    <path d="M367 168V255M292 175L339 182M292 193L339 200M292 211L339 218" fill="none" stroke-width="4"/>
    <path d="M412 168L421 187L440 191L425 205L428 225L411 215L393 225L397 205L382 191L403 187Z" fill="#ffac6d"/>`,
  },
];
export { stories };

export function scene(index: number, mood?: Feeling) {
  const { friend, text, art, night } = stories[index]!;
  return `<svg class="fm-picture" viewBox="0 0 500 307" role="img" aria-label="${text}${mood ? ' ' + friend + ' feels ' + mood.toLowerCase() + '.' : ''}">
    <rect width="500" height="307" fill="${night ? '#43407a' : '#afe6f7'}"/>
    ${night ? '<path stroke="#fff6be" stroke-width="6" stroke-linecap="round" d="M46 47V60M39 54H53M215 64V78M208 71H222M302 34V44M297 39H307"/>' : '<path d="M-20 102Q-10 42 46 61C58 7 126 4 138 61Q215 24 229 102Z" fill="#fffdf3"/>'}
    <path d="M0 189Q130 100 295 187T550 174V307H0Z" fill="${night ? '#6d64a4' : '#79c8aa'}"/>
    <path d="M0 235Q231 169 500 221V307H0Z" fill="${night ? '#9592cf' : '#b9e899'}"/>
    <ellipse cx="368" cy="246" rx="106" ry="12" fill="#12364d22"/>
    <g stroke="#302741" stroke-width="6" stroke-linejoin="round" stroke-linecap="round">${art}</g>
    ${character(friend, mood, 135, friend === 'Bunny' ? 168 : 148, friend === 'Bunny' ? 1.28 : 1.52)}
  </svg>`;
}
