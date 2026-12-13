import {
  activities,
  extras,
  families,
  family,
  levels,
  name,
  orders,
  paints,
  recipe,
  wheelOrder,
  type Color,
  type Lab,
  type Mode,
} from './rules';
import { bin, bowl, can, customer, illustration, svg, town } from './art';

function button(id: string, content: string, cls = '', attributes = '') {
  return `<button type="button" class="${cls}" data-action="${id}" ${attributes}>${content}</button>`;
}
const icon = (drawing: string) => svg(drawing, '0 0 40 40');
const arrow = icon('<path d="M15 10l10 10-10 10"/>');
const audioIcon = (muted: boolean) =>
  icon(
    `<path d="M4 15h7L21 6v28l-10-9H4Z" fill="currentColor"/>${muted ? '<path d="M27 15l9 10m0-10-9 10"/>' : '<path d="M27 15q5 5 0 10m5-16q10 11 0 22"/>'}`,
  );
export function header(mode: Mode | undefined, muted: boolean) {
  const title = mode ? activities[mode][0] : 'Color Lab';
  return `<header>
    ${button('back', arrow + `<span>${mode ? 'Color Lab' : 'Library'}</span>`, 'cl-back', `aria-label="Back to ${mode ? 'Color Lab' : 'Game Library'}"`)}
    <h1>${mode ? '' : '<img alt="" src="assets/games/color-lab/icon.svg">'}${title}</h1>
    <div>${mode ? button('repeat', icon('<path d="M9 13A14 14 0 1 1 7 26M9 5v10h10"/>'), 'cl-repeat', 'aria-label="Hear it again" title="Hear it again"' + (muted ? ' disabled' : '')) : ''}
    ${button('mute', audioIcon(muted), '', `aria-label="Mute sound" aria-pressed="${muted}"`)}</div>
    </header>`;
}
export function home() {
  return `<div class="cl-grid">${(Object.keys(activities) as Mode[])
    .map((mode) => {
      const [title, help, tint] = activities[mode];
      return button(
        mode,
        `<span class="cl-art">${illustration(mode)}</span><span class="cl-caption"><strong>${title}</strong><span>${help}</span><i>${arrow}</i></span>`,
        'cl-card',
        `style="--tint:${tint}"`,
      );
    })
    .join('')}</div>`;
}

function colorLabel(id: Color) {
  return `<span class="cl-tag"><i style="background:${paints[id].hex}" aria-hidden="true"></i>${name(id)}</span>`;
}
const map = `<svg data-placement-map aria-hidden="true" viewBox="0 0 300 100" preserveAspectRatio="none"></svg>`;

function wheel(lab: Lab) {
  const filled = wheelOrder.slice(0, lab.round + Number(lab.done));
  const selected = lab.exploring ?? lab.target;
  const pair = recipe(selected);
  return `<div class="cl-wheel">
  ${paints
    .map(({ mark, hex }, i) => {
      const id = i as Color;
      const known = filled.includes(id);
      const angle = (i * Math.PI) / 6;
      const style = `style="left:${50 + 41 * Math.sin(angle)}%;top:${50 - 41 * Math.cos(angle)}%;background:${known ? hex : 'white'}"`;
      const cls =
        'cl-dot' +
        (id === selected ? ' selected' : pair?.includes(id) ? ' related' : '') +
        (known ? '' : ' blank');
      const inside = known ? `<b aria-hidden="true">${mark}</b>` : id === selected ? '?' : '';
      return lab.completeWheel
        ? button(
            'color-' + id,
            inside,
            cls,
            `${style} aria-label="${name(id)}" aria-pressed="${id === selected}"`,
          )
        : `<span class="${cls}" ${style}>${inside}</span>`;
    })
    .join('')}
  <div class="cl-center"><small>${lab.completeWheel ? 'All 12 colors!' : `${filled.length} of 12`}</small>
  <strong>${family(selected)}</strong>${colorLabel(selected)}
  </div></div>`;
}

function slot(id: Color | undefined) {
  return id === undefined
    ? '<span class="cl-slot empty">?</span>'
    : `<span class="cl-slot">${can(id)}<b>${name(id)}</b></span>`;
}
function equation(lab: Lab) {
  const { exploring } = lab;
  const [a, b] = exploring === undefined ? lab.chosen : (recipe(exploring) ?? []);
  if (exploring !== undefined && a === undefined)
    return `<div class="cl-paint">${can(exploring)}</div>`;
  const result = exploring ?? lab.result;
  const color =
    typeof result === 'number' ? paints[result].hex : result ? extras[result] : '#e7f4f6';
  const answer = typeof result === 'number' ? name(result) : (result ?? '?');
  return `<div class="cl-equation ${result !== undefined ? 'mixed' : ''}" aria-label="Mixing bowl">
    ${slot(a)}<strong>+</strong>${slot(b)}<strong>=</strong>
    <span class="cl-bowl">${bowl(color, a !== undefined ? paints[a].hex : undefined, b !== undefined ? paints[b].hex : undefined)}<b>${answer}</b></span>
    ${map}
    </div>`;
}

function settings(lab: Lab) {
  if (lab.mode !== 'make' && lab.mode !== 'guess') return '';
  const choices = lab.mode === 'make' ? levels : ['Secondary', '', 'Tertiary'];
  return `<div class="cl-levels" aria-label="Difficulty">${choices.map((level, i) => (level ? button('level-' + i, level, '', `aria-pressed="${lab.level === i}"`) : '')).join('')}</div>`;
}
function hint(lab: Lab) {
  if (lab.completeWheel) return 'Choose a color to see how to make it.';
  if (lab.single) return 'Primary colors are our starting paints.';
  if (lab.mode === 'sort') return 'Tap a basket or drag the paint.';
  if (lab.mode === 'guess') return 'Pick the color you think they make.';
  if (lab.mode === 'free')
    return `${lab.discovered.length} of 12 colors found. Tap or drag paint to the bowl.`;
  if (lab.fixed) return 'Choose the missing paint.';
  return family(lab.target) === 'Tertiary'
    ? 'Mix a primary with a nearby secondary.'
    : 'Mix two primary colors.';
}
export function instructions(lab: Lab) {
  return lab.message || hint(lab);
}

function palette(lab: Lab) {
  if (lab.completeWheel) return '';
  if (lab.mode === 'sort')
    return `<div class="cl-bins">${families.map((group, i) => button('bin-' + group, bin(i) + group + (lab.done && family(lab.target) === group ? ' ✓' : ''), 'cl-bin', lab.done ? 'disabled' : '')).join('')}${map}</div>`;
  const choices = lab.palette;
  return `<div class="cl-palette" style="--cols:${Math.min(choices.length, 6)}">${choices
    .map((id) => {
      const selected =
        lab.mode === 'guess' || lab.single
          ? lab.done && id === lab.target
          : lab.chosen.includes(id);
      return button(
        'color-' + id,
        can(id) + `<span>${name(id)}</span>`,
        'cl-can',
        `${lab.done ? 'disabled' : lab.single ? '' : `data-piece="color-${id}"`} aria-pressed="${selected}"`,
      );
    })
    .join('')}</div>`;
}
function controls(lab: Lab) {
  if (lab.done) {
    if (lab.mode === 'shop' && !lab.painted) return '';
    const next = lab.completeWheel
      ? 'Build again'
      : lab.mode === 'free'
        ? 'Mix again'
        : lab.mode === 'shop'
          ? lab.round % orders.length === 3
            ? 'New town'
            : 'Next order'
          : 'Next';
    return button('next', next + arrow, 'cl-main');
  }
  if (lab.mode === 'sort' || lab.mode === 'guess' || lab.single) return '';
  if (lab.result !== undefined) return button('reset', 'Try again', 'cl-main');
  return (
    button('reset', 'Clear', '', lab.chosen.length === Number(lab.fixed) ? 'disabled' : '') +
    button('mix', 'Mix!', 'cl-main', lab.chosen.length !== 2 ? 'disabled' : '')
  );
}

function workshop(lab: Lab) {
  const index = lab.round % orders.length;
  const ready = lab.done && !lab.painted;
  return `<div class="cl-town">
    <div>${customer(index)}${colorLabel(lab.target)}</div>
    ${button('paint', town(index + Number(lab.painted)) + `<span>${ready ? 'Paint the ' + lab.order.item + '!' : lab.painted ? 'Painted!' : `Order ${index + 1} of 4`}</span>`, '', ready ? '' : 'disabled')}
    </div>`;
}
export function game(lab: Lab) {
  const { mode } = lab;
  const sort = mode === 'sort';
  const side = mode === 'wheel' ? wheel(lab) : mode === 'shop' ? workshop(lab) : '';
  const body = sort
    ? `<div class="cl-sort"><div class="cl-paint" ${lab.done ? '' : 'data-piece="sort"'}>${can(lab.target)}${name(lab.target)}</div></div>`
    : lab.single
      ? ''
      : equation(lab);
  const actions = controls(lab);
  return `<div class="cl-game">
    ${settings(lab)}
    <div class="cl-stage">${side}
      <div class="cl-task">
        <h2>${mode === 'make' ? `Can you make ${colorLabel(lab.target)}?` : lab.prompt}</h2>
        ${body}
        <p class="cl-message">${instructions(lab)}</p>
        ${actions ? `<div class="cl-controls">${actions}</div>` : ''}
      </div>
    </div>
    ${palette(lab)}
  </div>`;
}
