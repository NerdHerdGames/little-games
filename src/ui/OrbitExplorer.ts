import './orbitExplorer.css';

const button = (action: string, label: string): string =>
  `<button type="button" data-action="${action}">${label}</button>`;

export const orbitExplorer = (title: string, choices: string) => `
  <div class="solar-orbit-layout">
    <div class="solar-orbit-stage">
      <div class="solar-orbit-caption">
        <h2 data-view-title aria-live="polite">${title}</h2>
        <span data-load-status role="status">Loading…</span>
      </div>
      <div data-view class="solar-orbit-view"></div>
    </div>
    <aside class="solar-orbit-panel" aria-label="Explore the worlds">
      <div class="solar-orbit-main">
        ${choices}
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
