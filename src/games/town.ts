import type { GameSpec } from '../core/Activity';
import { create as iceCreamParlor } from './ice-cream-parlor';
import { create as pizzaMaker } from './pizza-maker';
import { create as bowling } from './bowling';
export const town: readonly GameSpec[] = [
  {
    id: 'ice-cream-parlor',
    title: 'Ice Cream Parlor',
    symbol: '🍨',
    description: 'Stack scoops, add toppings and serve a favorite sundae.',
    categories: ['town'],
    create: iceCreamParlor,
  },
  {
    id: 'pizza-maker',
    title: 'Pizza Maker',
    symbol: '🍕',
    description: 'Roll dough, add toppings, bake and slice your own pizza.',
    categories: ['town'],
    create: pizzaMaker,
  },
  {
    id: 'bowling',
    title: 'Bowling',
    symbol: '🎳',
    description: 'Aim down the lane and roll the ball to knock over pins.',
    categories: ['town'],
    create: bowling,
  },
];
