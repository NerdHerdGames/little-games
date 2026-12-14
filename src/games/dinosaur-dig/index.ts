import { assemble, type PuzzlePiece } from '../../core/discovery';
import { repeat } from '../../ui/discovery';
const pieces: PuzzlePiece[] = [
  {
    name: 'Skull',
    x: 158,
    y: 64,
    art: '<path d="M39 11Q60 -42 -15 -33L-62 -10L-57 12L-17 13L9 28L40 18Z"/><circle cx="8" cy="-9" r="10"/><path d="M-48 22L-42 15M-28 22L-22 15"/>',
  },
  {
    name: 'Neck',
    x: 248,
    y: 112,
    art: '<path d="M-45 -37Q-13 -35 -8 -9T43 34"/><path d="M-36 -48L-42 -29M-12 -29L-22 -13M13 3L-2 16M34 17L27 41"/>',
  },
  {
    name: 'Ribs',
    x: 366,
    y: 162,
    art:
      '<path d="M-76 -15Q4 -59 81 -14"/>' +
      repeat(
        6,
        (i) =>
          `<path stroke-width="8" d="M${-65 + i * 24} ${-17 - Math.sin(i * 0.63) * 17}q-4 57 12 ${59 + Math.sin(i * 0.63) * 27}"/>`,
      ),
  },
  {
    name: 'Tail',
    x: 535,
    y: 154,
    art:
      '<path d="M-87 -6Q2 54 117 -40"/>' +
      repeat(
        7,
        (i) => `<path stroke-width="8" d="M${-66 + i * 25} ${-9 + Math.sin(i * 0.67) * 12}l4 20"/>`,
      ),
  },
  {
    name: 'Front legs',
    x: 294,
    y: 258,
    art: '<path d="M-12 -68L-34 -26L-29 40H-53M12 -43L-4 4L3 57H-21"/><circle cx="-33" cy="-22" r="8"/>',
  },
  {
    name: 'Back legs',
    x: 464,
    y: 253,
    art: '<path d="M-8 -76L-48 -21L-24 39H-54M-1 -61L27 -3L40 59H8"/><circle cx="-44" cy="-20" r="12"/><circle cx="23" cy="-1" r="10"/>',
  },
];
export const create = () => assemble(pieces, 'Long-neck dinosaur', true);
