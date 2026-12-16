import { WORLDS } from './rules';

export interface LabelAnchor {
  x: number;
  y: number;
  radius: number;
  top: number | undefined;
}

const width = 74;
const height = 20;

// Place the Sun first, then each planet in orbital order. Never cover another world.
export function placeLabels(anchors: LabelAnchor[], w: number, h: number): void {
  for (const anchor of anchors) anchor.top = undefined;
  for (const anchor of anchors) {
    const { x, y, radius } = anchor;
    if (x < width / 2 || x > w - width / 2 || y < 0 || y > h) continue;
    for (let side = 0; side < 2; side++) {
      const top = side === 0 ? y + radius + 3 : y - radius - height - 3;
      if (top < 0 || top + height > h) continue;
      let blocked = false;
      for (const other of anchors) {
        if (other === anchor) continue;
        const dx = Math.abs(x - other.x);
        if (
          (dx < width / 2 + other.radius + 2 &&
            Math.abs(top + height / 2 - other.y) < height / 2 + other.radius + 2) ||
          (other.top !== undefined && dx < width + 3 && Math.abs(top - other.top) < height + 3)
        ) {
          blocked = true;
          break;
        }
      }
      if (!blocked) {
        anchor.top = top;
        break;
      }
    }
  }
}

/** Shared by WebGL and picture view. All measurements are in CSS pixels. */
export class OrbitLabels {
  private readonly anchors = ['Sun', ...WORLDS.map((p) => p.name)].map((name) => {
    const label = document.createElement('span');
    label.textContent = name;
    label.className = 'solar-orbit-world-label';
    label.style.width = `${width}px`;
    label.style.height = `${height}px`;
    label.hidden = true;
    return { label, x: 0, y: 0, radius: 0, top: undefined as number | undefined };
  });

  constructor(host: HTMLElement) {
    for (const { label } of this.anchors) host.append(label);
  }

  project(index: number, x: number, y: number, radius: number): void {
    const anchor = this.anchors[index]!;
    anchor.x = x;
    anchor.y = y;
    anchor.radius = radius;
  }

  render(w: number, h: number, overview: boolean): void {
    // Close-ups already have the selected name in the heading.
    if (overview) placeLabels(this.anchors, w, h);
    for (const { label, x, top } of this.anchors) {
      label.hidden = !overview || top === undefined;
      if (!label.hidden)
        label.style.transform = `translate(${Math.round(x - width / 2)}px,${Math.round(top!)}px)`;
    }
  }
}
