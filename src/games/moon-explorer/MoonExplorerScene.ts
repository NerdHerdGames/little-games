import Phaser from 'phaser';
import { speak, stopSpeaking } from '../../accessibility/Speech';
import { goToScene } from '../../core/SceneTransitions';
import { actions, preferences } from '../../core/services';
import { OrbitGestureAdapter } from '../../input/OrbitGestureAdapter';
import { ActionMenu } from '../../ui/ActionMenu';
import type { MoonSystemView } from './MoonSystemView';
import {
  advanceExplorer,
  changeView,
  createExplorer,
  displayMoonRadius,
  displayOrbit,
  moveView,
  selectedMoon,
  stepMoons,
  type ExplorerState,
  type ViewTarget,
} from './rules';
import {
  getSystem,
  isSystemId,
  MOON_SYSTEMS,
  moonFact,
  MOONS_PER_PAGE,
  systemFact,
  type MoonSystem,
} from './systems';
import { spaceHeader, syncSpaceHeader } from '../../ui/SpaceHeader';

import { orbitExplorer } from '../../ui/OrbitExplorer';
import {
  button,
  escapeHtml,
  needsWorldPages,
  panelContent,
  worldPicker,
  WORLD_PAGE_SIZE,
  type Panel,
} from './layout';
import './style.css';

export class MoonExplorerScene extends Phaser.Scene {
  private state: ExplorerState = createExplorer();
  private system: MoonSystem = getSystem('earth');
  private mode: 'picker' | 'view' = 'picker';
  private dialog!: ActionMenu;
  private panel: Panel | undefined;
  private camera = false;
  private paged = false;
  private worldPage = 0;
  private menu!: ActionMenu;
  private gestures: OrbitGestureAdapter | undefined;
  private view: MoonSystemView | undefined;
  private host: HTMLElement | undefined;
  private ready = false;
  private fallback = false;
  private leaving = false;
  private generation = 0;
  private page = 0;
  private frameSeconds = 0;
  private dirty = true;

  constructor() {
    super('MoonExplorer');
  }

  create(): void {
    this.leaving = false;
    this.menu = new ActionMenu(
      actions,
      'space-lab solar-orbit-explorer earth-moon-explorer',
      'Moon Explorer',
    );
    this.dialog = new ActionMenu(
      actions,
      'space-lab solar-orbit-dialog moon-dialog',
      'Moon Explorer',
    );
    this.dialog.root.hidden = true;
    this.dialog.root.setAttribute('role', 'dialog');
    this.dialog.root.setAttribute('aria-modal', 'true');
    this.worldPage = 0;
    this.panel = undefined;
    this.mode = 'picker';
    this.showPicker();
    const resize = new ResizeObserver(() => {
      if (this.mode === 'picker' && this.paged !== this.needsPages()) {
        const focus =
          this.menu.root.querySelector<HTMLButtonElement>('button:focus')?.dataset.action;
        this.renderPicker(focus);
      }
    });
    resize.observe(this.menu.root);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.closeView();
      resize.disconnect();
      this.dialog.destroy();
      this.menu.destroy();
      stopSpeaking();
    });
  }

  update(_time: number, delta: number): void {
    if (this.leaving || document.hidden) return;
    const activation = (this.panel ? this.dialog : this.menu).readActivation();
    if (activation) this.activate(activation);
    if (actions.wasPressed('cancel')) {
      if (this.panel) this.closePanel();
      else if (this.camera) this.toggleCamera(false);
      else if (this.mode === 'view') this.showPicker();
      else this.leave();
    }
    if (this.mode !== 'view') return;
    if (!this.panel && !this.fallback && actions.wasPressed('pause')) this.activate('play');
    const gesture = actions.consumeViewGesture();
    if (gesture) {
      this.state = moveView(this.state, gesture);
      this.dirty = true;
    }
    if (!this.ready || this.leaving) return;
    this.frameSeconds += Math.min(delta, 100) / 1000;
    if (this.frameSeconds < 1 / 30 && !this.dirty && !this.view?.needsRender) return;
    const next = advanceExplorer(
      this.state,
      this.frameSeconds,
      preferences.current.reducedMotion || this.fallback,
    );
    this.frameSeconds = 0;
    if (next !== this.state) this.dirty = true;
    this.state = next;
    if (this.dirty || this.view?.needsRender) {
      this.view?.render(this.state);
      this.dirty = false;
    }
  }

  private needsPages() {
    return needsWorldPages(this.menu.root.clientWidth, this.menu.root.clientHeight);
  }

  private focus(action: string) {
    const root = this.panel ? this.dialog.root : this.menu.root;
    root
      .querySelector<HTMLButtonElement>(`[data-action="${action}"]`)
      ?.focus({ preventScroll: true });
  }

  private setScreen(content: string) {
    this.menu.setContent(spaceHeader('Moon Explorer', button('info', 'Info')) + content);
    const header = this.menu.root.querySelector('header')!;
    const games = header.querySelector('button[data-action="library"]')!;
    games.textContent = '‹ Games';
    header.prepend(games);
    this.menu.refreshButtons();
  }

  private renderPicker(focus?: string) {
    this.paged = this.needsPages();
    if (focus?.startsWith('world:')) {
      const index = MOON_SYSTEMS.findIndex((s) => 'world:' + s.id === focus);
      this.worldPage = Math.floor(index / WORLD_PAGE_SIZE);
    }
    this.setScreen(worldPicker(this.worldPage, this.paged));
    this.refreshUi();
    if (focus)
      this.focus(
        !this.paged && focus.startsWith('worlds:')
          ? 'world:' + MOON_SYSTEMS[this.worldPage * WORLD_PAGE_SIZE]!.id
          : focus,
      );
  }

  private showPicker() {
    const returning = this.mode === 'view';
    this.closeView();
    this.camera = false;
    this.mode = 'picker';
    this.renderPicker(returning ? 'world:' + this.system.id : undefined);
  }

  private openSystem(system: MoonSystem): void {
    this.closeView();
    this.system = system;
    this.mode = 'view';
    this.state = createExplorer();
    this.page = 0;
    this.ready = false;
    this.fallback = false;
    this.frameSeconds = 0;
    this.dirty = true;
    this.setScreen(
      orbitExplorer(
        escapeHtml(system.name),
        button('worlds', 'Worlds') + button('moons', `Moons (${system.moons.length})`),
      ),
    );
    this.focus('moons');
    this.host = this.menu.root.querySelector<HTMLElement>('[data-view]') ?? undefined;
    if (!this.host) throw new Error('Moon view container is missing.');
    this.gestures = new OrbitGestureAdapter(this.host, actions);

    this.refreshUi();
    void this.loadView(this.generation);
  }

  private async loadView(generation: number): Promise<void> {
    try {
      const { MoonSystemView } = await import('./MoonSystemView');
      if (generation !== this.generation || this.leaving || !this.host) return;
      const view = new MoonSystemView(this.host, this.system, () => {
        if (generation === this.generation && !this.leaving) this.showFallback();
      });
      this.view = view;
      await view.loadTextures();
      if (generation !== this.generation || this.leaving || this.fallback) return;
      this.ready = true;
      const status = this.menu.root.querySelector<HTMLElement>('[data-load-status]');
      if (status) {
        status.setAttribute('data-help', '');
        this.refreshUi();
      }
      this.dirty = true;
    } catch {
      if (generation === this.generation && !this.leaving) this.showFallback();
    }
  }

  private activate(action: string): void {
    if (action === 'close') return this.closePanel();
    if (action === 'moons' || action === 'facts' || action === 'info') {
      this.panel = action;
      this.menu.root.inert = true;
      this.dialog.root.hidden = false;
      this.renderPanel();
      return;
    }
    if (action === 'worlds:previous' || action === 'worlds:next') {
      const count = Math.ceil(MOON_SYSTEMS.length / WORLD_PAGE_SIZE);
      this.worldPage = (this.worldPage + count + (action === 'worlds:next' ? 1 : -1)) % count;
      return this.renderPicker(action);
    }
    if (action === 'camera' || action === 'back') return this.toggleCamera(action === 'camera');
    if (action === 'library') return this.leave();
    if (action === 'worlds') return this.showPicker();
    if (action === 'mute') {
      preferences.toggleMute();
      if (preferences.current.muted) stopSpeaking();
    } else if (action === 'motion') preferences.toggleReducedMotion();
    else if (action.startsWith('world:') && isSystemId(action.slice(6))) {
      this.openSystem(getSystem(action.slice(6) as Parameters<typeof getSystem>[0]));
      return;
    } else if (this.mode === 'view') {
      if (action === 'play') this.state = { ...this.state, playing: !this.state.playing };
      else if (action === 'step') this.state = stepMoons(this.state);
      else if (action === 'orbit') this.state = { ...this.state, showOrbit: !this.state.showOrbit };
      else if (action === 'reset')
        this.state = changeView(this.state, this.state.target, this.system);
      else if (action === 'read') {
        const moon = selectedMoon(this.system, this.state);
        speak(
          moon ? moonFact(this.system, moon) : systemFact(this.system),
          preferences.current.muted,
        );
      } else if (action === 'moons:previous' || action === 'moons:next') {
        const pages = Math.ceil(this.system.moons.length / MOONS_PER_PAGE);
        this.page = (this.page + (action === 'moons:next' ? 1 : -1) + pages) % pages;
        return this.renderPanel(action);
      } else if (action.startsWith('view:')) {
        this.closePanel();
        this.state = changeView(this.state, action.slice(5) as ViewTarget, this.system);
        const moon = selectedMoon(this.system, this.state);
        speak(moon?.name ?? this.system.name, preferences.current.muted);
      } else if (action.startsWith('turn:') || action.startsWith('zoom:')) {
        this.state = moveView(this.state, {
          rotateX: action === 'turn:left' ? -0.22 : action === 'turn:right' ? 0.22 : 0,
          rotateY: action === 'turn:up' ? 0.15 : action === 'turn:down' ? -0.15 : 0,
          zoom: action === 'zoom:in' ? 0.15 : action === 'zoom:out' ? -0.15 : 0,
        });
      }
    }
    this.dirty = true;
    this.refreshUi();
  }

  private toggleCamera(open: boolean) {
    this.camera = open;
    this.menu.root.querySelector<HTMLElement>('.solar-orbit-main')!.hidden = open;
    this.menu.root.querySelector<HTMLElement>('.solar-orbit-camera')!.hidden = !open;
    this.menu.refreshButtons();
    this.focus(open ? 'back' : 'camera');
  }

  private renderPanel(focus?: string) {
    if (!this.panel) return;
    this.dialog.root.setAttribute(
      'aria-label',
      this.panel === 'moons'
        ? this.system.name + ' moons'
        : this.panel === 'info'
          ? 'Moon Explorer information'
          : 'Facts and voice',
    );
    this.dialog.setContent(
      panelContent(
        this.panel,
        this.system,
        selectedMoon(this.system, this.state),
        this.page,
        this.fallback,
        preferences.current.muted,
      ),
    );
    const read = this.dialog.root.querySelector<HTMLButtonElement>('[data-action="read"]');
    if (read) read.disabled = preferences.current.muted;
    const selected = 'view:' + this.state.target;
    for (const choice of this.dialog.root.querySelectorAll<HTMLButtonElement>(
      '[data-action^="view:"]',
    ))
      choice.setAttribute('aria-pressed', String(choice.dataset.action === selected));
    this.dialog.refreshButtons();
    this.focus(
      focus ?? (this.dialog.root.querySelector('[aria-pressed="true"]') ? selected : 'close'),
    );
  }

  private closePanel() {
    const previous = this.panel;
    this.panel = undefined;
    this.dialog.root.hidden = true;
    this.dialog.setContent('');
    this.menu.root.inert = false;
    stopSpeaking();
    if (previous) this.focus(previous);
  }

  private refreshUi(): void {
    syncSpaceHeader(this.menu.root, preferences.current);
    if (this.mode !== 'view') return;
    const moon = selectedMoon(this.system, this.state);
    const title =
      moon?.name ??
      (this.state.target === 'system'
        ? `${this.system.name} and its ${this.system.moons.length === 1 ? 'moon' : 'moons'}`
        : this.system.name);
    this.setText('[data-view-title]', title);
    this.setText('[data-action="play"]', this.state.playing ? 'Pause' : 'Resume');
    this.setText('[data-action="orbit"]', this.state.showOrbit ? 'Hide orbits' : 'Show orbits');
    this.setText(
      '[data-help]',
      preferences.current.reducedMotion
        ? 'Still view · Step to move'
        : 'Drag to turn · Pinch to zoom',
    );
    if (this.fallback) this.paintFallback();
  }

  private showFallback(): void {
    if (this.fallback || !this.host) return;
    this.fallback = true;
    this.ready = true;
    this.view?.dispose();
    this.view = undefined;
    this.gestures?.destroy();
    this.gestures = undefined;
    actions.clearViewGestures();
    if (this.camera) this.toggleCamera(false);
    for (const id of ['camera', 'play', 'step'])
      this.menu.root.querySelector<HTMLElement>(`[data-action="${id}"]`)!.hidden = true;
    this.menu.root.querySelector('[data-load-status]')?.removeAttribute('data-help');
    this.setText('[data-load-status]', 'Picture view');
    this.menu.refreshButtons();
    if (this.panel === 'facts') this.renderPanel();
    this.host.innerHTML = '<div class="moon-picture-fallback" data-picture role="img"></div>';
    this.refreshUi();
    this.dirty = true;
  }

  private paintFallback(): void {
    const picture = this.host?.querySelector<HTMLElement>('[data-picture]');
    if (!picture || picture.dataset.target === this.state.target) return;
    picture.dataset.target = this.state.target;
    const moon = selectedMoon(this.system, this.state);
    const overview = this.state.target === 'system';
    picture.classList.toggle('is-moon', Boolean(moon));
    picture.classList.toggle('is-overview', overview);
    picture.style.backgroundImage = moon
      ? ''
      : `url("${import.meta.env.BASE_URL}${this.system.spritePath}")`;
    picture.textContent = moon?.name ?? '';
    if (overview) {
      const dots = this.system.moons.map((entry, index) => {
        const { radius, phase } = displayOrbit(this.system, index);
        const r = displayMoonRadius(this.system, entry);
        return `<circle cx="${radius * Math.cos(phase)}" cy="${radius * Math.sin(phase)}" r="${r}"/>`;
      });
      picture.innerHTML = `<svg aria-hidden="true" viewBox="-8 -8 16 16" fill="#ddd6cb">${dots.join('')}</svg>`;
    }
    picture.setAttribute(
      'aria-label',
      `${moon?.name ?? this.system.name}${overview ? ' and its moons' : ''}, illustrative picture`,
    );
  }

  private setText(selector: string, text: string): void {
    const element = this.menu.root.querySelector(selector);
    if (element && element.textContent !== text) element.textContent = text;
  }
  private closeView(): void {
    this.generation += 1;
    this.gestures?.destroy();
    this.gestures = undefined;
    this.view?.dispose();
    this.view = undefined;
    this.host = undefined;
    this.ready = false;
    stopSpeaking();
    actions.clearViewGestures();
  }
  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.menu.root.style.pointerEvents = 'none';
    goToScene(this, 'GameHub');
  }
}
