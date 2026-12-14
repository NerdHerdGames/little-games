import type { GameSpec } from '../core/Activity';
import { create as numberTrail } from './number-trail';
import { create as countingGarden } from './counting-garden';
import { create as letterFactory } from './letter-factory';
import { create as patternTrain } from './pattern-train';
import { create as clockWorkshop } from './clock-workshop';
import { create as littleShopkeeper } from './little-shopkeeper';
import { create as buildASentence } from './build-a-sentence';
import { create as moreOrLess } from './more-or-less';
export const learning: readonly GameSpec[] = [
  {
    id: 'number-trail',
    title: 'Number Trail',
    symbol: '🔢',
    description: 'Follow each number trail, then count the stars.',
    categories: ['learning'],
    create: numberTrail,
  },
  {
    id: 'counting-garden',
    title: 'Counting Garden',
    symbol: '🌱',
    description: 'Plant seeds, water your flowers and pick vegetables for the basket.',
    categories: ['learning'],
    create: countingGarden,
  },
  {
    id: 'letter-factory',
    title: 'Letter Factory',
    symbol: '🔤',
    description: 'Put letters together to discover a hidden picture.',
    categories: ['learning'],
    create: letterFactory,
  },
  {
    id: 'pattern-train',
    title: 'Pattern Train',
    symbol: '🚂',
    description: 'Find what comes next and finish the train.',
    categories: ['learning'],
    create: patternTrain,
  },
  {
    id: 'clock-workshop',
    title: 'Clock Workshop',
    symbol: '🕰️',
    description: 'Turn the hands to tell time and plan your day.',
    categories: ['learning'],
    create: clockWorkshop,
  },
  {
    id: 'little-shopkeeper',
    title: 'Little Shopkeeper',
    symbol: '🪙',
    description: 'Pack each order and count out coins at the market.',
    categories: ['learning'],
    create: littleShopkeeper,
  },
  {
    id: 'build-a-sentence',
    title: 'Build a Sentence',
    symbol: '📖',
    description: 'Arrange word cards and watch a tiny story come to life.',
    categories: ['learning'],
    create: buildASentence,
  },
  {
    id: 'more-or-less',
    title: 'More or Less',
    symbol: '⚖️',
    description: 'Compare two groups and make them balance.',
    categories: ['learning'],
    create: moreOrLess,
  },
];
