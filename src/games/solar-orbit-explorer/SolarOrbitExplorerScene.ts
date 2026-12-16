import Phaser from 'phaser';
import { speak, stopSpeaking } from '../../accessibility/Speech';
import { goToScene } from '../../core/SceneTransitions';
import { actions, preferences } from '../../core/services';
import { OrbitGestureAdapter } from '../../input/OrbitGestureAdapter';
import { ActionMenu } from '../../ui/ActionMenu';
import type { SolarOrbitView } from './SolarOrbitView';
import {
  advanceExplorer,
  changeView,
  createExplorer,
  moveView,
  stepPlanets,
  MAIN_TARGETS,
  isDwarf,
  isViewTarget,
  worldFacts,
  type ExplorerState,
} from './rules';
import { SolarSystemPictureView } from './SolarSystemPictureView';
import { spaceHeader, syncSpaceHeader } from '../../ui/SpaceHeader';
import { explorerLayout, panelContent, worldName, type Panel } from './layout';
import './style.css';

export class SolarOrbitExplorerScene extends Phaser.Scene {
  private state: ExplorerState = createExplorer();
  private menu!: ActionMenu;
  private dialog!: ActionMenu;
  private panel: Panel | undefined;
  private page = 0;
  private paged = false;
  private cameraOpen = false;
  private gestures: OrbitGestureAdapter | undefined;
  private view: SolarOrbitView | SolarSystemPictureView | undefined;
  private host!: HTMLElement;
  private ready = false;
  private fallback = false;
  private leaving = false;
  private generation = 0;
  private frameSeconds = 0;
  private dirty = true;

  constructor() {
    super('SolarOrbitExplorer');
  }

  create(): void {
    this.state = createExplorer();
    this.ready = false;
    this.fallback = false;
    this.leaving = false;
    this.frameSeconds = 0;
    this.dirty = true;
    this.view = undefined;
    this.generation += 1;
    this.menu = new ActionMenu(
      actions,
      'space-lab solar-orbit-explorer',
      'Sun and Planet Explorer',
    );
    this.panel = undefined;
    this.cameraOpen = false;
    this.menu.setContent(
      spaceHeader(
        'Sun &amp; Planet Explorer',
        '<button type="button" data-action="info">Info</button>',
      ) + explorerLayout,
    );
    const header = this.menu.root.querySelector('header')!;
    const library = header.querySelector('button[data-action="library"]')!;
    library.textContent = '‹ Games';
    header.prepend(library);
    this.dialog = new ActionMenu(
      actions,
      'space-lab solar-orbit-dialog',
      'Sun and Planet Explorer',
    );
    this.dialog.root.hidden = true;
    this.dialog.root.setAttribute('role', 'dialog');
    this.dialog.root.setAttribute('aria-modal', 'true');
    this.dialog.root.setAttribute('aria-labelledby', 'solar-panel-title');
    const resize = new ResizeObserver(() => this.resizeControls());
    resize.observe(this.menu.root);
    this.resizeControls();
    const host = this.menu.root.querySelector<HTMLElement>('[data-view]');
    if (!host) throw new Error('Solar system view container is missing.');
    this.host = host;
    this.gestures = new OrbitGestureAdapter(host, actions);
    this.refreshUi();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.generation += 1;
      this.gestures?.destroy();
      this.gestures = undefined;
      this.view?.dispose();
      this.view = undefined;
      resize.disconnect();
      this.dialog.destroy();
      this.menu.destroy();
      stopSpeaking();
    });
    void this.loadView(this.generation);
  }

  update(_time: number, delta: number): void {
    if (this.leaving || document.hidden) return;
    const activation = (this.panel ? this.dialog : this.menu).readActivation();
    if (actions.wasPressed('cancel')) {
      if (this.panel) this.closePanel();
      else if (this.cameraOpen) this.showCamera(false);
      else this.leave();
    } else if (activation) this.activate(activation);
    if (!this.panel && actions.wasPressed('pause')) this.activate('play');
    const gesture = actions.consumeViewGesture();
    if (gesture) {
      this.state = moveView(this.state, gesture);
      this.dirty = true;
    }
    if (!this.ready || this.leaving) return;
    this.frameSeconds += Math.min(delta, 100) / 1000;
    // Keep tablet GPU work at 30 FPS and render a still view only after an interaction or resize.
    if (this.frameSeconds < 1 / 30 && !this.dirty && !this.view?.needsRender) return;
    const next = advanceExplorer(this.state, this.frameSeconds, preferences.current.reducedMotion);
    this.frameSeconds = 0;
    if (next !== this.state) this.dirty = true;
    this.state = next;
    if (this.dirty || this.view?.needsRender) {
      this.view?.render(this.state);
      this.dirty = false;
    }
  }

  private async loadView(generation: number): Promise<void> {
    try {
      // Bundle the renderer separately and initialize it only when this explorer opens.
      const { SolarOrbitView } = await import('./SolarOrbitView');
      if (generation !== this.generation || this.leaving) return;
      const view = new SolarOrbitView(this.host, () => {
        if (generation === this.generation && !this.leaving) this.showFallback();
      });
      this.view = view;
      await view.loadTextures();
      if (generation !== this.generation || this.leaving || this.fallback) return;
      this.ready = true;
      const status = this.menu.root.querySelector<HTMLElement>('[data-load-status]');
      if (status) status.hidden = true;
      this.dirty = true;
    } catch {
      if (generation === this.generation && !this.leaving) this.showFallback();
    }
  }

  private activate(action: string): void {
    if (action === 'worlds' || action === 'dwarfs' || action === 'facts' || action === 'info') {
      this.gestures?.destroy();
      this.gestures = undefined;
      this.menu.root.inert = true;
      this.panel = action;
      this.page = Math.max(0, Math.floor(MAIN_TARGETS.indexOf(this.state.target) / 6));
      this.dialog.root.hidden = false;
      return this.renderPanel();
    }
    if (action === 'close') return this.closePanel();
    if (action === 'previous' || action === 'next') {
      this.page = 1 - this.page;
      return this.renderPanel(action);
    }
    if (action === 'camera' || action === 'back') return this.showCamera(action === 'camera');
    if (action === 'library') return this.leave();
    if (action === 'mute') {
      preferences.toggleMute();
      if (preferences.current.muted) stopSpeaking();
    } else if (action === 'motion') {
      preferences.toggleReducedMotion();
    } else if (action === 'play' && !preferences.current.reducedMotion) {
      this.state = { ...this.state, playing: !this.state.playing };
    } else if (action === 'step') {
      this.state = stepPlanets(this.state);
    } else if (action === 'orbit') {
      this.state = { ...this.state, showOrbit: !this.state.showOrbit };
    } else if (action === 'reset') {
      this.state = changeView(this.state, this.state.target);
    } else if (action === 'read') {
      const fact = worldFacts(this.state.target);
      speak(`${fact.title} ${fact.detail} ${fact.fact}`, preferences.current.muted);
    } else if (action.startsWith('view:')) {
      const target = action.slice(5);
      if (!isViewTarget(target)) return;
      this.state = changeView(this.state, target);
      if (this.panel) this.closePanel();
      speak(worldFacts(target).title, preferences.current.muted);
    } else if (action.startsWith('turn:') || action.startsWith('zoom:')) {
      this.state = moveView(this.state, {
        rotateX: action === 'turn:left' ? -0.22 : action === 'turn:right' ? 0.22 : 0,
        rotateY: action === 'turn:up' ? 0.15 : action === 'turn:down' ? -0.15 : 0,
        zoom: action === 'zoom:in' ? 0.15 : action === 'zoom:out' ? -0.15 : 0,
      });
    }
    this.dirty = true;
    this.refreshUi();
  }

  private resizeControls(): void {
    const paged = this.menu.root.clientWidth < 680;
    if (this.paged !== paged) {
      this.paged = paged;
      if (this.panel === 'worlds') this.renderPanel();
    }
  }

  private showCamera(open: boolean): void {
    this.cameraOpen = open;
    const root = this.menu.root;
    root.querySelector<HTMLElement>('.solar-orbit-main')!.hidden = open;
    root.querySelector<HTMLElement>('.solar-orbit-camera')!.hidden = !open;
    this.menu.refreshButtons();
    root.querySelector<HTMLButtonElement>(`[data-action="${open ? 'back' : 'camera'}"]`)?.focus();
  }

  private renderPanel(focus?: string): void {
    if (!this.panel) return;
    const root = this.dialog.root;
    this.dialog.setContent(
      panelContent(this.panel, this.state.target, this.page, this.paged, preferences.current.muted),
    );
    root.querySelector('h2')!.id = 'solar-panel-title';
    const selected = focus
      ? root.querySelector<HTMLButtonElement>(`[data-action="${focus}"]`)
      : root.querySelector<HTMLButtonElement>('[aria-pressed="true"],[data-action="read"]:enabled');
    (selected ?? root.querySelector<HTMLButtonElement>('[data-action="close"]'))?.focus();
  }

  private closePanel(): void {
    const panel = this.panel;
    this.panel = undefined;
    stopSpeaking();
    this.dialog.root.hidden = true;
    this.dialog.setContent('');
    this.menu.root.inert = false;
    this.gestures = new OrbitGestureAdapter(this.host, actions);
    this.menu.root.querySelector<HTMLButtonElement>(`[data-action="${panel}"]`)?.focus();
  }

  private refreshUi(): void {
    this.setText(
      '[data-view-title]',
      worldName(this.state.target) + (isDwarf(this.state.target) ? ' · Dwarf planet' : ''),
    );
    syncSpaceHeader(this.menu.root, preferences.current);
    this.setText(
      '[data-action="play"]',
      preferences.current.reducedMotion ? 'Paused' : this.state.playing ? 'Pause' : 'Resume',
    );
    const playButton = this.menu.root.querySelector<HTMLButtonElement>('[data-action="play"]');
    if (playButton) playButton.disabled = preferences.current.reducedMotion;
    this.setText('[data-action="orbit"]', this.state.showOrbit ? 'Hide orbits' : 'Show orbits');
    this.menu.root
      .querySelector('[data-action="play"]')
      ?.setAttribute(
        'aria-pressed',
        String(!this.state.playing || preferences.current.reducedMotion),
      );
    this.menu.root
      .querySelector('[data-action="orbit"]')
      ?.setAttribute('aria-pressed', String(this.state.showOrbit));
    this.menu.root
      .querySelector('[data-action="dwarfs"]')
      ?.setAttribute('aria-pressed', String(isDwarf(this.state.target)));
    this.menu.refreshButtons();
  }

  private showFallback(): void {
    if (this.fallback) return;
    this.fallback = true;
    this.ready = true;
    this.view?.dispose();
    this.view = undefined;
    this.setText('[data-load-status]', 'Picture view');
    const status = this.menu.root.querySelector<HTMLElement>('[data-load-status]');
    if (status) status.hidden = false;
    this.view = new SolarSystemPictureView(this.host);
    this.dirty = true;
  }

  private setText(selector: string, text: string): void {
    const element = this.menu.root.querySelector(selector);
    if (element && element.textContent !== text) element.textContent = text;
  }

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    this.menu.root.style.pointerEvents = 'none';
    goToScene(this, 'GameHub');
  }
}
