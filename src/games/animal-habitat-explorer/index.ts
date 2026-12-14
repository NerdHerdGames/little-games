import {
  type Activity,
  type Season,
  board,
  button,
  canvas,
  glyph,
  options,
  pickIndex,
  scene,
  tag,
} from '../../ui/discovery';

const habitats: { name: string; kind: Season; friends: [string, string, string][] }[] = [
  {
    name: 'Rainforest',
    kind: 'jungle',
    friends: [
      ['🦜', 'Parrot', 'I crack seeds with a curved beak.'],
      ['🦥', 'Sloth', 'I hang upside down in the trees.'],
      ['🐸', 'Tree frog', 'My sticky toe pads help me climb.'],
    ],
  },
  {
    name: 'Desert',
    kind: 'desert',
    friends: [
      ['🐪', 'Camel', 'My hump stores fat.'],
      ['🦎', 'Lizard', 'I bask in the sun to warm up.'],
      ['🦂', 'Scorpion', 'I hide under rocks by day.'],
    ],
  },
  {
    name: 'Ocean',
    kind: 'sea',
    friends: [
      ['🐬', 'Dolphin', 'I come up to breathe air.'],
      ['🐙', 'Octopus', 'I have eight flexible arms.'],
      ['🦀', 'Crab', 'I can walk sideways.'],
    ],
  },
  {
    name: 'Grassland',
    kind: 'grassland',
    friends: [
      ['🦒', 'Giraffe', 'I reach high leaves with my long neck.'],
      ['🦓', 'Zebra', 'I have my own pattern of stripes.'],
      ['🐘', 'Elephant', 'I use my trunk to pick up grass.'],
    ],
  },
  {
    name: 'Arctic',
    kind: 'polar',
    friends: [
      ['🐻‍❄️', 'Polar bear', 'I have large paws for swimming.'],
      ['🦭', 'Seal', 'My layer of fat keeps me warm.'],
      ['🦉', 'Snowy owl', 'My feathers cover even my feet.'],
    ],
  },
];
export function create(): Activity {
  let region = 0,
    friend = -1;
  const seen = new Set<string>();
  return {
    render() {
      const habitat = habitats[region]!,
        detail = habitat.friends[friend];
      const art =
        scene(habitat.kind) +
        tag(360, 47, habitat.name, 260) +
        habitat.friends
          .map(([symbol, name], i) => {
            const x = 164 + i * 196,
              y = i === 1 ? 224 : 159;
            const discovered = seen.has(name);
            return (
              glyph(x, y, symbol, i === friend ? 132 : 94) +
              tag(x, y + 85, discovered ? name : '?', 182)
            );
          })
          .join('');
      const actions = habitat.friends
        .map(([symbol, name], i) =>
          button('animal' + i, symbol + ' ' + (seen.has(name) ? name : 'Look'), i === friend),
        )
        .join('');
      return board(
        detail ? detail[1] + ' • ' + detail[2] : 'Visit a habitat. Look closer at each animal.',
        canvas(art, habitat.name, true),
        options(
          habitats.map((h) => h.name),
          region,
        ) + `<div class="ds-wide">${seen.size} of 15 friends found</div>`,
        `<div class="ag-tools">${actions}</div>`,
      );
    },
    act(action) {
      const r = pickIndex(action),
        f = pickIndex(action, 'animal');
      if (habitats[r]) {
        region = r;
        friend = -1;
      }
      const animal = habitats[region]!.friends[f];
      if (animal) {
        friend = f;
        seen.add(animal[1]);
      }
    },
    point(x, _, phase, ctx) {
      if (phase !== 'start') return;
      friend = Math.max(0, Math.min(2, Math.round((x * 720 - 164) / 196)));
      seen.add(habitats[region]!.friends[friend]![1]);
      ctx.refresh();
    },
  };
}
