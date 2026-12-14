import { matchRounds, symbolScene } from '../../core/discovery';
const pairs = [
  ['🐤', 'Chick', '🐔 Hen'],
  ['🐮', 'Calf', '🐄 Cow'],
  ['🐱', 'Kitten', '🐈 Cat'],
  ['🐶', 'Puppy', '🐕 Dog'],
  ['🐑', 'Lamb', '🐑 Sheep'],
  ['🐷', 'Piglet', '🐖 Pig'],
  ['🐴', 'Foal', '🐎 Horse'],
  ['🐥', 'Duckling', '🦆 Duck'],
] as const;
export const create = () =>
  matchRounds(
    pairs.map(([young, name, answer]) => ({
      clue: `Where is this little ${name.toLowerCase()}’s parent?`,
      answer,
      fact: `A baby ${answer.split(' ')[1]!.toLowerCase()} is called a ${name.toLowerCase()}.`,
      art: symbolScene(young, name),
    })),
    'Find my family',
  );
