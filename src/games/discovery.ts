import type { GameSpec } from '../core/Activity';
import { create as myAquarium } from './my-aquarium';
import { create as animalHabitatExplorer } from './animal-habitat-explorer';
import { create as littleVeterinarian } from './little-veterinarian';
import { create as dinosaurDig } from './dinosaur-dig';
import { create as butterflyGarden } from './butterfly-garden';
import { create as animalTracks } from './animal-tracks';
import { create as babyAnimalMatch } from './baby-animal-match';
import { create as buildAZoo } from './build-a-zoo';
export const discovery: GameSpec[] = [
  {
    id: 'my-aquarium',
    title: 'My Aquarium',
    categories: ['animals'],
    description: 'Choose fish, decorate your tank and feed the school.',
    symbol: '🐠',
    create: myAquarium,
  },
  {
    id: 'animal-habitat-explorer',
    title: 'Animal Habitat Explorer',
    categories: ['animals'],
    description: 'Visit five habitats and look for the animals that live there.',
    symbol: '🐘',
    create: animalHabitatExplorer,
  },
  {
    id: 'little-veterinarian',
    title: 'Little Veterinarian',
    categories: ['animals'],
    description: 'Give furry friends a checkup, a bath and a brush.',
    symbol: '🩺',
    create: littleVeterinarian,
  },
  {
    id: 'dinosaur-dig',
    title: 'Dinosaur Dig',
    categories: ['animals', 'prehistoric'],
    description: 'Uncover fossils, then fit the bones back together.',
    symbol: '🦴',
    create: dinosaurDig,
  },
  {
    id: 'butterfly-garden',
    title: 'Butterfly Garden',
    categories: ['animals', 'nature'],
    description: 'Grow a host plant and follow a hungry caterpillar.',
    symbol: '🦋',
    create: butterflyGarden,
  },
  {
    id: 'animal-tracks',
    title: 'Animal Tracks',
    categories: ['animals'],
    description: 'Follow a trail of prints and meet their maker.',
    symbol: '🐾',
    create: animalTracks,
  },
  {
    id: 'baby-animal-match',
    title: 'Baby Animal Match',
    categories: ['animals'],
    description: 'Bring each baby home and learn its name.',
    symbol: '🐣',
    create: babyAnimalMatch,
  },
  {
    id: 'build-a-zoo',
    title: 'Build a Zoo',
    categories: ['animals'],
    description: 'Plan a home with the right food, water and shelter.',
    symbol: '🦒',
    create: buildAZoo,
  },
];
