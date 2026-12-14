import {
  type Activity,
  type ActivityContext,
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
const events = [
  ['🌞', 'Wake up', 420],
  ['🥣', 'Breakfast', 450],
  ['📚', 'Story time', 600],
  ['🥗', 'Lunch', 0],
  ['🎨', 'Painting', 135],
  ['🚲', 'Bike ride', 255],
  ['🍽️', 'Dinner', 390],
  ['🌙', 'Bedtime', 510],
] as const;
const wrap = (minutes: number) => ((minutes % 720) + 720) % 720;
export function clockTime(t: number) {
  return (Math.floor(wrap(t) / 60) || 12) + ':' + String(wrap(t) % 60).padStart(2, '0');
}
export function clockMark(x: number, y: number) {
  const dx = x * 720 - 187,
    dy = y * 360 - 180;
  if (Math.hypot(dx, dy) < 25 || Math.hypot(dx, dy) > 182) return -1;
  return (Math.round((Math.atan2(dx, -dy) * 6) / Math.PI) + 12) % 12;
}
function hand(angle: number, length: number, short: boolean, active: boolean) {
  const stroke = short ? '#203e69' : '#be4827',
    w = short ? 17 : 10;
  return `<g transform="rotate(${angle})">
 <path d="M0 13V-${length}" stroke="white" stroke-width="${w + 5}" stroke-linecap="round"/>
 <path d="M0 13V-${length}" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round"/>
 ${active ? `<circle cy="-${length}" r="13" fill="#ffda54" stroke="${stroke}" stroke-width="5"/>` : ''}</g>`;
}
function clockFace(time: number, hour: boolean) {
  return at(
    187,
    180,
    '<circle r="169" cy="4" fill="#143651"/><circle r="168" fill="#4398ac" stroke="#143651" stroke-width="5"/>' +
      '<circle r="151" fill="#fffdf4" stroke="#19516c" stroke-width="4"/>' +
      repeat(
        60,
        (i) =>
          `<path d="M0 -146V${i % 5 ? -141 : -135}" transform="rotate(${i * 6})" stroke="#296382" stroke-width="${i % 5 ? 2 : 4}"/>`,
      ) +
      repeat(12, (i) => {
        const a = (i * Math.PI) / 6;
        return text(Math.sin(a) * 116, 10 - Math.cos(a) * 116, String(i || 12), 30);
      }) +
      hand(time / 2, 69, true, hour) +
      hand(time * 6, 99, false, !hour) +
      '<circle r="10" fill="#f6b538" stroke="#173657" stroke-width="4"/>',
  );
}
export function create(): Activity {
  let round = 0,
    time = 360,
    hour = true,
    free = false;
  let lastMark = -1;
  const goal = () => events[round]![2];
  function setTime(value: number, ctx: ActivityContext) {
    const old = time;
    time = wrap(value);
    if (old !== time && !free && time === goal()) {
      ctx.tone(523);
      ctx.tone(659, 0.32, 'sine', 0.12);
    }
  }
  return {
    render() {
      const [symbol, event] = events[round]!,
        done = !free && time === goal();
      const title = free
        ? 'Explore'
        : done
          ? round === 0
            ? 'Time to wake up!'
            : 'Time for ' + event.toLowerCase() + '!'
          : event + ' at ' + clockTime(goal());
      const art =
        sky('#a7dbf9', '#ffe9b4') +
        '<path d="M0 285Q208 203 497 286T720 249V360H0Z" fill="#d9c2ef"/>' +
        clockFace(time, hour) +
        glyph(536, 84, free ? '🕰️' : symbol, 102) +
        tag(535, 174, title, 327) +
        at(
          535,
          264,
          '<rect x="-128" y="-48" width="256" height="96" rx="24" fill="#183952"/>' +
            text(0, 22, clockTime(time), 67, '#fffbdd'),
        ) +
        text(535, 343, hour ? 'Short hand • hours' : 'Long hand • minutes', 22);
      return board(
        done
          ? `It’s ${clockTime(time)}. You matched the clock!`
          : free
            ? 'Choose a hand and move it around the clock.'
            : `Set the clock to ${clockTime(goal())} ${round === 0 ? 'to wake up' : 'for ' + event.toLowerCase()}.`,
        canvas(
          art,
          `Clock showing ${clockTime(time)}. The ${hour ? 'short' : 'long'} hand is selected.`,
          true,
        ),
        `<div class="ds-wide">Move a hand</div>` +
          button('hour', 'Short hand', hour) +
          button('minute', 'Long hand', !hour) +
          button('minus', hour ? '− 1 hour' : '− 5 min') +
          button('plus', hour ? '+ 1 hour' : '+ 5 min') +
          `<div class="ds-wide clock-tip">${hour ? 'Point to the hour.' : 'Each number adds five minutes.'}</div>` +
          (free ? '' : button('next', done ? 'Next activity →' : 'Another time')) +
          button('free', free ? 'Match a time' : 'Free play', free),
      );
    },
    act(id, ctx) {
      if (id === 'free') free = !free;
      if (id === 'next') {
        round = (round + 1) % events.length;
        hour = goal() % 60 === time % 60;
      }
      if (id === 'hour' || id === 'minute') hour = id === 'hour';
      if (id === 'plus' || id === 'minus')
        setTime(time + (id === 'plus' ? 1 : -1) * (hour ? 60 : 5), ctx);
    },
    point(x, y, phase, ctx) {
      if (phase === 'end' || phase === 'cancel') {
        lastMark = -1;
        return;
      }
      const mark = clockMark(x, y);
      if (mark < 0 || mark === lastMark) return;
      let value = Math.floor(time / 60) * 60 + mark * 5;
      if (hour) value = mark * 60 + (time % 60);
      else if (phase === 'move' && lastMark >= 0) {
        // A continuous sweep past twelve also moves the short hand.
        if (mark - lastMark < -6) value += 60;
        if (mark - lastMark > 6) value -= 60;
      }
      lastMark = mark;
      setTime(value, ctx);
      ctx.refresh();
    },
  };
}
