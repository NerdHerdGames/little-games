import './pageCounter.css';

export function pageCounter(
  index: number,
  count: number,
  unit: 'page' | 'letters' = 'page',
): string {
  const position = `${index + 1} / ${count}`;
  return unit === 'letters'
    ? `<span class="page-counter">${position} letters</span>`
    : `<span class="page-counter" role="status">Page ${position}</span>`;
}
