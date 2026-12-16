// Axial tilt (degrees), polar to equatorial radius and illustrative rotation rate.
// Ice dwarf poles with limited observations use illustrative orientations.
export const SHAPES = {
  mercury: { tilt: 0.03, polar: 1, rate: 0.1, start: 0 },
  venus: { tilt: 177.4, polar: 1, rate: 0.05, start: 0 },
  earth: { tilt: 23.4, polar: 0.997, rate: 1, start: 0.04 },
  mars: { tilt: 25.2, polar: 0.994, rate: 0.97, start: 0.3 },
  jupiter: { tilt: 3.1, polar: 0.935, rate: 2.4, start: 1.38 },
  saturn: { tilt: 26.7, polar: 0.902, rate: 2.2, start: 0 },
  uranus: { tilt: 97.8, polar: 0.977, rate: 1.4, start: 0 },
  neptune: { tilt: 28.3, polar: 0.983, rate: 1.5, start: -1.15 },
  ceres: { tilt: 4, polar: 0.923, rate: 2.65, start: -1.6 },
  pluto: { tilt: 119.5, polar: 1, rate: 0.16, start: 0.32 },
  haumea: { tilt: 17, polar: 0.49, rate: 4, start: 0 },
  makemake: { tilt: 0, polar: 0.99, rate: 1.1, start: 0 },
  eris: { tilt: 0, polar: 1, rate: 0.1, start: 0 },
} as const;
export type ModelId = keyof typeof SHAPES;
export function modelExtent(id: ModelId): number {
  return id === 'saturn' ? 2.33 : id === 'haumea' ? 1.97 : id === 'uranus' ? 2 : 1;
}
export function modelPitch(id: ModelId) {
  return id === 'jupiter' ? 0 : 0.28;
}
export function modelRotation(id: ModelId, spin: number) {
  const { start, rate } = SHAPES[id];
  return start + spin * rate;
}
