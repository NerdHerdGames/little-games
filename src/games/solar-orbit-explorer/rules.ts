import { modelExtent, modelPitch } from '../../core/planetShapes';
import { FACTS_BY_PLANET } from '../../data/planets';
import type { ViewGesture } from '../../input/ActionState';

// Display sizes and spacing are deliberately compressed; speeds preserve faster inner orbits.
export const PLANETS = [
  {
    id: 'mercury',
    name: 'Mercury',
    radius: 0.18,
    orbit: 2.1,
    speed: 4,
    phase: 0.4,
    color: 0xa9a39b,
    detail: 'A small, rocky world close to the Sun.',
    fact: 'Mercury is the smallest planet and travels around the Sun fastest.',
  },
  {
    id: 'venus',
    name: 'Venus',
    radius: 0.3,
    orbit: 3.1,
    speed: 3,
    phase: 2.5,
    color: 0xe7b866,
    detail: 'Thick clouds wrap this bright planet.',
    fact: 'Venus is the hottest planet. Its thick atmosphere traps heat.',
  },
  {
    id: 'earth',
    name: 'Earth',
    radius: 0.32,
    orbit: 4.1,
    speed: 2.2,
    phase: 4.4,
    color: 0x4f9dde,
    detail: 'Blue oceans, land, and icy poles. Our home in space!',
    fact: 'Earth takes about one year to travel around the Sun.',
  },
  {
    id: 'mars',
    name: 'Mars',
    radius: 0.24,
    orbit: 5.1,
    speed: 1.75,
    phase: 1.5,
    color: 0xc5684e,
    detail: 'Meet our rusty red, rocky neighbor.',
    fact: 'Mars has two small moons named Phobos and Deimos.',
  },
  {
    id: 'jupiter',
    name: 'Jupiter',
    radius: 0.7,
    orbit: 7,
    speed: 1,
    phase: 3.5,
    color: 0xd2a679,
    detail: 'Look for stripes and a big swirling storm.',
    fact: 'Jupiter is the largest planet. Its Great Red Spot is a giant storm.',
  },
  {
    id: 'saturn',
    name: 'Saturn',
    radius: 0.57,
    orbit: 9.2,
    speed: 0.8,
    phase: 5.4,
    color: 0xe3c983,
    detail: 'A gas giant surrounded by beautiful rings.',
    fact: 'Saturn’s rings are made of many pieces of ice and rock.',
  },
  {
    id: 'uranus',
    name: 'Uranus',
    radius: 0.43,
    orbit: 11.2,
    speed: 0.6,
    phase: 0.9,
    color: 0x91d7dc,
    detail: 'A pale blue ice giant far from the Sun.',
    fact: 'Uranus spins on its side, like a rolling ball.',
  },
  {
    id: 'neptune',
    name: 'Neptune',
    radius: 0.42,
    orbit: 13,
    speed: 0.45,
    phase: 4.1,
    color: 0x557bdc,
    detail: 'A deep blue world at the edge of the planet family.',
    fact: 'Neptune is the farthest planet from the Sun. A year there lasts about 165 Earth years.',
  },
] as const;

// Keep the two classifications separate. Orbit spacing and speeds are compressed for the tablet.
export const DWARF_PLANETS = [
  {
    id: 'ceres',
    name: 'Ceres',
    radius: 0.125,
    orbit: 6.05,
    speed: 1.35,
    phase: 2.7,
    color: 0xaba5a0,
  },
  {
    id: 'pluto',
    name: 'Pluto',
    radius: 0.165,
    orbit: 14.4,
    speed: 0.35,
    phase: 3.23,
    color: 0xd6b38a,
  },
  {
    id: 'haumea',
    name: 'Haumea',
    radius: 0.157,
    orbit: 15.55,
    speed: 0.31,
    phase: 5.03,
    color: 0xcfe9ef,
  },
  {
    id: 'makemake',
    name: 'Makemake',
    radius: 0.138,
    orbit: 16.65,
    speed: 0.29,
    phase: 1.93,
    color: 0xc67c5a,
  },
  {
    id: 'eris',
    name: 'Eris',
    radius: 0.16,
    orbit: 17.85,
    speed: 0.19,
    phase: 5.98,
    color: 0xe8edf1,
  },
] as const;
export const WORLDS = [...PLANETS, ...DWARF_PLANETS] as const;
export type Planet = (typeof WORLDS)[number];
export type ViewTarget = 'system' | 'sun' | Planet['id'];
export const MAIN_TARGETS: readonly ViewTarget[] = ['system', 'sun', ...PLANETS.map((p) => p.id)];
export const VIEW_TARGETS: readonly ViewTarget[] = [
  ...MAIN_TARGETS,
  ...DWARF_PLANETS.map((p) => p.id),
];
export const isDwarf = (id: ViewTarget): id is (typeof DWARF_PLANETS)[number]['id'] =>
  DWARF_PLANETS.some((p) => p.id === id);

export function outerRadius(planet: Planet) {
  return planet.radius * modelExtent(planet.id);
}
export const isViewTarget = (value: string): value is ViewTarget =>
  VIEW_TARGETS.some((target) => target === value);
export const SUN_RADIUS = 0.95;
export interface ExplorerState {
  target: ViewTarget;
  yaw: number;
  pitch: number;
  zoom: number;
  spin: number;
  focusSpin: number;
  phases: readonly number[];
  playing: boolean;
  showOrbit: boolean;
}
const TAU = Math.PI * 2;
const wrap = (value: number): number => ((value % TAU) + TAU) % TAU;
const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value));
export const createExplorer = (): ExplorerState => ({
  target: 'system',
  yaw: 0,
  pitch: 0.65,
  zoom: 1,
  spin: 0,
  focusSpin: 0,
  phases: WORLDS.map((p) => p.phase),
  playing: true,
  showOrbit: true,
});
export const changeView = (state: ExplorerState, target: ViewTarget): ExplorerState => ({
  ...state,
  target,
  // Start close-ups on recognizable landmarks without moving the worlds in their orbits.
  focusSpin: target === 'system' ? 0 : state.spin,
  yaw: 0,
  pitch: target === 'system' ? 0.65 : target === 'sun' ? 0.28 : modelPitch(target),
  zoom: 1,
});
export const moveView = (state: ExplorerState, gesture: ViewGesture): ExplorerState => {
  if (![gesture.rotateX, gesture.rotateY, gesture.zoom].every(Number.isFinite)) return state;
  return {
    ...state,
    yaw: wrap(state.yaw + gesture.rotateX),
    pitch: clamp(state.pitch + gesture.rotateY, -1.15, 1.15),
    zoom: clamp(state.zoom * Math.exp(clamp(gesture.zoom, -2, 2)), 0.65, 2.2),
  };
};
export const advanceExplorer = (
  state: ExplorerState,
  seconds: number,
  reducedMotion: boolean,
): ExplorerState => {
  if (!state.playing || reducedMotion || !Number.isFinite(seconds) || seconds <= 0) return state;
  return {
    ...state,
    spin: (state.spin + seconds * 0.055) % (100 * TAU),
    phases: WORLDS.map((planet, index) =>
      wrap((state.phases[index] ?? planet.phase) - seconds * 0.06 * planet.speed),
    ),
  };
};
export const stepPlanets = (state: ExplorerState): ExplorerState => ({
  ...advanceExplorer({ ...state, playing: true }, 2, false),
  playing: false,
});
export const planetPosition = (planet: Planet, phase: number) => ({
  x: Math.cos(phase) * planet.orbit,
  y: 0,
  z: Math.sin(phase) * planet.orbit,
});
// A lower viewing angle lets the orbits fill a wide, short stage.
export function viewPitch(state: ExplorerState, aspect: number): number {
  return state.target === 'system' ? state.pitch * clamp(1.4 / aspect, 0.68, 1) : state.pitch;
}

/** Fit the outer orbit to both axes of a 36-degree perspective camera at default zoom. */
export function viewDistance(state: ExplorerState, aspect = 1): number {
  if (state.target !== 'system') {
    const planet = WORLDS.find((p) => p.id === state.target);
    const radius = planet ? outerRadius(planet) : SUN_RADIUS;
    return (radius * 4.5 * Math.max(1, 1 / aspect)) / state.zoom;
  }
  const radius = WORLDS[WORLDS.length - 1]!.orbit + 0.6;
  const focal = 1 / Math.tan(Math.PI / 10);
  const pitch = viewPitch(state, aspect);
  const tilt = Math.cos(pitch);
  const horizontal = Math.hypot(focal / aspect, tilt);
  const vertical = Math.abs(Math.sin(pitch)) * focal + tilt;
  // At 2.2x zoom the camera must still remain outside the outermost orbit.
  return (radius * Math.max(horizontal, vertical, 2.35)) / state.zoom;
}

export const worldFacts = (target: ViewTarget) => {
  if (isDwarf(target)) {
    const world = DWARF_PLANETS.find((p) => p.id === target)!;
    const [first, second, fact] = FACTS_BY_PLANET[target];
    return { title: world.name + ' · Dwarf planet', detail: first + ' ' + second, fact };
  }
  const planet = PLANETS.find((p) => p.id === target);
  if (planet) return { title: `Hello, ${planet.name}!`, detail: planet.detail, fact: planet.fact };
  return target === 'sun'
    ? {
        title: 'Meet our star',
        detail: 'The Sun shines at the center of our solar system.',
        fact: 'The Sun is a star. Its light and warmth help life on Earth.',
      }
    : {
        title: 'Our solar system',
        detail: 'Eight planets and five dwarf planets travel around the Sun.',
        fact: 'The inner planets travel around the Sun faster than the outer planets.',
      };
};
