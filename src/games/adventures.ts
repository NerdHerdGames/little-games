import type { GameSpec } from '../core/Activity';
import { create as interactiveEarth } from './interactive-earth';
import { create as continentPuzzle } from './continent-puzzle';
import { create as flagsAroundTheWorld } from './flags-around-the-world';
import { create as landmarkExplorer } from './landmark-explorer';
export const adventures: readonly GameSpec[] = [
  {
    id: 'interactive-earth',
    title: 'Interactive Earth',
    symbol: '🌍',
    categories: ['world'],
    description: 'Spin a textured globe and visit continents, oceans, countries and landmarks.',
    create: interactiveEarth,
  },
  {
    id: 'continent-puzzle',
    title: 'Continent Puzzle',
    symbol: '🗺️',
    categories: ['world', 'puzzles'],
    description: 'Fit seven continent pieces into an ocean map.',
    create: continentPuzzle,
  },
  {
    id: 'flags-around-the-world',
    title: 'Flags Around the World',
    symbol: '🏳️',
    categories: ['world', 'puzzles'],
    description: 'Match each flag with a country and find it on the globe.',
    create: flagsAroundTheWorld,
  },
  {
    id: 'landmark-explorer',
    title: 'Landmark Explorer',
    symbol: '🗼',
    categories: ['world'],
    description: 'Travel between illustrated landmarks and discover a fact about each.',
    create: landmarkExplorer,
  },
];
