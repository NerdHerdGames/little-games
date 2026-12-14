import Phaser from 'phaser';
import { stopSpeaking } from '../accessibility/Speech';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/settings';
import { actions, preferences } from '../core/services';
import { ActionMenu } from './ActionMenu';
import { fitCanvasHeader } from './CanvasHeader';
import { audioIcon, button, colorHeader } from './ColorHeader';

export const ink = 0x193550;
export const typeface = {
  fontFamily: '"Trebuchet MS", Arial, sans-serif',
  color: '#193550',
  fontStyle: 'bold',
};

export function drawPanel(
  g: Phaser.GameObjects.Graphics,
  width: number,
  height: number,
  fill: number,
  radius = 24,
  shadow = 5,
) {
  const x = -width / 2,
    y = -height / 2;
  return g
    .clear()
    .fillStyle(ink)
    .fillRoundedRect(x, y + shadow, width, height, radius)
    .fillStyle(fill)
    .fillRoundedRect(x, y, width, height, radius)
    .lineStyle(3, ink)
    .strokeRoundedRect(x, y, width, height, radius);
}

export function colorPanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  fill: number,
  radius = 24,
) {
  return drawPanel(scene.add.graphics({ x, y }), width, height, fill, radius);
}

export function colorBadge(fill: string, art: string) {
  return `<svg class="color-badge" aria-hidden="true" viewBox="0 0 64 64" stroke="currentColor" stroke-width="3" stroke-linejoin="round" stroke-linecap="round">
    <circle cx="32" cy="32" r="30" fill="${fill}"/>${art}</svg>`;
}

interface Choice {
  label: string;
  run: () => void;
}
interface Dialog {
  menu: ActionMenu;
  choices: Choice[];
  cancel: () => void;
}

export class ColorGameUI {
  private readonly header: ActionMenu;
  private dialog: Dialog | undefined;
  constructor(
    private readonly scene: Phaser.Scene,
    title: string,
    private readonly badge: string,
    private readonly tool?: Choice,
  ) {
    const paper = 'color-dotted-paper';
    if (!scene.textures.exists(paper)) {
      // Cache the paper once so the dots don't need to be drawn every frame.
      const dots = scene.add
        .graphics()
        .fillStyle(0xfff8e8)
        .fillRect(0, 0, GAME_WIDTH, GAME_HEIGHT)
        .fillStyle(0xebdfc6);
      for (let y = 12; y < GAME_HEIGHT; y += 24)
        for (let x = 12; x < GAME_WIDTH; x += 24) dots.fillCircle(x, y, 1.4);
      dots.generateTexture(paper, GAME_WIDTH, GAME_HEIGHT);
      dots.destroy();
    }
    scene.add.image(0, 0, paper).setOrigin(0).setDepth(-30);
    this.header = new ActionMenu(actions, 'color-theme color-toolbar', title);
    this.header.root.dataset.nativeActivation = 'true';
    this.header.setContent(
      colorHeader(title, preferences.current.muted, badge, tool ? button('tool', tool.label) : ''),
    );
    fitCanvasHeader(scene, this.header.root, 105);
    scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.closeDialog();
      this.header.destroy();
    });
  }

  update(): boolean {
    if (actions.wasPressed('cancel')) {
      if (this.dialog) this.dialog.cancel();
      else this.leave();
      return true;
    }
    if (this.dialog) {
      const action = this.dialog.menu.readActivation();
      if (action === 'cancel') this.dialog.cancel();
      else if (action !== undefined) this.dialog.choices[Number(action)]?.run();
      return true;
    }
    const action = actions.consumeActivation();
    if (action === 'back') this.leave();
    if (action === 'tool') this.tool?.run();
    if (action === 'mute') {
      preferences.toggleMute();
      const { muted } = preferences.current;
      if (muted) stopSpeaking();
      const control = this.header.root.querySelector('[data-action="mute"]')!;
      control.innerHTML = audioIcon(muted);
      control.setAttribute('aria-pressed', String(muted));
    }
    return action === 'back';
  }

  private leave() {
    this.scene.scene.start('GameHub');
  }

  showDialog(title: string, choices: Choice[], question?: { name: string; cancel: () => void }) {
    this.closeDialog();
    this.header.root.inert = true;
    const menu = new ActionMenu(actions, 'color-theme color-dialog', title);
    menu.root.setAttribute('role', 'dialog');
    menu.root.setAttribute('aria-modal', 'true');
    menu.setContent(`<div class="color-sheet">
      <div class="color-banner">${this.badge}${question ? question.name : 'Well done!'}</div>
      <h2>${title}</h2>
      <div class="${question ? 'color-answers' : 'color-actions'}">${choices.map(({ label }, i) => button(String(i), label)).join('')}</div>
      ${question ? button('cancel', 'Close', 'color-close') + '<p role="status">Choose one answer.</p>' : ''}
      </div>`);
    this.dialog = { menu, choices, cancel: question?.cancel ?? (() => this.leave()) };
    menu.root.querySelector('button')?.focus({ preventScroll: true });
  }

  feedback(text: string) {
    const status = this.dialog?.menu.root.querySelector('[role="status"]');
    if (status) status.textContent = text;
  }

  closeDialog() {
    this.dialog?.menu.destroy();
    this.dialog = undefined;
    this.header.root.inert = false;
  }

  complete(title: string) {
    this.showDialog(title, [
      { label: 'Play Again', run: () => this.scene.scene.restart() },
      ...(this.tool ? [this.tool] : []),
      { label: 'Library', run: () => this.leave() },
    ]);
  }
}
