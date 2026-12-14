import { row, note, panel, shuffle } from '../../ui/adventureArt';
import { type Activity, button } from '../../core/Activity';

import { places, banner } from '../../ui/adventureAtlas';
const flags = [0, 1, 2, 3, 4, 6];
export function create(): Activity {
  let order = shuffle(flags),
    round = 0,
    feedback = '',
    matched = false;
  function options() {
    return [order[round]!, order[(round + 2) % 6]!, order[(round + 3) % 6]!].sort((a, b) => a - b);
  }
  return {
    render() {
      const i = order[round]!,
        [country, , , lat, lon] = places[i]!;
      const angle = (lon * Math.PI) / 180;
      const map = `<div class="adv-globe"><div class="adv-orb" style="background-position:${50 - lon / 3.6}% 50%;--turn:${angle}rad"><span style="top:${50 - lat / 1.8}%">📍</span></div></div>`;
      return panel(
        map,
        note(matched ? country + ' is marked on Earth.' : 'Which country flies this flag?') +
          `<div class="adv-banner">${banner(i)}</div>` +
          note(feedback || `Flag ${round + 1} of 6`) +
          (matched
            ? button('next', 'Next flag ›')
            : row(...options().map((n) => button(String(n), places[n]![0])))),
      );
    },
    act(id, ctx) {
      if (id === 'next') {
        round = (round + 1) % 6;
        if (!round) order = shuffle(flags);
        matched = false;
        feedback = '';
      } else if (+id === order[round]) {
        matched = true;
        feedback = places[+id]![1];
        ctx.tone(660);
      } else feedback = 'Look at the stripes and shapes. Try another country.';
    },
  };
}
