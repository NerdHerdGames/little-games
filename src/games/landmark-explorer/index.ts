import { row, stage, icon, note, panel, landscape } from '../../ui/adventureArt';
import { type Activity, button } from '../../core/Activity';

import { places, atlas, pin } from '../../ui/adventureAtlas';
const sights = [
  '<path d="M360 70L380 70Q390 210 487 337L432 337Q370 231 308 337H255Q350 220 360 70Z M341 193H401M310 245H434" fill="#ad876a" stroke="#654738" stroke-width="9"/>',
  '<path d="M129 319V137Q245 75 385 150T674 165V319Z" fill="#e4ad7d"/>' +
    [0, 1]
      .map((r) =>
        Array.from(
          { length: 8 },
          (_, i) =>
            `<path d="M${150 + 65 * i} ${228 + r * 82}v-30a20 20 0 0 1 40 0v30Z" fill="#623e33"/>`,
        ).join(''),
      )
      .join(''),
  '<path d="M67 349L349 72H443L760 349Z" fill="#4f74a4"/><path d="M218 201L349 72H443L580 197L469 155 423 198 351 152Z" fill="white"/>',
  '<path d="M362 340L391 147V32H406V147L431 340Z" fill="#f9f0cf"/><ellipse cx="398" cy="148" rx="83" ry="29" fill="#496687"/><ellipse cx="398" cy="137" rx="81" ry="19" fill="#e36e56"/>',
  '<path fill="#fffdf4" d="M210 330V180H302Q242 121 398 30Q556 124 488 180H595V330ZM130 330V140H162V330ZM642 330V140H674V330Z"/><path fill="#654951" d="M345 330V247Q395 169 447 247V330Z"/>',
  '<path d="M68 345L270 62 474 345ZM365 345L539 147 721 345Z" fill="#ffc778"/><path d="M270 62L474 345H330ZM539 147L721 345H606Z" fill="#ac6639"/>',
  '<path d="M26 354Q180 340 264 113C303 3 465 8 513 165L628 354Z" fill="#748475"/><path d="M334 61L800 174" stroke="#192b54" stroke-width="7"/>' +
    icon(628, 167, '🚠', 80),
  '<path fill="#fffcf4" stroke="#80a5b1" stroke-width="5" d="M124 330Q108 207 52 135Q264 134 322 330M269 330Q263 175 154 75Q433 78 460 330M392 330Q397 114 660 65Q546 185 551 330M518 330Q568 167 755 157Q671 228 672 330Z"/>',
];
export function create(): Activity {
  let i = 0,
    map = false;
  return {
    render() {
      const [country, title, detail, lat, lon] = places[i]!;
      return panel(
        stage(map ? atlas() + pin(lat, lon) : landscape() + sights[i], title),
        note(title) +
          `<div class="adv-paper"><b>${country}</b>${detail}</div>` +
          row(button('prev', '‹ Back'), button('next', 'Next ›')) +
          button('map', map ? 'See the landmark' : 'See the map', map),
      );
    },
    act(id) {
      if (id === 'map') map = !map;
      else i = (i + (id === 'prev' ? 7 : 1)) % 8;
    },
  };
}
