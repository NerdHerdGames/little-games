import { AIM_DISTANCE, type Body, type Bowling } from './rules';

const width = 800;
const scale = (z: number) => 67 / (1 + 0.038 * z);
const ground = (z: number) => 493 - (28 * z) / (1 + 0.038 * z);
const across = (x: number, z: number) => width / 2 + x * scale(z);
const number = (n: number) => n.toFixed(2);
const repeat = (n: number, build: (i: number) => string) =>
  Array.from({ length: n }, (_, i) => build(i)).join('');

const defs = `<defs>
<linearGradient id="bw-wall" x2="0" y2="1"><stop stop-color="#182d54"/><stop offset="1" stop-color="#535397"/></linearGradient>
<linearGradient id="bw-floor" x2="0" y2="1"><stop stop-color="#d38e4d"/><stop offset=".33" stop-color="#f5b66a"/><stop offset="1" stop-color="#ffda91"/></linearGradient>
<linearGradient id="bw-ivory"><stop stop-color="#bbc9e1"/><stop offset=".32" stop-color="#fffcf6"/><stop offset=".68" stop-color="#fff"/><stop offset="1" stop-color="#adc7e5"/></linearGradient>
<radialGradient id="bw-ball" cx=".32" cy=".25" r=".75"><stop stop-color="#7edcf8"/><stop offset=".58" stop-color="#3576e6"/><stop offset=".9" stop-color="#293eaf"/><stop offset="1" stop-color="#4a53d3"/></radialGradient>
<radialGradient id="bw-light"><stop stop-color="#fffac7" stop-opacity=".45"/><stop offset="1" stop-color="#fff9a8" stop-opacity="0"/></radialGradient>
<path id="bw-star" d="M0 -23L7 -8 23 -6 11 6 14 22 0 14 -14 22 -11 6 -23 -6 -7 -8Z" fill="#ffdb66" stroke="#162845" stroke-width="3.5"/>
<g id="bw-pin">
<path d="M-14 0Q-29 -10 -14 -44Q-6 -64 -11 -71C-28 -103 28 -103 11 -71Q6 -64 14 -44Q29 -10 14 0Z" fill="url(#bw-ivory)" stroke="#1c2b4a" stroke-width="3.5"/>
<path d="M-10 -66H10L10 -60H-10ZM-11 -56H11L13 -50H-13Z" fill="#e94352"/>
<path d="M-12 -20Q-12 -28 -9 -36" fill="none" stroke="white" stroke-width="5"/>
</g>
<clipPath id="bw-lane"><path d="M221 155H579L749 520H51Z"/></clipPath>
</defs>`;

function side(right: boolean) {
  return `<g transform="${right ? 'translate(800 0) scale(-1 1)' : 'translate(0 0)'}">
 <path d="M0 156H220L46 520H0Z" fill="#384b7c"/>
 <path d="M0 157H134L0 367Z" fill="#f2ac61"/>
 <path d="M0 258L84 157" stroke="#ffda90" stroke-width="24"/>
 <path d="M170 156L-52 547H56L224 156Z" fill="#1c2b4a"/>
 <path d="M182 156L-18 520H32L212 156Z" fill="#53618a"/>
 <path d="M157 158L-29 468" stroke="#f37979" stroke-width="15"/>
 <path d="M155 158L-29 464" stroke="#ffb18c" stroke-width="5"/>
 <path d="M0 48L66 111 125 50 200 126" fill="none" stroke="#ff7d87" stroke-width="19"/>
 <path d="M0 72L66 135 125 74 200 150" fill="none" stroke="#f9cd5e" stroke-width="8"/>
 <path d="M158 0L224 66M177 0L243 66M196 0L262 66" stroke="#76e0cd" stroke-width="7"/>
 <circle cx="69" cy="16" r="90" fill="url(#bw-light)"/>
 <path d="M41 0H97L110 23Q69 36 28 23Z" fill="#f96666" stroke="#1c2b4a" stroke-width="4"/>
 <ellipse cx="69" cy="23" rx="35" ry="6" fill="#fff1ad"/>
 <use href="#bw-star" transform="translate(69 61) scale(.7)"/>
 </g>`;
}
const backdrop =
  defs +
  `
<rect width="800" height="520" fill="url(#bw-wall)"/>
${side(false)}${side(true)}
<rect x="186" y="72" width="428" height="92" rx="19" fill="#101e35" stroke="#88a8c9" stroke-width="5"/>
<path d="M207 86H592" stroke="#71e7de" stroke-width="5"/>
<rect x="278" y="7" width="244" height="53" rx="26" fill="#253459" stroke="#ff8f95" stroke-width="4"/>
${repeat(5, (i) => `<use href="#bw-star" transform="translate(${312 + 44 * i} 33) scale(${i === 2 ? 0.87 : 0.55})"/>`)}
<g clip-path="url(#bw-lane)">
<path d="M0 155H800V520H0Z" fill="url(#bw-floor)"/>
${repeat(17, (i) => `<path d="M${221 + (358 * i) / 17} 155H${221 + (358 * (i + 1)) / 17}L${51 + (698 * (i + 1)) / 17} 520H${51 + (698 * i) / 17}Z" stroke="#be7033" stroke-opacity=".18" stroke-width="1" fill="${i % 3 === 0 ? '#ffefb4' : i % 3 === 1 ? '#ee893f' : '#fff2c6'}" fill-opacity=".17"/>`)}
${repeat(17, (i) => `<path d="M${221 + (358 * i) / 17} 155L${51 + (698 * i) / 17} 520" stroke="#925333" stroke-opacity=".14" stroke-width="1.5"/>`)}
${repeat(7, (i) => `<path transform="translate(${400 + (i - 3) * 53} ${273 + Math.abs(i - 3) * 13})" d="M0 -10L9 11 0 7 -9 11Z" fill="#98512b"/>`)}
${repeat(7, (i) => `<circle cx="${400 + (i - 3) * 64}" cy="389" r="4.4" fill="#915328"/>`)}
<path d="M0 500H800" stroke="#bd5c41" stroke-width="8"/>
</g>
<path d="M221 155L51 520M579 155L749 520" stroke="#844e38" stroke-width="4"/>
`;

export function aimForTouch(x: number, y: number): number {
  // Back-project the tap onto the lane, compensating for perspective.
  const rise = 493 - y * 520;
  const z = rise / Math.max(1, 28 - 0.038 * rise);
  const depth = Math.min(20, Math.max(11, z));
  return (((x * width - width / 2) / scale(depth)) * (AIM_DISTANCE - 1)) / (depth - 1);
}

function pinPosition(pin: Body) {
  const k = scale(pin.z) / 40;
  const lift = (Math.abs(pin.tilt) / 90) * 14;
  return `translate(${number(across(pin.x, pin.z))} ${number(ground(pin.z) - lift)}) scale(${number(k)}) rotate(${number(pin.tilt)})`;
}
function ballPosition(ball: Body) {
  const r = scale(ball.z) * ball.radius;
  return `translate(${number(across(ball.x, ball.z))} ${number(ground(ball.z) - r * 0.86)}) scale(${number(r / 53)})`;
}
function ballRoll(ball: Body) {
  const turn = (ball.z - 1) / ball.radius;
  return `translate(0 ${number(-31 * Math.sin(turn))}) scale(1 ${number(Math.max(0, Math.cos(turn)))})`;
}

export function aimTransform(aim: number) {
  const dx = across(aim, AIM_DISTANCE) - width / 2;
  const dy = 415 - ground(AIM_DISTANCE);
  const angle = (Math.atan2(dx, dy) * 180) / Math.PI;
  return `rotate(${number(angle)}) scale(1 ${number(Math.hypot(dx, dy) / 213)})`;
}

function guide(aim: number) {
  return `<g class="bw-guide" transform="${aimTransform(aim)}">
 <path d="M0 6V-200" stroke="#fff7dc" stroke-width="12" stroke-dasharray="2 24"/>
 <path d="M0 6V-200" stroke="#133467" stroke-width="6" stroke-dasharray="2 24"/>
 <path d="M0 -213L-17 -183 0 -189 17 -183Z" fill="#144687" stroke="white" stroke-width="3"/>
 </g>`;
}
function ballArt(ball: Body) {
  return `<g class="bw-ball" transform="${ballPosition(ball)}">
 <ellipse cx="0" cy="47" rx="57" ry="13" fill="#83492d55"/>
 <circle r="53" fill="url(#bw-ball)" stroke="#1b2850" stroke-width="4"/>
 <g class="bw-holes" fill="#111e59" stroke="#658deb" stroke-width="1.5" transform="${ballRoll(ball)}">
 <circle cx="-10" cy="-9" r="6"/><circle cx="10" cy="-9" r="6"/><circle cx="0" cy="10" r="7"/></g>
 <path d="M-37 -15Q-31 -32 -13 -38" fill="none" stroke="#d8f9ff" stroke-width="8" stroke-opacity=".83"/>
 </g>`;
}

export function lane(game: Bowling) {
  const visible = game.phase === 'aim' || game.phase === 'rolling';
  return `<svg class="bw-lane" viewBox="0 0 800 520" role="img" aria-label="Bowling lane with ${game.standing} pins standing" stroke-linecap="round" stroke-linejoin="round" ${game.phase === 'aim' ? 'data-surface' : ''}>
 ${backdrop}
 ${game.pins.map((pin) => `<g class="bw-pin" transform="${pinPosition(pin)}"><ellipse cx="3" cy="-1" rx="24" ry="6" fill="#56362466"/><use href="#bw-pin"/></g>`).join('')}
 ${game.phase === 'aim' ? `<g transform="translate(400 415)">${guide(game.aim)}</g>` : ''}
 ${visible ? ballArt(game.ball) : `<rect x="157" y="284" height="88" width="486" rx="44" fill="#fff8e7" stroke="#142f4b" stroke-width="5"/><text text-anchor="middle" x="400" y="341" fill="#142f4b" font-size="34">${game.message}</text>`}
 </svg>`;
}

/** Update only moving pieces so that the toolbar and lane stay mounted. */
export function animate(root: HTMLElement, game: Bowling) {
  const ball = root.querySelector('.bw-ball');
  if (game.ball.z > 23) ball?.setAttribute('visibility', 'hidden');
  else {
    ball?.setAttribute('transform', ballPosition(game.ball));
    root.querySelector('.bw-holes')?.setAttribute('transform', ballRoll(game.ball));
  }
  if (game.ball.z < 13) return;
  root.querySelectorAll('.bw-pin').forEach((node, i) => {
    const pin = game.pins[i]!;
    if (!pin.fallen) return;
    node.setAttribute('transform', pinPosition(pin));
    if (pin.z > 23 || Math.abs(pin.x) > 5.5) node.setAttribute('visibility', 'hidden');
  });
}
