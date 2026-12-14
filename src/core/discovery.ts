import {
  type Activity,
  type Season,
  at,
  board,
  button,
  canvas,
  dots,
  glyph,
  pickIndex,
  repeat,
  scene,
  shuffle,
  sky,
  tag,
  text,
} from '../ui/discovery';

export interface PuzzlePiece {
  name: string;
  x: number;
  y: number;
  art: string;
}

/** Select a piece, then fit it to its silhouette. Both puzzle types accept a second tap on a target number. */
export function assemble(pieces: PuzzlePiece[], label: string, dig = false): Activity {
  let selected = -1;
  let note = '';
  const fitted = new Set<number>();
  const exposed = new Set<number>();
  const order = shuffle(pieces.map((_, i) => i));
  const digging = () => dig && exposed.size < 18;
  function fit(i: number) {
    if (selected < 0 || fitted.has(i)) return;
    if (i !== selected) {
      note = 'Find the outline that matches this piece.';
      return;
    }
    fitted.add(i);
    selected = -1;
    note = '';
  }
  return {
    render() {
      const hidden = digging(),
        complete = fitted.size === pieces.length;
      const diagram = pieces
        .map(({ x, y, art }, i) => {
          const vacant = !hidden && !fitted.has(i);
          return at(
            x,
            y,
            `<g stroke="#fef8df" fill="none" stroke-width="12" stroke-linejoin="round" stroke-linecap="round" opacity="${vacant ? 0.27 : 1}">${art}</g>` +
              (vacant ? tag(0, 0, String(i + 1), 50) : ''),
          );
        })
        .join('');
      const dirt = hidden
        ? repeat(18, (i) =>
            exposed.has(i)
              ? ''
              : at(
                  (i % 6) * 120,
                  Math.floor(i / 6) * 120,
                  `<rect width="120" height="120" fill="${['#d99251', '#e4a25f', '#eab06b'][(i * 7 + Math.floor(i / 6)) % 3]}" /><path d="M14 30l28 -4m18 53 31 -6" stroke="#955838" opacity=".45" stroke-width="9" stroke-linecap="round"/>${glyph(51, 61, i % 3 ? '⋯' : '🪨', 40)}`,
                ),
          )
        : '';
      let controls = order
        .map((i) => (fitted.has(i) ? '' : button('piece' + i, pieces[i]!.name, i === selected)))
        .join('');
      if (selected >= 0)
        controls +=
          `<div class="ds-wide">Which space?</div>` +
          pieces.map((_, i) => (fitted.has(i) ? '' : button('fit' + i, String(i + 1)))).join('');
      if (hidden)
        controls =
          `<div class="ds-wide">🖌️ ${exposed.size} of 18 brushed</div>` +
          button('brush', 'Brush one square');
      const prompt = hidden
        ? 'Brush over the dirt to uncover the fossils.'
        : complete
          ? label + ' assembled!'
          : note || (selected < 0 ? 'Choose a piece.' : 'Tap the matching space or its number.');
      return board(
        prompt,
        canvas(sky('#285375', '#0e3045') + diagram + dirt, label, true),
        complete ? button('again', dig ? 'Dig again' : 'Rebuild') : controls,
        hidden ? '' : dots(pieces.length, fitted.size),
      );
    },
    act(action) {
      if (action === 'again') {
        fitted.clear();
        exposed.clear();
        selected = -1;
        note = '';
      }
      if (action === 'brush' && digging()) {
        for (let i = 0; i < 18; i++)
          if (!exposed.has(i)) {
            exposed.add(i);
            break;
          }
      }
      if (digging()) return;
      const index = pickIndex(action, 'piece'),
        destination = pickIndex(action, 'fit');
      if (pieces[index] && !fitted.has(index)) {
        selected = index;
        note = '';
      }
      if (pieces[destination]) fit(destination);
    },
    point(x, y, phase, ctx) {
      if (phase === 'end') return;
      if (digging()) {
        const tile =
          Math.min(5, Math.max(0, Math.floor(x * 6))) +
          6 * Math.min(2, Math.max(0, Math.floor(y * 3)));
        if (exposed.has(tile)) return;
        exposed.add(tile);
        if (exposed.size === 18) ctx.tone(783, 0.25);
      } else if (phase === 'start' && selected >= 0) {
        const target = pieces[selected]!;
        if (Math.hypot(x * 720 - target.x, y * 360 - target.y) < 83) {
          fit(selected);
          ctx.tone(660);
        } else note = 'Look for a similar shape.';
      } else return;
      ctx.refresh();
    },
  };
}

export interface Habitat {
  animal: string;
  name: string;
  place: Season;
  needs: string[];
  choices: string[];
}
export function habitatBuilder(homes: Habitat[], group = 'Animal'): Activity {
  let index = 0,
    selected = 0;
  const yards = homes.map(() => new Map<string, { x: number; y: number }>());
  function put(x: number, y: number) {
    const item = homes[index]!.choices[selected]!;
    const yard = yards[index]!;
    if (item === 'Move out') {
      for (const [name, pos] of yard) if (Math.hypot(x - pos.x, y - pos.y) < 55) yard.delete(name);
      return;
    }
    yard.set(item, { x: Math.max(45, Math.min(x, 675)), y: Math.max(85, Math.min(y, 305)) });
  }
  return {
    render() {
      const { animal, name, place, needs, choices } = homes[index]!,
        yard = yards[index]!;
      const missing = needs.filter((n) => !yard.has(n));
      const items = [...yard]
        .map(([item, { x, y }]) => glyph(x, y, item.split(' ')[0]!, 90))
        .join('');
      const art = scene(place) + glyph(363, 198, animal, 132) + items + tag(360, 45, name, 320);
      const prompt = missing.length
        ? `Choose a piece and tap the habitat. Still needed • ${missing.join(', ')}`
        : 'A lovely home! Add decorations or visit another friend.';
      const buttons = choices.map((item, i) => button('item' + i, item, i === selected)).join('');
      return board(
        prompt,
        canvas(art, group + ' habitat', true),
        buttons + button('place', 'Place for me') + button('clear', 'Clear habitat'),
        `<div class="ag-tools">${homes.map((h, i) => button('home' + i, h.animal + ' ' + h.name, i === index)).join('')}</div>`,
      );
    },
    act(action) {
      const i = pickIndex(action, 'home'),
        j = pickIndex(action, 'item');
      if (homes[i]) {
        index = i;
        selected = 0;
      }
      if (homes[index]!.choices[j]) selected = j;
      if (action === 'clear') yards[index]!.clear();
      if (action === 'place') {
        put(
          [141, 568, 272, 454, 107, 605][selected % 6]!,
          [200, 175, 282, 282, 100, 280][selected % 6]!,
        );
      }
    },
    point(x, y, phase, ctx) {
      if (phase !== 'start') return;
      put(x * 720, y * 360);
      ctx.tone(470);
      ctx.refresh();
    },
  };
}

export interface Match {
  clue: string;
  answer: string;
  fact: string;
  art: string;
}
export function matchRounds(cards: Match[], caption = 'Find a match'): Activity {
  const deck = shuffle(cards);
  let index = 0,
    hint = '',
    matched = false;
  const choices = (card: Match) =>
    shuffle([card, ...shuffle(cards.filter((c) => c.answer !== card.answer)).slice(0, 3)]);
  let options = choices(deck[index]!);
  return {
    render() {
      const card = deck[index]!;
      const art = card.art + tag(360, 308, matched ? card.answer : caption, 438);
      const buttons = matched
        ? button('next', index === deck.length - 1 ? 'Play again' : 'Next →')
        : options.map((item, i) => button('match' + i, item.answer)).join('');
      return board(
        matched ? card.fact : hint || card.clue,
        canvas(art, caption),
        buttons,
        dots(deck.length, index + Number(matched)),
      );
    },
    act(action, ctx) {
      if (action === 'next' && matched) {
        index = (index + 1) % deck.length;
        options = choices(deck[index]!);
        matched = false;
        hint = '';
        return;
      }
      const answer = options[pickIndex(action, 'match')];
      if (!answer || matched) return;
      matched = answer.answer === deck[index]!.answer;
      if (matched) ctx.tone(660, 0.2);
      else hint = 'Try another. ' + deck[index]!.clue;
    },
  };
}

export function symbolScene(symbol: string, name: string) {
  return (
    sky() +
    `<circle cx="360" cy="133" r="111" fill="#ffffffb8"/>` +
    glyph(360, 128, symbol, 158) +
    text(360, 256, name, 31)
  );
}
