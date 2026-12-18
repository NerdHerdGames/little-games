import Phaser from 'phaser';
import { button, type Activity, type ActivityContext, type GameSpec } from '../core/Activity';
import { ActivityAudio } from '../core/ActivityAudio';
import { goToScene } from '../core/SceneTransitions';
import { actions, preferences } from '../core/services';
import { ACTIVITIES, CATEGORIES } from '../games/registry';
import { ActivitySurface } from '../input/ActivitySurface';
import { ActionMenu } from '../ui/ActionMenu';
import { spaceHeader, syncSpaceHeader } from '../ui/SpaceHeader';
import '../ui/activity.css';
import '../ui/engineering.css';
import '../ui/creative.css';
import '../ui/discovery.css';
import '../ui/learning.css';
import '../ui/language.css';
import '../ui/kitchen.css';
import '../ui/feelings.css';
import '../games/bowling/style.css';
import '../games/rock-paper-scissors/style.css';

/** Each launch gets a fresh play model. Keep Phaser, input and audio out of game rules. */
export class ActivityScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private model!: Activity;
  private spec!: GameSpec;
  private context!: ActivityContext;
  private audio!: ActivityAudio;
  private surface!: ActivitySurface;
  private leaving = false;
  private dirty = false;

  constructor() {
    super('Activity');
  }

  create({ id }: { id: string }): void {
    const spec = ACTIVITIES.find((game) => game.id === id);
    if (!spec) {
      this.scene.start('GameHub');
      return;
    }
    this.spec = spec;
    this.leaving = false;
    const category = spec.categories[0]!;
    const space = category === 'space';
    this.menu = new ActionMenu(
      actions,
      `activity ag-theme-${category}${space ? ' space-lab' : ''}`,
      spec.title,
    );
    const host = this.menu.root;
    host.classList.toggle('ag-fit-artwork', !!spec.fitArtwork);
    const reset = button('hub-reset', 'Reset');
    const header = space
      ? spaceHeader(spec.title, reset)
      : `<header class="ag-head">
        <div>${spec.fitArtwork ? '' : `<small>${CATEGORIES[category]}</small>`}<h1>${spec.title}</h1>${spec.fitArtwork ? '<div class="ag-note"></div>' : ''}</div>
        <nav>${reset}${button('hub-mute', 'Sound')}${button('hub-library', '‹ Games')}</nav>
      </header>`;
    this.menu.setContent(`${header}<div class="ag-body ag-${id}"></div>`);
    const root = host.querySelector<HTMLElement>('.ag-body')!;
    this.surface = new ActivitySurface(root, actions);
    this.audio = new ActivityAudio(host, () => preferences.current.muted, spec.audioUrl);
    this.context = {
      root,
      get muted() {
        return preferences.current.muted;
      },
      get reducedMotion() {
        return preferences.current.reducedMotion;
      },
      tone: this.audio.tone,
      clip: this.audio.clip,
      refresh: () => {
        this.dirty = true;
      },
    };
    this.model = spec.create();
    this.sync();
    this.draw();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.model.destroy?.();
      this.surface.destroy();
      this.audio.destroy();
      this.menu.destroy();
    });
  }

  private sync(): void {
    const host = this.menu.root;
    const { muted, reducedMotion } = preferences.current;
    host.classList.toggle('ag-still', reducedMotion);
    if (this.spec.categories[0] === 'space') syncSpaceHeader(host, preferences.current);
    const mute = host.querySelector('[data-action="hub-mute"]');
    if (mute) {
      mute.textContent = muted ? 'Sound off' : 'Sound on';
      mute.setAttribute('aria-pressed', String(muted));
    }
  }

  private draw(): void {
    const { root } = this.context;
    const previous = document.activeElement;
    const action =
      previous instanceof HTMLButtonElement && root.contains(previous)
        ? previous.dataset.action
        : undefined;
    this.dirty = false;
    root.innerHTML = this.model.render(this.context);
    if (this.spec.fitArtwork) {
      const note = root.querySelector('.ag-note');
      if (note) this.menu.root.querySelector('.ag-head .ag-note')?.replaceWith(note);
    }
    this.menu.refreshButtons();
    if (action)
      root
        .querySelector<HTMLButtonElement>(`[data-action="${CSS.escape(action)}"]`)
        ?.focus({ preventScroll: true });
  }

  update(_time: number, delta: number): void {
    if (this.leaving || document.hidden) return;
    const id = this.menu.readActivation();
    const space = this.spec.categories[0] === 'space';
    if (actions.wasPressed('cancel') || id === 'hub-library' || (space && id === 'library')) {
      this.leaving = true;
      this.menu.root.inert = true;
      this.audio.stop();
      goToScene(this, 'GameHub');
      return;
    }
    if (id) {
      this.dirty = true;
      if (id === 'hub-reset') {
        this.model.destroy?.();
        this.surface.reset();
        this.audio.stop();
        this.model = this.spec.create();
        this.menu.root.scrollTop = 0;
      } else if (id === 'hub-mute' || (space && id === 'mute')) {
        preferences.toggleMute();
        this.sync();
      } else if (space && id === 'motion') {
        preferences.toggleReducedMotion();
        this.sync();
      } else this.model.act(id, this.context);
    }
    for (let point = actions.consumeTrace(); point; point = actions.consumeTrace()) {
      this.model.point?.(point.x, point.y, point.phase, this.context);
    }
    this.model.tick?.(Math.min(delta / 1000, 0.1), this.context);
    if (this.dirty) this.draw();
  }
}
