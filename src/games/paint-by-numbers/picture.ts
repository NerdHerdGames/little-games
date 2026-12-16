export const ART_WIDTH = 1000;
export const ART_HEIGHT = 700;

export const COLORS = [
  { name: 'Red', hex: '#e95555' },
  { name: 'Orange', hex: '#f6a044' },
  { name: 'Yellow', hex: '#f5d45c' },
  { name: 'Green', hex: '#76b984' },
  { name: 'Blue', hex: '#68afe0' },
  { name: 'Purple', hex: '#a78acb' },
  { name: 'Brown', hex: '#ba8864' },
  { name: 'Gray', hex: '#a4b0bc' },
  { name: 'Off-white', hex: '#ede7db' },
  { name: 'Black', hex: '#222222' },
  { name: 'Cream', hex: '#f2ddb6' },
  { name: 'Golden brown', hex: '#ca8a42' },
  { name: 'Dark gray', hex: '#737d87' },
  { name: 'Rust red', hex: '#c94336' },
  { name: 'Aqua', hex: '#92d9d9' },
  { name: 'Frost', hex: '#edf5fa' },
  { name: 'Pale aqua', hex: '#c5efea' },
  { name: 'Sea blue', hex: '#72bdd5' },
  { name: 'Storm blue', hex: '#427fa6' },
  { name: 'Sand', hex: '#f4d991' },
  { name: 'Ice blue', hex: '#bdd9e9' },
  { name: 'Chestnut', hex: '#925946' },
  { name: 'Stone', hex: '#bcb2a7' },
  { name: 'Peach', hex: '#eac8a4' },
  { name: 'Rose brown', hex: '#ad827b' },
] as const;

export interface Region {
  /** One matching brush contact colors this narrow or tiny section. */
  tapToFill?: boolean;
  path: string;
  color: number;
  x: number;
  y: number;
}
export interface Picture {
  id: string;
  title: string;
  category: CategoryId;
  width: number;
  height: number;
  /** Top-left of the artwork frame; canvas input stays local to this frame. */
  origin?: { x: number; y: number };
  regions: Region[];
  details: string[];
}
export const CATEGORIES = [
  { id: 'space', title: 'Space', subtitle: 'A universe of color', color: '#e9e3f5' },
  { id: 'vehicles', title: 'Vehicles', subtitle: 'Ready, set, create!', color: '#dcecf9' },
  { id: 'animals', title: 'Animals', subtitle: 'Meet your colorful friends', color: '#e3efd9' },
  { id: 'food', title: 'Food', subtitle: 'A little plate of happiness', color: '#fce7d8' },
] as const;
export type CategoryId = (typeof CATEGORIES)[number]['id'];

export const ellipse = (x: number, y: number, rx: number, ry: number, color: number): Region => ({
  path: `M ${x - rx} ${y} a ${rx} ${ry} 0 1 0 ${rx * 2} 0 a ${rx} ${ry} 0 1 0 ${-rx * 2} 0 Z`,
  color,
  x,
  y,
});
export const rect = (x: number, y: number, w: number, h: number, color: number): Region => ({
  path: `M ${x} ${y} h ${w} v ${h} h ${-w} Z`,
  color,
  x: x + w / 2,
  y: y + h / 2,
});
export const shape = (path: string, color: number, x: number, y: number): Region => ({
  path,
  color,
  x,
  y,
});
export const star = (x: number, y: number, size = 30): Region => {
  const points = Array.from({ length: 10 }, (_, i) => {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const radius = i % 2 ? size * 0.48 : size;
    return `${x + Math.cos(angle) * radius} ${y + Math.sin(angle) * radius}`;
  });
  return shape(`M ${points.join(' L ')} Z`, 3, x, y);
};
export const picture = (
  id: string,
  title: string,
  category: CategoryId,
  regions: Region[],
  details: string[] = [],
  size = { width: ART_WIDTH, height: ART_HEIGHT },
): Picture => ({ id, title, category, regions, details, ...size });
