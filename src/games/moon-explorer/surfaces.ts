import { CanvasTexture, SRGBColorSpace } from 'three';
import type { MoonData } from './systems';

export const moonColor = (moon: MoonData): string =>
  ({
    io: '#e7cc78',
    europa: '#e3d1ae',
    ganymede: '#adaba5',
    callisto: '#8f8880',
    titan: '#dbac61',
    triton: '#d3c9bb',
    charon: '#a8a9ad',
    'mk-2': '#716b66',
  })[moon.id] ?? '#bdb7ae';

/** Project-owned illustrative surfaces; never present these as spacecraft photographs. */
export const illustratedSurface = (): CanvasTexture => {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 256;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('Surface drawing is unavailable.');
  let seed = [...'moon'].reduce((value, char) => value * 31 + char.charCodeAt(0), 1) >>> 0;
  const random = (): number => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
  context.fillStyle = '#d4d0c9';
  context.fillRect(0, 0, 512, 256);
  for (let index = 0; index < 450; index += 1) {
    const x = random() * 512,
      y = random() * 256,
      radius = 1 + random() * 12;
    context.globalAlpha = 0.05 + random() * 0.1;
    context.strokeStyle = '#332c2a';
    context.fillStyle = '#fff5dd';
    context.lineWidth = 1.5;
    for (const offset of [-512, 0, 512]) {
      context.beginPath();
      context.ellipse(x + offset, y, radius, radius * 0.7, 0, 0, Math.PI * 2);
      context.fill();
      context.stroke();
    }
  }
  context.globalAlpha = 1;
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
};
