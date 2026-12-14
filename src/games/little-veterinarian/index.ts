import {
  type Activity,
  board,
  button,
  canvas,
  glyph,
  options,
  pickIndex,
  repeat,
  sky,
  tag,
} from '../../ui/discovery';
const pets = [
  ['🐕', 'Pip'],
  ['🐈', 'Mochi'],
  ['🐇', 'Clover'],
] as const;
const tools = ['🩺 Listen', '🔍 Check paws', '🫧 Wash', '🪮 Brush', '🧣 Scarf'];
const findings = [
  'A steady thump-thump!',
  'All paws checked.',
  'Bubbles washed the mud away!',
  'Soft, fluffy fur!',
  'A cozy scarf for the trip home.',
];

export function create(): Activity {
  let selected = 0,
    last = -1;
  const visits = pets.map(() => new Set<number>());
  return {
    render() {
      const [animal, name] = pets[selected]!,
        done = visits[selected]!;
      const art =
        sky('#b9e9e3', '#edfffd') +
        `<path d="M0 245H720V360H0Z" fill="#e2bd95"/>
   <rect x="125" y="194" width="470" height="134" fill="#5688a4" rx="32" stroke="#173952" stroke-width="4"/>
   <rect x="115" y="188" width="490" height="80" fill="#fff9dd" rx="38" stroke="#173952" stroke-width="4"/>` +
        glyph(340, 149, animal, 196) +
        glyph(96, 138, '🪴', 104) +
        glyph(616, 112, '🏥', 101) +
        (!done.has(2) ? repeat(6, (i) => glyph(242 + i * 33, 224 + (i % 2) * 16, '🟤', 19)) : '') +
        (done.has(4) ? glyph(356, 140, '🧣', 86) : '') +
        (last >= 0 ? glyph(485, 120, tools[last]!.split(' ')[0]!, 96) : '') +
        (last === 0
          ? glyph(243, 83, '💓', 55)
          : last === 2
            ? glyph(265, 82, '🫧', 100)
            : done.size === 5
              ? glyph(210, 93, '✨', 79)
              : '') +
        tag(360, 298, `${name} • ${done.size}/5`, 240);
      return board(
        done.size === 5
          ? `${name} is ready to go home. Choose another friend!`
          : (findings[last] ?? 'Pick a pet, then try each care tool.'),
        canvas(art, name + ' at the vet'),
        tools.map((label, i) => button('tool' + i, label, done.has(i))).join('') +
          button('again', 'New visit'),
        `<div class="ag-tools">${options(
          pets.map((p) => p.join(' ')),
          selected,
        )}</div>`,
      );
    },
    act(action, ctx) {
      const i = pickIndex(action),
        tool = pickIndex(action, 'tool');
      if (pets[i]) {
        selected = i;
        last = -1;
      }
      if (action === 'again') {
        visits[selected]!.clear();
        last = -1;
      }
      if (tools[tool]) {
        last = tool;
        visits[selected]!.add(tool);
        ctx.tone(tool === 0 ? 145 : 575, 0.12);
        if (tool === 0) ctx.tone(136, 0.12, 'sine', 0.2);
      }
    },
  };
}
