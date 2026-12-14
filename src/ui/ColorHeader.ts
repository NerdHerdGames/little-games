import './colorTheme.css';
export function button(id: string, content: string, cls = '', attributes = '') {
  return `<button type="button" class="${cls}" data-action="${id}" ${attributes}>${content}</button>`;
}
export const icon = (drawing: string) =>
  `<svg aria-hidden="true" viewBox="0 0 40 40" fill="none" stroke="currentColor" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">${drawing}</svg>`;
export const arrow = icon('<path d="M15 10l10 10-10 10"/>');
export const audioIcon = (muted: boolean) =>
  icon(
    `<path d="M4 15h7L21 6v28l-10-9H4Z" fill="currentColor"/>${muted ? '<path d="M27 15l9 10m0-10-9 10"/>' : '<path d="M27 15q5 5 0 10m5-16q10 11 0 22"/>'}`,
  );
export function colorHeader(
  title: string,
  muted: boolean,
  badge: string,
  extra = '',
  backLabel = 'Library',
) {
  return `<header>
    ${button('back', arrow + '<span>' + backLabel + '</span>', 'cl-back', 'aria-label="Back to ' + (backLabel === 'Library' ? 'Game Library' : backLabel) + '"')}
    <h1>${badge}${title}</h1>
    <div>${extra}${button('mute', audioIcon(muted), '', `aria-label="Mute sound" aria-pressed="${muted}"`)}</div>
  </header>`;
}
