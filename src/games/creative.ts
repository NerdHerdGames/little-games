import { create as stickerWorld } from './sticker-world';
import { create as littlePotteryStudio } from './little-pottery-studio';
import { create as symmetryPainter } from './symmetry-painter';
import { create as pixelArtCreator } from './pixel-art-creator';
import { create as makeAMonster } from './make-a-monster';
import { create as paperSnowflakes } from './paper-snowflakes';
import { create as stainedGlassStudio } from './stained-glass-studio';
import { create as littleMusicMaker } from './little-music-maker';
import { create as buildABand } from './build-a-band';
import { create as guitarPlayer } from './guitar-player';
import { create as followTheBeat } from './follow-the-beat';
import { create as soundDetective } from './sound-detective';
import { create as musicalConductor } from './musical-conductor';
import { create as bubblePop } from './bubble-pop';
import { create as interactiveSand } from './interactive-sand';
import { create as waterRipples } from './water-ripples';
import { create as magneticParticles } from './magnetic-particles';
import { create as kaleidoscope } from './kaleidoscope';
import { create as fallingLeaves } from './falling-leaves';
import type { GameSpec } from '../core/Activity';

export const creative: readonly GameSpec[] = [
  {
    id: 'sticker-world',
    title: 'Sticker World',
    symbol: '🌈',
    description: 'Choose a backdrop and stick your favorite things anywhere.',
    categories: ['art'],
    create: stickerWorld,
  },
  {
    id: 'little-pottery-studio',
    title: 'Little Pottery Studio',
    symbol: '🏺',
    description: 'Shape clay on a wheel, then add glaze and patterns.',
    categories: ['art'],
    create: littlePotteryStudio,
  },
  {
    id: 'symmetry-painter',
    title: 'Symmetry Painter',
    symbol: '🦋',
    description: 'Draw one line and see its reflections.',
    categories: ['art'],
    create: symmetryPainter,
  },
  {
    id: 'pixel-art-creator',
    title: 'Pixel Art Creator',
    symbol: '👾',
    description: 'Paint tiny squares to make your own pictures.',
    categories: ['art'],
    create: pixelArtCreator,
  },
  {
    id: 'make-a-monster',
    title: 'Make a Monster',
    symbol: '👁️',
    description: 'Mix and match features to create a funny friend.',
    categories: ['art'],
    create: makeAMonster,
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
    id: 'build-a-band',
    title: 'Build a Band',
    symbol: '🎷',
    description: 'Pick animal musicians, their instruments and rhythms.',
    categories: ['music'],
    create: buildABand,
  },
  {
    id: 'guitar-player',
    title: 'Guitar Player',
    symbol: '🎸',
    description: 'Choose a chord and strum all six strings.',
    categories: ['music'],
    create: guitarPlayer,
  },
  {
    id: 'follow-the-beat',
    title: 'Follow the Beat',
    symbol: '🪘',
    description: 'Watch, listen and echo a rhythm at your own pace.',
    categories: ['music'],
    create: followTheBeat,
  },
  {
    id: 'sound-detective',
    title: 'Sound Detective',
    symbol: '🔍',
    description: 'Listen for a mystery sound and use picture clues.',
    categories: ['music'],
    create: soundDetective,
  },
  {
    id: 'musical-conductor',
    title: 'Musical Conductor',
    symbol: '🎻',
    description: 'Lead a little orchestra and change its speed and volume.',
    categories: ['music'],
    create: musicalConductor,
  },
  {
    id: 'bubble-pop',
    title: 'Bubble Pop',
    symbol: '🫧',
    description: 'Pop bubbles, then make more whenever you like.',
    categories: ['relax'],
    create: bubblePop,
  },
  {
    id: 'interactive-sand',
    title: 'Interactive Sand',
    symbol: '🏖️',
    description: 'Rake patterns or press seashells into soft sand.',
    categories: ['relax'],
    create: interactiveSand,
  },
  {
    id: 'water-ripples',
    title: 'Water Ripples',
    symbol: '💧',
    description: 'Tap the water and watch circles meet.',
    categories: ['relax'],
    create: waterRipples,
  },
  {
    id: 'magnetic-particles',
    title: 'Magnetic Particles',
    symbol: '🧲',
    description: 'Pull and push tiny stars with your finger.',
    categories: ['relax'],
    create: magneticParticles,
  },
  {
    id: 'kaleidoscope',
    title: 'Kaleidoscope',
    symbol: '🔮',
    description: 'Arrange jewels inside a turning mirror.',
    categories: ['relax'],
    create: kaleidoscope,
  },
  {
    id: 'falling-leaves',
    title: 'Falling Leaves',
    symbol: '🍂',
    description: 'Guide leaves with the wind and catch them in a basket.',
    categories: ['relax'],
    create: fallingLeaves,
  },
];
