import { SHAPES } from '../../core/planetShapes';
import { placeLabels, type LabelAnchor } from './OrbitLabels';
import { describe, expect, it } from 'vitest';
import {
  advanceExplorer,
  changeView,
  createExplorer,
  isViewTarget,
  moveView,
  PLANETS,
  DWARF_PLANETS,
  WORLDS,
  MAIN_TARGETS,
  isDwarf,
  outerRadius,
  planetPosition,
  stepPlanets,
  SUN_RADIUS,
  viewDistance,
  viewPitch,
  VIEW_TARGETS,
  worldFacts,
} from './rules';

describe('Sun and Planet Explorer', () => {
  it('includes five dwarf planets without displacing the eight planet choices', () => {
    expect(DWARF_PLANETS.map((world) => world.id)).toEqual([
      'ceres',
      'pluto',
      'haumea',
      'makemake',
      'eris',
    ]);
    expect(MAIN_TARGETS).toEqual(['system', 'sun', ...PLANETS.map((planet) => planet.id)]);
    expect(new Set(VIEW_TARGETS).size).toBe(15);
    expect(createExplorer().phases).toHaveLength(WORLDS.length);
    for (const dwarf of DWARF_PLANETS) {
      expect(isDwarf(dwarf.id)).toBe(true);
      expect(worldFacts(dwarf.id).title).toContain('Dwarf planet');
      expect(dwarf.orbit).toBeGreaterThan(
        dwarf.id === 'ceres' ? PLANETS[3].orbit : PLANETS[7].orbit,
      );
    }
    expect(DWARF_PLANETS[0].orbit).toBeLessThan(PLANETS[4].orbit);
  });

  it('frames rings and restores the starting longitude without resetting the orbit', () => {
    const state = advanceExplorer(createExplorer(), 100, false);
    expect(SHAPES.uranus.tilt).toBeGreaterThan(90);
    expect(SHAPES.haumea.polar).toBeLessThan(0.6);
    for (const world of WORLDS) {
      const close = changeView(state, world.id);
      expect(close.spin - close.focusSpin).toBe(0);
      expect(close.phases).toBe(state.phases);
      expect(viewDistance(close) * Math.sin(Math.PI / 10)).toBeGreaterThan(outerRadius(world));
      expect(changeView(close, 'system').focusSpin).toBe(0);
    }
  });
  it('contains the eight planets in increasing distance order with faster inner orbits', () => {
    expect(PLANETS.map((planet) => planet.id)).toEqual([
      'mercury',
      'venus',
      'earth',
      'mars',
      'jupiter',
      'saturn',
      'uranus',
      'neptune',
    ]);
    for (let index = 1; index < PLANETS.length; index += 1) {
      expect(PLANETS[index]!.orbit).toBeGreaterThan(PLANETS[index - 1]!.orbit);
      expect(PLANETS[index]!.speed).toBeLessThan(PLANETS[index - 1]!.speed);
    }
    for (const planet of PLANETS) {
      for (let phase = 0; phase < Math.PI * 2; phase += 0.1) {
        const point = planetPosition(planet, phase);
        expect(Math.hypot(point.x, point.y, point.z)).toBeCloseTo(planet.orbit, 10);
      }
    }
  });
  it('advances by elapsed time and keeps orbit angles bounded', () => {
    let smallFrames = createExplorer();
    for (let frame = 0; frame < 300; frame += 1)
      smallFrames = advanceExplorer(smallFrames, 1 / 60, false);
    const oneFrame = advanceExplorer(createExplorer(), 5, false);
    oneFrame.phases.forEach((phase, index) =>
      expect(smallFrames.phases[index]).toBeCloseTo(phase, 10),
    );
    expect(smallFrames.spin).toBeCloseTo(oneFrame.spin, 10);
    const longTime = advanceExplorer(createExplorer(), 10000, false);
    for (const phase of longTime.phases) {
      expect(phase).toBeGreaterThanOrEqual(0);
      expect(phase).toBeLessThan(Math.PI * 2);
    }
  });
  it('respects pause and still view, but allows deliberate manual steps', () => {
    const state = createExplorer();
    expect(advanceExplorer(state, 10, true)).toBe(state);
    const paused = { ...state, playing: false };
    expect(advanceExplorer(paused, 10, false)).toBe(paused);
    for (const time of [NaN, Infinity, -1, 0])
      expect(advanceExplorer(state, time, false)).toBe(state);
    const stepped = stepPlanets(paused);
    expect(stepped.playing).toBe(false);
    stepped.phases.forEach((phase, index) => expect(phase).not.toBe(state.phases[index]));
    expect(advanceExplorer(stepped, 10, true)).toBe(stepped);
  });
  it('provides facts and safe camera framing for every target without resetting orbits', () => {
    const state = { ...createExplorer(), yaw: 2, zoom: 2, playing: false, showOrbit: false };
    for (const target of VIEW_TARGETS) {
      expect(isViewTarget(target)).toBe(true);
      expect(worldFacts(target).fact.length).toBeGreaterThan(15);
      const changed = changeView(state, target);
      expect(changed).toMatchObject({ target, yaw: 0, zoom: 1, playing: false, showOrbit: false });
      expect(changed.phases).toBe(state.phases);
      const radius = WORLDS.find((p) => p.id === target)?.radius ?? SUN_RADIUS;
      expect(viewDistance({ ...changed, zoom: 2.2 })).toBeGreaterThan(radius);
    }
    expect(isViewTarget('moon')).toBe(false);
    expect(isViewTarget('constructor')).toBe(false);
  });
  it('clamps touch gestures and rejects non-finite input', () => {
    const state = createExplorer();
    const near = moveView(state, { rotateX: 100, rotateY: 100, zoom: 100 });
    expect(near.zoom).toBe(2.2);
    expect(near.pitch).toBe(1.15);
    expect(near.yaw).toBeGreaterThanOrEqual(0);
    expect(near.yaw).toBeLessThan(Math.PI * 2);
    let far = state;
    for (let count = 0; count < 10; count += 1)
      far = moveView(far, { rotateX: -100, rotateY: -100, zoom: -100 });
    expect(far.zoom).toBe(0.65);
    expect(far.pitch).toBe(-1.15);
    expect(moveView(state, { rotateX: NaN, rotateY: 0, zoom: 0 })).toBe(state);
  });
  it('keeps the entire outer orbit in view on tall and short stages until zoomed', () => {
    for (const aspect of [0.55, 1, 1.35, 1.6, 2.25, 3]) {
      for (const pitch of [-1.15, -0.65, 0, 0.65, 1.15]) {
        const state = { ...createExplorer(), pitch };
        const angle = viewPitch(state, aspect);
        const distance = viewDistance(state, aspect);
        const outer = DWARF_PLANETS[4];
        for (let index = 0; index < 72; index++) {
          const { x, z } = planetPosition(outer, (index * Math.PI) / 36);
          const halfHeight = (distance - z * Math.cos(angle)) * Math.tan(Math.PI / 10);
          expect(Math.abs(x) + outer.radius).toBeLessThan(halfHeight * aspect);
          expect(Math.abs(z * Math.sin(angle)) + outer.radius).toBeLessThan(halfHeight);
        }
        expect(viewDistance({ ...state, zoom: 2.2 }, aspect)).toBeGreaterThan(
          outer.orbit + outer.radius,
        );
      }
    }
  });

  it('places names clear of edges, planets and earlier labels on each frame', () => {
    const anchors: LabelAnchor[] = [
      { x: 90, y: 60, radius: 10, top: undefined },
      { x: 130, y: 60, radius: 10, top: undefined },
      { x: 130, y: 60, radius: 10, top: undefined },
      { x: 10, y: 40, radius: 10, top: undefined },
      { x: 240, y: 110, radius: 5, top: undefined },
    ];
    placeLabels(anchors, 300, 120);
    expect(anchors.map((anchor) => anchor.top)).toEqual([73, 27, undefined, undefined, 82]);
    anchors[1]!.y = 90;
    placeLabels(anchors, 150, 120);
    expect(anchors[0]!.top).toBe(27);
    expect(anchors.slice(1).every((anchor) => anchor.top === undefined)).toBe(true);
  });
});
