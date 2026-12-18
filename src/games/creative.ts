import type { GameSpec } from '../core/Activity';
import { create as symmetryPainter } from './symmetry-painter';
import { create as paperSnowflakes } from './paper-snowflakes';
import { create as stickerWorld } from './sticker-world';
import { create as stainedGlassStudio } from './stained-glass-studio';
import { create as littleMusicMaker } from './little-music-maker';
import { create as bubblePop } from './bubble-pop';
import { create as waterRipples } from './water-ripples';
import { create as magneticParticles } from './magnetic-particles';

export const creative: readonly GameSpec[] = [
  {
    id: 'symmetry-painter',
    title: 'Symmetry Painter',
    symbol: '🦋',
    description: 'Draw one line and see its reflections.',
    categories: ['art'],
    create: symmetryPainter,
  },
  {
    id: 'paper-snowflakes',
    title: 'Paper Snowflakes',
    symbol: '❄️',
    description: 'Fold paper, cut tiny shapes and unfold a snowflake.',
    categories: ['art'],
    create: paperSnowflakes,
  },
  {
    id: 'sticker-world',
    title: 'Sticker World',
    symbol: '🌈',
    description: 'Choose a backdrop and stick your favorite things anywhere.',
    categories: ['art'],
    create: stickerWorld,
  },
  {
    id: 'stained-glass-studio',
    title: 'Stained Glass Studio',
    symbol: '🪟',
    description: 'Place gems in your window and catch the sunshine.',
    categories: ['art'],
    create: stainedGlassStudio,
  },
  {
    id: 'little-music-maker',
    title: 'Little Music Maker',
    symbol: '🎼',
    description: 'Make a tune by putting notes on a beat grid.',
    categories: ['music'],
    create: littleMusicMaker,
  },
  {
    id: 'bubble-pop',
    fitArtwork: true,
    title: 'Bubble Pop',
    symbol: '🫧',
    description: 'Pop bubbles, then make more whenever you like.',
    categories: ['relax'],
    create: bubblePop,
  },
  {
    id: 'water-ripples',
    fitArtwork: true,
    title: 'Water Ripples',
    symbol: '💧',
    description: 'Tap the water and watch circles meet.',
    categories: ['relax'],
    create: waterRipples,
  },
  {
    id: 'magnetic-particles',
    fitArtwork: true,
    title: 'Magnetic Particles',
    symbol: '🧲',
    description: 'Pull and push tiny stars with your finger.',
    categories: ['relax'],
    create: magneticParticles,
  },
];
