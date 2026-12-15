import Phaser from 'phaser';
import { playPlacementTone } from '../accessibility/FeedbackTone';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { button } from '../core/Activity';
import { goToScene } from '../core/SceneTransitions';
import { actions, preferences } from '../core/services';
import { MapPlacementAdapter } from '../input/MapPlacementAdapter';
import { ActionMenu } from '../ui/ActionMenu';
import { mapRules, type PuzzleMap, type PuzzleProgress, type MapShape } from '../core/mapPuzzle';
import { board, completion, pageDialog, pieceArt, replayButton, soundIcon } from '../ui/mapPuzzle';
import '../ui/mapPuzzle.css';
type Panel = 'slots' | 'info' | 'complete';

export class MapPuzzleScene extends Phaser.Scene {
  private puzzle!: PuzzleProgress;
  private readonly rules;
  private menu!: ActionMenu;
  private adapter!: MapPlacementAdapter;
  private zoomed = false;
  private hinted = false;
  private leaving = false;
  private dialog!: ActionMenu;
  private panel: Panel | undefined;
  private page = 0;

  constructor(
    key: string,
    private readonly config: PuzzleMap,
  ) {
    super(key);
    this.rules = mapRules(config.shapes);
  }

  create(): void {
    this.puzzle = this.rules.start();
    this.zoomed = false;
    this.hinted = false;
    this.leaving = false;
    this.panel = undefined;
    this.menu = new ActionMenu(actions, 'states-puzzle', this.config.title);

    this.menu.setContent(board(this.config));
    this.dialog = new ActionMenu(actions, 'states-overlay', 'Puzzle options');
    this.dialog.root.hidden = true;
    this.dialog.root.setAttribute('role', 'dialog');
    this.dialog.root.setAttribute('aria-modal', 'true');
    this.adapter = new MapPlacementAdapter(this.menu.root, actions);
    this.refresh();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.adapter.destroy();
      this.dialog.destroy();
      this.menu.destroy();
      stopSpeaking();
    });
  }

  update(): void {
    if (this.leaving) return;
    if (actions.wasPressed('cancel')) {
      if (this.panel) this.closePanel();
      else this.leave();
      return;
    }
    if (this.panel) actions.clearPlacements();
    else {
      const placement = actions.consumePlacement();
      if (placement && !this.puzzle.complete)
        this.place(
          placement.pieceId,
          this.rules.atPoint(
            placement,
            placement.pieceId,
            Math.min(placement.tolerance, this.config.maxTolerance ?? Infinity),
          ),
        );
    }
    const activation = (this.panel ? this.dialog : this.menu).readActivation();
    if (activation) this.activate(activation);
  }

  private activate(id: string): void {
    const current = this.rules.find(this.puzzle.current ?? '');
    if (id === 'library') this.leave();
    else if (id === 'replay') this.scene.restart();
    else if (id === 'close') this.closePanel();
    else if (id === 'info' || id === 'slots') this.openPanel(id);
    else if (id === 'previous' || id === 'next') this.renderPanel(id === 'previous' ? -1 : 1);
    else if (id === 'mute') {
      preferences.toggleMute();
      if (preferences.current.muted) stopSpeaking();
      this.refreshMute();
    } else if (id === 'zoom') {
      this.zoomed = !this.zoomed;
      this.refreshMapView(current);
    } else if (id === 'hint' && current) {
      this.hinted = true;
      this.showHint(current);
      this.feedback('Find the question mark.');
    } else if ((id === 'hear' || id === 'piece') && current) {
      speak(current.name, preferences.current.muted);
      if (id === 'piece') this.feedback('Tap the matching outline.');
    } else if (id.startsWith('slot:') && current) this.place(current.id, id.slice(5));
  }

  private openPanel(panel: Panel) {
    this.panel = panel;
    this.page = 0;
    this.menu.root.inert = true;
    this.dialog.root.hidden = false;
    actions.clearPlacements();
    this.renderPanel(0);
  }

  private renderPanel(turn: -1 | 0 | 1) {
    const dialog = this.dialog;
    let focus = turn === 0 ? 'close' : turn === 1 ? 'next' : 'previous';
    if (this.panel === 'slots') {
      const page = this.rules.page(this.puzzle.placed, this.page + turn);
      this.page = page.index;
      const current = this.rules.find(this.puzzle.current!)!;
      const title = `Find ${current.name}`;
      const choices = page.states.map((s) => button('slot:' + s.id, s.name)).join('');
      dialog.root.setAttribute('aria-label', title);
      dialog.setContent(
        pageDialog(title, `<div data-slot-choices>${choices}</div>`, this.page, page.count),
      );
      if (!turn) focus = 'slot:' + page.states[0]!.id;
    } else if (this.panel === 'info') {
      const count = this.config.infoPages.length;
      this.page = (this.page + turn + count) % count;
      const title = this.page ? 'Map credits' : this.config.title;
      dialog.root.setAttribute('aria-label', title);
      dialog.setContent(pageDialog(title, '<p class="states-info"></p>', this.page, count));
      dialog.root.querySelector('.states-info')!.textContent = this.config.infoPages[this.page]!;
    } else {
      dialog.root.setAttribute('aria-label', 'Puzzle complete');
      dialog.setContent(completion(this.config));
      focus = 'replay';
    }
    dialog.root.querySelector<HTMLButtonElement>(`[data-action="${focus}"]`)?.focus();
  }

  private closePanel() {
    const focus = this.panel === 'complete' ? 'replay' : this.panel;
    this.panel = undefined;
    this.dialog.root.hidden = true;
    this.menu.root.inert = false;
    actions.clearPlacements();
    actions.clearActivations();
    this.menu.root.querySelector<HTMLButtonElement>(`[data-action="${focus}"]`)?.focus();
  }

  private place(pieceId: string, slotId: string | undefined): void {
    const result = this.rules.place(this.puzzle, pieceId, slotId);
    this.puzzle = result.puzzle;
    if (!result.correct) {
      if (this.panel === 'slots') {
        this.dialog.root.querySelector('h2')!.textContent =
          `Try again · ${this.rules.find(pieceId)?.name}`;
      } else this.feedback('Try again or use Hint.');
      return;
    }
    if (this.panel === 'slots') this.closePanel();
    this.hinted = false;
    this.zoomed = false;
    playPlacementTone(preferences.current.muted);
    this.refresh();
    const next = this.rules.find(this.puzzle.current ?? '');
    if (next) {
      this.feedback(`Next up: ${next.name}`);
      if (result.assisted)
        speak(`${result.message} Next piece: ${next.name}.`, preferences.current.muted);
    } else {
      this.feedback(`All ${this.config.shapes.length} ${this.config.noun}s fit!`);
      this.openPanel('complete');
      speak(this.config.success, preferences.current.muted);
    }
  }

  private refresh(): void {
    const current = this.rules.find(this.puzzle.current ?? '');
    const toolbox = this.menu.root.querySelector('[data-toolbox]');
    if (toolbox) toolbox.innerHTML = current ? pieceArt(current) : replayButton;
    for (const shape of this.config.shapes) {
      const placed = this.puzzle.placed.includes(shape.id);
      const slot = this.menu.root.querySelector(`[data-state="${shape.id}"]`);
      slot?.setAttribute('fill', placed ? shape.color : '#fffcef');
      slot?.setAttribute('aria-label', `${shape.name}${placed ? ', placed' : ', empty slot'}`);
      this.menu.root
        .querySelector(`[data-label="${shape.id}"]`)
        ?.toggleAttribute('hidden', !placed);
    }
    const map = this.menu.root.querySelector<SVGSVGElement>('[data-placement-map]');
    if (map) map.dataset.currentPiece = current?.id ?? '';
    if (!current) this.zoomed = false;
    this.refreshMapView(current);
    this.showHint(undefined);
    this.menu.root.querySelector('[data-progress]')!.textContent =
      `${this.puzzle.placed.length} / ${this.config.shapes.length}`;
    const meter = this.menu.root.querySelector('progress');
    if (meter) meter.value = this.puzzle.placed.length;

    for (const control of this.menu.root.querySelectorAll<HTMLButtonElement>(
      '.states-tools button',
    ))
      control.disabled = !current;
    this.menu.refreshButtons();
    this.refreshMute();
    if (current) speak(current.name, preferences.current.muted);
  }

  private refreshMapView(current: MapShape | undefined): void {
    const map = this.menu.root.querySelector<SVGSVGElement>('[data-placement-map]')!;
    map.classList.toggle('is-zoomed', this.zoomed);
    if (this.zoomed && current) {
      const { x, y, width, height } = current.bounds;
      const size = Math.min(600, Math.max(width, height) * 2.1 + 12);
      const viewWidth = Math.max(width * 1.1, size);
      const viewHeight = Math.max(height * 1.1, Math.min(size, height * 2.8 + 40));
      map.style.setProperty('--label-size', `${size / 32}px`);
      map.setAttribute(
        'viewBox',
        `${x + (width - viewWidth) / 2} ${y + (height - viewHeight) / 2} ${viewWidth} ${viewHeight}`,
      );
    } else {
      map.style.removeProperty('--label-size');
      map.setAttribute('viewBox', this.config.viewBox);
    }

    const zoom = this.menu.root.querySelector<HTMLButtonElement>('[data-action="zoom"]')!;
    zoom.setAttribute('aria-pressed', String(this.zoomed));
    zoom.querySelector('span')!.textContent = this.zoomed ? 'Full map' : 'Zoom';
    if (this.hinted) this.showHint(current);
  }

  private showHint(shape: MapShape | undefined): void {
    const outline = this.menu.root.querySelector('[data-hint-shape]');
    outline?.toggleAttribute('hidden', !shape);
    if (shape) outline?.setAttribute('d', shape.path);
    const marker = this.menu.root.querySelector('[data-hint-marker]');
    marker?.toggleAttribute('hidden', !shape);
    if (shape) {
      const scale = this.zoomed
        ? Math.min(1, Math.max(shape.bounds.width, shape.bounds.height) / 160)
        : 1;
      marker?.setAttribute(
        'transform',
        `translate(${shape.center.x} ${shape.center.y}) scale(${scale})`,
      );
    }
  }

  private refreshMute(): void {
    const mute = this.menu.root.querySelector<HTMLButtonElement>('[data-action="mute"]')!;
    mute.innerHTML = soundIcon(preferences.current.muted);
    mute.setAttribute('aria-pressed', String(preferences.current.muted));
  }

  private feedback(message: string) {
    for (const element of this.menu.root.querySelectorAll('[data-feedback]'))
      element.textContent = message;
  }

  private leave(): void {
    this.leaving = true;
    this.menu.root.style.pointerEvents = 'none';
    goToScene(this, 'GameHub');
  }
}
