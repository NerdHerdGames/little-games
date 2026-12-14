import type { GameSpec } from '../core/Activity';
import { create as trainTrackBuilder } from './train-track-builder';
import { create as gearFactory } from './gear-factory';
import { create as blockBuilder } from './block-builder';

export const engineering: readonly GameSpec[] = [
  {
    id: 'train-track-builder',
    title: 'Train Track Builder',
    symbol: '🚂',
    description: 'Build rails, add a switch and send the train on a trip.',
    categories: ['building'],
    create: trainTrackBuilder,
  },
  {
    id: 'gear-factory',
    title: 'Gear Factory',
    symbol: '⚙️',
    description: 'Mesh spinning wheels and power the toy factory.',
    categories: ['building'],
    create: gearFactory,
  },
  {
    id: 'block-builder',
    title: 'Block Builder',
    symbol: '🧱',
    description: 'Drop wooden blocks, arches, ramps and rollers.',
    categories: ['building'],
    create: blockBuilder,
  },
];
