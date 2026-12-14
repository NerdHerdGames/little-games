import Phaser from 'phaser';
import { playPlacementTone } from '../../accessibility/FeedbackTone';
import { LetterSpeech } from '../../accessibility/LetterSpeech';
import { goToScene } from '../../core/SceneTransitions';
import { actions, preferences } from '../../core/services';
import { MapPlacementAdapter } from '../../input/MapPlacementAdapter';
import { ActionMenu } from '../../ui/ActionMenu';
import { activities, families, isColor, Lab, name, type Mode } from './rules';
import { game, header, home, instructions } from './view';
import './style.css';

export class ColorLabScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private speech!: LetterSpeech;
  private lab = new Lab();
  private playing = false;
  private leaving = false;

  constructor() {
    super('ColorLab');
  }

  create(): void {
    this.leaving = false;
    this.playing = false;
    this.menu = new ActionMenu(actions, 'color-lab color-theme', 'Color Lab');
    this.menu.root.classList.toggle('cl-still', preferences.current.reducedMotion);
    this.speech = new LetterSpeech(() => preferences.current.muted);
    const adapter = new MapPlacementAdapter(this.menu.root, actions);
    this.menu.setContent(
      '<div class="cl-page"></div><div class="cl-live" role="status" aria-live="polite"></div>',
    );
    this.render('free');
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      adapter.destroy();
      this.speech.destroy();
      this.menu.destroy();
    });
  }

  update(): void {
    if (this.leaving) return;
    if (actions.wasPressed('cancel')) return this.back();
    const drop = actions.consumePlacement();
    if (drop) {
      const { x, y, pieceId } = drop;
      if (x >= 0 && x < 300 && y >= 0 && y <= 100) {
        this.activate(pieceId === 'sort' ? 'bin-' + families[Math.floor(x / 100)]! : pieceId);
      }
      return;
    }
    const id = this.menu.readActivation();
    if (id) this.activate(id);
  }

  private back(): void {
    this.speech.stop();
    if (this.playing) {
      this.playing = false;
      this.render(this.lab.mode);
      return;
    }
    this.leaving = true;
    this.menu.root.inert = true;
    goToScene(this, 'GameHub');
  }

  private activate(id: string): void {
    const lab = this.lab;
    if (id === 'back') return this.back();
    if (id === 'mute') {
      preferences.toggleMute();
      this.menu.root.querySelector('header')!.outerHTML = header(
        this.playing ? lab.mode : undefined,
        preferences.current.muted,
      );
      this.menu.refreshButtons();
      this.focus('mute');
      if (!preferences.current.muted && this.playing) this.speech.name(this.summary());
      return;
    }
    if (id === 'repeat') return this.speech.name(this.summary());
    let focus = id;
    let spoken = '';
    if (Object.hasOwn(activities, id)) {
      this.playing = true;
      lab.start(id as Mode);
      focus = '';
    } else if (id.startsWith('level-')) {
      lab.start(lab.mode, Number(id.slice(6)));
    } else if (id === 'next') {
      lab.next();
      focus = '';
    } else if (id === 'reset') {
      lab.reset();
      focus = '';
    } else if (id === 'mix') {
      lab.combine();
      focus = 'reset';
    } else if (id === 'paint') {
      lab.paint();
    } else if (id.startsWith('bin-')) {
      lab.sort(id.slice(4));
    } else if (id.startsWith('color-')) {
      const color = Number(id.slice(6));
      if (!isColor(color)) return;
      lab.choose(color);
      if (!lab.message) spoken = name(color) + (lab.chosen.length === 2 ? '. Tap Mix!' : '');
      if (lab.chosen.length === 2 && !lab.done) focus = 'mix';
    } else return;
    if (lab.done && !lab.completeWheel)
      focus = lab.mode === 'shop' && !lab.painted ? 'paint' : 'next';
    if (lab.done || spoken) playPlacementTone(preferences.current.muted);
    this.render(focus);
    this.speech.name(spoken || lab.message || this.summary());
  }

  private summary(): string {
    return `${this.lab.prompt} ${instructions(this.lab)}`;
  }

  private focus(action: string): void {
    const root = this.menu.root;
    const control =
      root.querySelector<HTMLButtonElement>(`button[data-action="${action}"]:enabled`) ??
      root.querySelector<HTMLButtonElement>(
        '.cl-palette button:enabled,.cl-bins button:enabled,.cl-dot:enabled',
      );
    control?.focus({ preventScroll: true });
  }
  private render(focus: string): void {
    const root = this.menu.root;
    const mode = this.playing ? this.lab.mode : undefined;
    root.style.setProperty('--tint', mode ? activities[mode][2] : '#a3eadc');
    root.querySelector('.cl-page')!.innerHTML =
      header(mode, preferences.current.muted) + (this.playing ? game(this.lab) : home());
    root.querySelector('.cl-live')!.textContent = this.playing
      ? this.summary()
      : 'Choose an activity.';
    this.menu.refreshButtons();
    this.focus(focus);
  }
}
