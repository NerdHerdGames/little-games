import type { GameSpec } from '../core/Activity';
import { create as match } from './expression-match';
import { create as explore } from './feelings-explorer';

export const feelings: readonly GameSpec[] = [
  {
    id: 'expression-match',
    title: 'Expression Match',
    categories: ['feelings'],
    symbol: '😊',
    description: 'Match animal faces and find the words for their expressions.',
    create: match,
  },
  {
    id: 'feelings-explorer',
    title: 'Feelings Explorer',
    categories: ['feelings'],
    symbol: '💞',
    description: 'Choose how a friend might feel and explore what they could do.',
    create: explore,
  },
];
