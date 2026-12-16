import { SHAPES } from '../../core/planetShapes';
import { OrbitLabels } from './OrbitLabels';
import {
  WORLDS,
  outerRadius,
  isDwarf,
  planetPosition,
  SUN_RADIUS,
  viewDistance,
  viewPitch,
  type ExplorerState,
} from './rules';

/** The orbit controls and facts remain usable on tablets without WebGL. */
export class SolarSystemPictureView {
  private readonly labels: OrbitLabels;
  private readonly canvas = document.createElement('canvas');
  private readonly ctx: CanvasRenderingContext2D;
  private readonly observer: ResizeObserver;
  private sizeDirty = true;

  constructor(private readonly host: HTMLElement) {
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Picture view is unavailable.');
    this.ctx = ctx;
    this.canvas.setAttribute('role', 'img');
    this.canvas.setAttribute('aria-label', 'Illustrated Sun, eight planets and five dwarf planets');
    host.replaceChildren(this.canvas);
    this.labels = new OrbitLabels(host);
    this.observer = new ResizeObserver(() => {
      this.sizeDirty = true;
    });
    this.observer.observe(host);
  }
  get needsRender(): boolean {
    return this.sizeDirty;
  }
  render(state: ExplorerState): void {
    const width = Math.max(1, this.host.clientWidth);
    const height = Math.max(1, this.host.clientHeight);
    if (this.sizeDirty) {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      this.canvas.width = width * ratio;
      this.canvas.height = height * ratio;
      this.ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      this.sizeDirty = false;
    }
    const ctx = this.ctx;
    ctx.fillStyle = '#091425';
    ctx.fillRect(0, 0, width, height);
    ctx.fillStyle = '#7a98b7';
    for (let index = 0; index < 100; index += 1)
      ctx.fillRect((index * 137.3) % width, (index * 73.7) % height, 1.3, 1.3);
    const distance = viewDistance(state, width / height);
    const pitch = viewPitch(state, width / height);
    const focal = height / (2 * Math.tan(Math.PI / 10));
    const selectedIndex = WORLDS.findIndex((planet) => planet.id === state.target);
    const selected = WORLDS[selectedIndex];
    const target = selected
      ? planetPosition(selected, state.phases[selectedIndex] ?? selected.phase)
      : { x: 0, y: 0, z: 0 };
    const project = (x: number, z: number) => {
      const dx = x - target.x;
      const dz = z - target.z;
      const forward = dx * Math.sin(state.yaw) + dz * Math.cos(state.yaw);
      const depth = Math.max(0.05, distance - forward * Math.cos(pitch));
      const scale = focal / depth;
      return {
        x: width / 2 + (dx * Math.cos(state.yaw) - dz * Math.sin(state.yaw)) * scale,
        y: height / 2 + forward * Math.sin(pitch) * scale,
        scale,
        depth,
      };
    };
    if (state.target === 'system' && state.showOrbit) {
      ctx.lineWidth = 1;
      for (const planet of WORLDS) {
        ctx.strokeStyle = isDwarf(planet.id) ? '#47365c' : '#344960';
        ctx.beginPath();
        for (let index = 0; index <= 128; index += 1) {
          const point = planetPosition(planet, (index / 128) * Math.PI * 2);
          const p = project(point.x, point.z);
          if (index === 0) ctx.moveTo(p.x, p.y);
          else ctx.lineTo(p.x, p.y);
        }
        ctx.stroke();
      }
    }
    const bodies = [
      { index: 0, id: 'sun', color: 0xffcc57, radius: SUN_RADIUS, position: project(0, 0) },
      ...WORLDS.map((planet, index) => {
        const point = planetPosition(planet, state.phases[index] ?? planet.phase);
        return { index: index + 1, ...planet, position: project(point.x, point.z) };
      }),
    ]
      .filter((body) => state.target === 'system' || state.target === body.id)
      .sort((a, b) => b.position.depth - a.position.depth);
    for (const body of bodies) {
      const { x, y, scale } = body.position;
      const radius = Math.max(3, body.radius * scale);
      const planet = WORLDS[body.index - 1];
      const extent = planet ? (radius * outerRadius(planet)) / planet.radius : radius;
      if (planet && extent > radius) {
        ctx.beginPath();
        ctx.ellipse(
          x,
          y,
          extent,
          extent * 0.35,
          planet.id === 'uranus' ? 1.62 : -0.25,
          0,
          Math.PI * 2,
        );
        ctx.strokeStyle = '#bba373';
        ctx.lineWidth = Math.max(2, radius * (planet.id === 'saturn' ? 0.48 : 0.05));
        ctx.stroke();
      }
      const gradient = ctx.createRadialGradient(
        x - radius * 0.3,
        y - radius * 0.3,
        0,
        x,
        y,
        radius,
      );
      gradient.addColorStop(0, `#${body.color.toString(16).padStart(6, '0')}`);
      gradient.addColorStop(1, body.id === 'sun' ? '#f8a73c' : '#162438');
      ctx.fillStyle = gradient;
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        radius,
        planet ? radius * SHAPES[planet.id].polar : radius,
        planet?.id === 'haumea' ? -0.25 : 0,
        0,
        Math.PI * 2,
      );
      ctx.fill();
      this.labels.project(body.index, x, y, extent);
    }
    this.labels.render(width, height, state.target === 'system');
  }
  dispose(): void {
    this.observer.disconnect();
    this.host.replaceChildren();
  }
}
