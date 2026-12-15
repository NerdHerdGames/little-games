import { button } from '../core/Activity';
import { cells, x, y, near } from '../core/engineering';

export const ink = '#193854',
  yellow = '#ffcf52',
  blue = '#55bee7',
  green = '#79d6a6',
  pink = '#fb8175',
  grape = '#ba99f4',
  paper = '#fffaf0';
export function group(a: number, b: number, s: string, angle = 0, scale = 1) {
  return `<g transform="translate(${a} ${b}) rotate(${angle}) scale(${scale})">${s}</g>`;
}
export function line(d: string, color: string, width = 3, dash = '') {
  return `<path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" ${dash ? `stroke-dasharray="${dash}"` : ''}/>`;
}
export function rect(
  a: number,
  b: number,
  w: number,
  h: number,
  color: string,
  r = 6,
  stroke = ink,
) {
  return `<rect x="${a}" y="${b}" width="${w}" height="${h}" rx="${r}" fill="${color}" stroke="${stroke}"/>`;
}
export function disc(a: number, b: number, r: number, color: string, stroke = ink) {
  return `<circle cx="${a}" cy="${b}" r="${r}" fill="${color}" stroke="${stroke}"/>`;
}
export function shape(d: string, color: string) {
  return `<path d="${d}" fill="${color}"/>`;
}
export function caption(a: number, b: number, s: string, size = 22, color = ink) {
  return `<text x="${a}" y="${b}" font-size="${size}" font-weight="800" text-anchor="middle" fill="${color}" stroke="none">${s}</text>`;
}
export function badge(a: number, b: number, s: string, color = paper) {
  const width = Math.max(56, s.length * 12 + 26);
  return rect(a - width / 2, b - 19, width, 38, color, 18) + caption(a, b + 7, s, 20);
}
export function repeat(n: number, fn: (i: number) => string) {
  return Array.from({ length: n }, (_, i) => fn(i)).join('');
}
export function svg(body: string, title: string) {
  return `<svg class="en-stage" viewBox="0 0 600 400" role="img" aria-label="${title}" fill="none" stroke="${ink}" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">${body}</svg>`;
}
export function panel(
  status: string,
  art: string,
  tools: string,
  title: string,
  labels?: string[],
  draggable = false,
) {
  const buttons = labels
    ?.map(
      (label, i) =>
        `<button type="button" data-action="cell-${i}" aria-label="${label || 'Empty'} · ${String.fromCharCode(65 + (i % 6))}${Math.floor(i / 6) + 1}"></button>`,
    )
    .join('');
  return `<div class="en"><p role="status" class="ag-note">${status}</p><div class="en-body">
 <div class="en-scroll"><div class="en-scene ${buttons ? 'en-grid' : ''}">${svg(art, title)}${buttons ? `<div class="en-cells"${draggable ? ' data-surface data-cancel-outside' : ''}>${buttons}</div>` : ''}</div></div>
 <div class="en-tools">${tools}</div></div></div>`;
}
export function row(html: string) {
  return `<div class="en-row">${html}</div>`;
}
export function options(names: readonly string[], active = '', prefix = '') {
  return names.map((name) => button(prefix + name, name, name === active)).join('');
}
export function colors(names: string[], selected: number) {
  return names
    .map((c, i) =>
      button(
        'paint' + i,
        `<i class="en-swatch" style="background:${c}"></i>${i + 1}`,
        i === selected,
        'Paint ' + (i + 1),
      ),
    )
    .join('');
}
export function pictureTools(names: string[], active: string, image: (name: string) => string) {
  return names
    .map((name) =>
      button(
        name,
        `<svg viewBox="-50 -50 100 100" aria-hidden="true" stroke="${ink}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="none">${image(name)}</svg>${name}`,
        name === active,
      ),
    )
    .join('');
}
export function board(draw: (i: number) => string, base = '#d2efc3') {
  return (
    rect(0, 0, 600, 400, base, 0, 'none') +
    cells
      .map((i) =>
        group(
          x(i),
          y(i),
          rect(
            -48,
            -48,
            96,
            96,
            i % 2 === Math.floor(i / 6) % 2 ? '#ffffff22' : '#ffffff44',
            10,
            '#22587926',
          ) + draw(i),
        ),
      )
      .join('')
  );
}
export function spokes(i: number, accept: (j: number) => boolean) {
  const edges = near(i).filter(accept);
  return edges.length
    ? edges.map((j) => `M0 0L${(x(j) - x(i)) / 2} ${(y(j) - y(i)) / 2}`).join('')
    : 'M-42 0H42';
}
export function motion(
  visual: string,
  d: string,
  seconds: number,
  still: boolean,
  loop = false,
  rotate = false,
) {
  if (still) return group(...end(d), visual);
  return `<g>${visual}<animateMotion path="${d}" dur="${seconds}s" rotate="${rotate ? 'auto' : '0'}" fill="freeze" repeatCount="${loop ? 'indefinite' : '1'}"/></g>`;
}
// Motion paths are supplied in absolute M/L coordinates.
function end(d: string): [number, number] {
  const values = d.match(/-?[\d.]+/g) ?? [];
  return [Number(values.at(-2)), Number(values.at(-1))];
}
export function spin(visual: string, period: number, still: boolean) {
  return still
    ? visual
    : `<g>${visual}<animateTransform attributeName="transform" type="rotate" from="0" to="${period < 0 ? -360 : 360}" dur="${Math.abs(period)}s" repeatCount="indefinite"/></g>`;
}
export function tree(a: number, b: number, scale = 1) {
  return group(
    a,
    b,
    rect(-6, -2, 12, 31, '#c88552') +
      disc(0, -12, 24, '#54c18f') +
      disc(-6, -20, 10, '#a1e385', 'none'),
    0,
    scale,
  );
}
export function sky(h = 280) {
  return (
    `<defs><linearGradient id="enSky" x2="0" y2="1"><stop stop-color="#95dfff"/><stop offset="1" stop-color="#fff6cd"/></linearGradient></defs>` +
    rect(0, 0, 600, 400, 'url(#enSky)', 0, 'none') +
    disc(512, 63, 35, yellow, 'none') +
    [33, 315]
      .map((a, i) =>
        group(a, 62 + i * 25, shape('M0 14Q-8 -8 18 -7Q35 -40 55 -8Q90 -8 84 14Z', '#ffffff')),
      )
      .join('') +
    group(
      0,
      h,
      shape('M-10 0Q120 -155 310 -40Q465 -138 620 0V410H-10Z', '#8ad6b4') +
        rect(-5, 0, 610, 400, '#b3df89', 0) +
        tree(48, -14, 1.75) +
        tree(564, -23, 1.2),
    )
  );
}
export function wheel(r = 12) {
  return disc(0, 0, r, '#345671') + disc(0, 0, r * 0.47, paper);
}
export function car(color = pink, body = 0, tire = 13) {
  return (
    shape(
      body === 1
        ? 'M-48 0V-37H-4V-28H22L34 -8H43V10H-48Z'
        : body === 2
          ? 'M-48 10V-40H43V10Z'
          : 'M-46 10V-8L-27 -14L-12 -34H16L31 -13L45 -6V10Z',
      color,
    ) +
    shape('M-17 -13L-7 -26H13L22 -13Z', '#d3f8ff') +
    disc(37, 1, 4, yellow) +
    group(-27, 10, wheel(tire)) +
    group(26, 10, wheel(tire))
  );
}
export function engine(color = pink) {
  return (
    rect(-38, -15, 66, 27, color) +
    rect(-32, -39, 34, 35, color) +
    rect(-26, -34, 21, 17, '#c5eeff') +
    rect(10, -31, 10, 18, ink) +
    rect(-39, -43, 47, 8, yellow) +
    disc(28, -3, 9, yellow) +
    group(-22, 12, wheel()) +
    group(12, 12, wheel())
  );
}
export function gear(r: number, fill: string, teeth = 10) {
  return (
    repeat(teeth, (i) => group(0, 0, rect(-8, -r - 6, 16, 18, fill, 2), (i * 360) / teeth)) +
    disc(0, 0, r - 5, fill) +
    repeat(4, (i) => group(0, 0, disc(0, -r * 0.55, r * 0.15, paper), 90 * i)) +
    disc(0, 0, r * 0.18, ink)
  );
}
