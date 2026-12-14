import { button, type ActivityContext } from '../core/Activity';

/** A recipe stays visible while a child works. Every piece of food is drawn by its game. */
interface Counter {
  free: boolean;
  message: string;
  title: string;
  preview: string;
  list: string;
  display: string;
  tools: string;
  footer: string;
}

export function counter(c: Counter): string {
  return `<div class="k-counter">
    <div class="k-intro">
      <div class="k-modes">${button('orders', 'Orders', !c.free)}${button('free', 'Free play', c.free)}</div>
      <p class="k-prompt" role="status" aria-live="polite">${c.message}</p>
    </div>
    <div class="k-stations">
      <section class="k-ticket">
        <div class="k-pin" aria-hidden="true"></div>
        <small>${c.free ? 'Your recipe' : 'Order card'}</small>
        <h2>${c.title}</h2>
        ${c.preview}
        <ul>${c.list}</ul>
      </section>
      <div class="k-display">${c.display}</div>
      <div class="k-tray"><div class="k-tools">${c.tools}</div>
      <div class="k-footer">${c.footer}</div></div>
    </div>
  </div>`;
}

export function ingredient(id: string, name: string, drawing: string, selected?: boolean) {
  return button(
    id,
    `<svg aria-hidden="true" viewBox="-52 -50 104 100">${drawing}</svg><span>${name}</span>`,
    selected,
    name,
  );
}

export function item(name: string, drawing: string, done: boolean) {
  return `<li>${drawing ? `<svg viewBox="-52 -50 104 100" aria-hidden="true">${drawing}</svg>` : ''}<span>${name}</span><b>${done ? '✓' : ''}</b></li>`;
}

export function primary(action: string, label: string, enabled = true) {
  return `<button type="button" class="k-primary" data-action="${action}" ${enabled ? '' : 'disabled'}>${label}</button>`;
}

export function tools(...buttons: string[]) {
  return `<div class="k-options">${buttons.join('')}</div>`;
}

export function grid(buttons: string[]) {
  return `<div class="k-grid">${buttons.join('')}</div>`;
}

export function tone(ctx: ActivityContext, note: number, served = false) {
  if (ctx.muted) return;
  if (served) [440, 554, 659, 880].forEach((hz, i) => ctx.tone(hz, 0.42, 'sine', i * 0.105, 0.8));
  else ctx.tone(note, 0.23, 'sine', 0, 0.72);
}

export function gleams() {
  return [
    [65, 100],
    [415, 150],
    [60, 315],
    [420, 360],
    [111, 65],
    [374, 85],
  ]
    .map(
      ([x, y], i) =>
        `<path transform="translate(${x} ${y}) scale(${i % 2 ? 0.67 : 1})" d="M0 -18Q2 -2 15 0Q2 2 0 18Q-2 2 -15 0Q-2 -2 0 -18Z" fill="#ffef74" stroke="#764229" stroke-width="2"/>`,
    )
    .join('');
}
