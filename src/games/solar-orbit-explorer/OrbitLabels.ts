import { WORLDS } from './rules';

import { width, height, placeLabels } from '../../ui/orbitLabelPlacement';
export { placeLabels, type LabelAnchor } from '../../ui/orbitLabelPlacement';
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
