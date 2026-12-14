import { habitatBuilder } from '../../core/discovery';
export const create = () =>
  habitatBuilder([
    {
      animal: '🦒',
      name: 'Giraffe',
      place: 'grassland',
      needs: ['🌿 Leaves', '💧 Water', '🌳 Shade'],
      choices: [
        '🌿 Leaves',
        '💧 Water',
        '🌳 Shade',
        '🪨 Rock',
        '🌻 Flower',
        '🌾 Grass',
        'Move out',
      ],
    },
    {
      animal: '🐼',
      name: 'Panda',
      place: 'jungle',
      needs: ['🎋 Bamboo', '💧 Water', '🏡 Den'],
      choices: [
        '💧 Water',
        '🏡 Den',
        '🎋 Bamboo',
        '🪵 Log',
        '🌸 Blossom',
        '🪨 Boulder',
        'Move out',
      ],
    },
    {
      animal: '🐧',
      name: 'Penguin',
      place: 'polar',
      needs: ['🐟 Fish', '🌊 Pool', '🪨 Shelter'],
      choices: ['🪨 Shelter', '🐟 Fish', '🌊 Pool', '🧊 Ice', '🐚 Shell', '❄️ Snow', 'Move out'],
    },
  ]);
