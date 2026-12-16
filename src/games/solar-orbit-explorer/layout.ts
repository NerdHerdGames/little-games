import { pageCounter } from '../../ui/PageCounter';
import { PLANET_SPRITES } from '../../data/planetSprites';
import { DWARF_PLANETS, WORLDS, MAIN_TARGETS, worldFacts, type ViewTarget } from './rules';

export type Panel = 'worlds' | 'dwarfs' | 'facts' | 'info';

const button = (action: string, label: string): string =>
  `<button type="button" data-action="${action}">${label}</button>`;

export const worldName = (target: ViewTarget): string =>
  target === 'system'
    ? 'Our solar system'
    : target === 'sun'
      ? 'Sun'
      : WORLDS.find((planet) => planet.id === target)!.name;

function worldButton(target: ViewTarget, selected: ViewTarget): string {
  const image =
    target === 'system'
      ? `<svg class="solar-system-icon" viewBox="0 0 64 64" aria-hidden="true">
       <circle cx="32" cy="32" r="30" fill="#091425"/>
       <g transform="rotate(-25 32 32)" fill="none" stroke="#91bada" stroke-width="1.5">
        <ellipse cx="32" cy="32" rx="27" ry="16"/>
        <ellipse cx="32" cy="32" rx="16" ry="10"/>
       </g>
       <circle cx="32" cy="32" r="7" fill="#ffcb54"/>
       <circle cx="46" cy="24" r="5" fill="#55d9f5"/>
       <circle cx="14" cy="50" r="6" fill="#f99e71"/>
       </svg>`
      : `<img alt="" src="${import.meta.env.BASE_URL}${PLANET_SPRITES[target].path}">`;
  return `<button type="button" data-action="view:${target}" aria-pressed="${target === selected}">${image}<span>${target === 'system' ? 'All together' : worldName(target)}</span></button>`;
}

export const explorerLayout = `
  <div class="solar-orbit-layout">
    <div class="solar-orbit-stage">
      <div class="solar-orbit-caption">
        <h2 data-view-title aria-live="polite">Our solar system</h2>
        <span data-load-status role="status">Loading…</span>
      </div>
      <div data-view class="solar-orbit-view"></div>
    </div>
    <aside class="solar-orbit-panel" aria-label="Explore the worlds">
      <div class="solar-orbit-main">
        ${button('worlds', 'Planets')}
        ${button('dwarfs', 'Dwarf Planets')}
        ${button('facts', 'Facts &amp; voice')}
        ${button('camera', 'View controls')}
        ${button('play', 'Pause')}
        ${button('step', 'Step ›')}
      </div>
      <div class="solar-orbit-camera" hidden>
        ${button('zoom:out', '− Zoom out')}
        ${button('turn:up', '↑ Look up')}
        ${button('zoom:in', '+ Zoom in')}
        ${button('turn:left', '← Left')}
        ${button('reset', 'Reset view')}
        ${button('turn:right', 'Right →')}
        ${button('back', '‹ Back')}
        ${button('turn:down', '↓ Look down')}
        ${button('orbit', 'Hide orbits')}
      </div>
    </aside>
  </div>`;

export function panelContent(
  panel: Panel,
  target: ViewTarget,
  page: number,
  paged: boolean,
  muted: boolean,
): string {
  const close = button('close', 'Close');
  if (panel === 'dwarfs') {
    return `<div class="solar-orbit-picker solar-dwarfs">
      <header><h2>Dwarf Planets</h2>${close}</header>
      <div class="solar-orbit-choices">${worldButton('system', target)}${DWARF_PLANETS.map((world) => worldButton(world.id, target)).join('')}</div>
    </div>`;
  }
  if (panel === 'worlds') {
    const choices = paged ? MAIN_TARGETS.slice(page * 6, page * 6 + 6) : MAIN_TARGETS;
    return `<div class="solar-orbit-picker">
      <header><h2>Planets</h2>${close}</header>
      <div class="solar-orbit-choices">${choices.map((id) => worldButton(id, target)).join('')}</div>
      ${
        paged
          ? `<button type="button" data-action="previous" aria-label="Previous page">‹</button>
        ${pageCounter(page, 2)}
        <button type="button" data-action="next" aria-label="Next page">›</button>`
          : ''
      }
    </div>`;
  }
  const fact = worldFacts(target);
  return `<div class="solar-orbit-card">
    ${
      panel === 'facts'
        ? `
      <h2>${fact.title}</h2>
      <p>${fact.detail}</p>
      <p><strong>Did you know?</strong> ${fact.fact}</p>
      <footer>${muted ? '<button type="button" disabled>Sound off</button>' : button('read', 'Read to me')}${close}</footer>`
        : `
      <h2>Exploring the solar system</h2>
      <p>Drag to turn. Pinch to zoom. Tap Step to move the planets once and pause.</p>
      <p>Sizes, distances and speeds are simplified. This model does not show today's sky.</p>
      <p>Maps by NASA VTAD and Earth Observatory. Mars courtesy NASA/JPL-Caltech. Some surfaces are imagined.</p>
      <footer>${close}</footer>`
    }
    </div>`;
}
