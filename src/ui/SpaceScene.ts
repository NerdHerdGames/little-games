import Phaser from 'phaser';
import { stopSpeaking } from '../accessibility/Speech';
import { actions, preferences } from '../core/services';
import { GAME_HEIGHT, GAME_WIDTH } from '../config/settings';
import { ActionMenu } from './ActionMenu';
import { spaceHeader, syncSpaceHeader, spaceBoardOffset } from './SpaceHeader';

interface SpaceOptions {
  instruction?: string;
  score?: string;
  tool?: { label: string; activate: (button: HTMLButtonElement) => void };
}

// Keep the native header outside Phaser's scaled playfield so navigation stays touch-sized.
export function addSpaceHeader(scene: Phaser.Scene, title: string, options: SpaceOptions = {}) {
  scene.cameras.main.setBackgroundColor('#091425');
  const menu = new ActionMenu(actions, 'space-lab space-overlay', title);
  menu.setContent(
    spaceHeader(
      title,
      options.tool ? `<button type="button" data-action="tool">${options.tool.label}</button>` : '',
      '<div class="space-readout" role="status"><strong></strong><span></span></div>',
    ),
  );
  menu.root.dataset.nativeActivation = 'true';
  const score = menu.root.querySelector('.space-readout strong')!;
  const instruction = menu.root.querySelector('.space-readout span')!;
  score.textContent = options.score ?? '';
  instruction.textContent = options.instruction ?? '';
  const sync = () => syncSpaceHeader(menu.root, preferences.current);
  sync();
  window.addEventListener('preferenceschange', sync);

  // The first 93 design pixels are reserved for the header. Fit the remaining
  // board below it even when the header wraps on narrower tablets.
  const game = scene.game.canvas.parentElement!;
  const fit = () => {
    const top = spaceBoardOffset(game.parentElement!.clientHeight, menu.root.offsetHeight);
    game.style.top = top + 'px';
    if (scene.scale.getParentBounds()) scene.scale.refresh();
  };
  const observer = new ResizeObserver(fit);
  observer.observe(menu.root);
  observer.observe(game.parentElement!);
  fit();

  // Leave directional and confirm actions to the current mission's focus system.
  const tool = menu.root.querySelector<HTMLButtonElement>('[data-action="tool"]');
  const update = () => {
    const action = actions.consumeActivation();
    if (action === 'library') scene.scene.start('GameHub');
    else if (action === 'mute') {
      preferences.toggleMute();
      if (preferences.current.muted) stopSpeaking();
    } else if (action === 'motion') preferences.toggleReducedMotion();
    else if (action === 'tool' && tool) options.tool?.activate(tool);
  };
  scene.events.on(Phaser.Scenes.Events.PRE_UPDATE, update);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    scene.events.off(Phaser.Scenes.Events.PRE_UPDATE, update);
    window.removeEventListener('preferenceschange', sync);
    observer.disconnect();
    game.style.removeProperty('top');
    if (scene.scale.getParentBounds()) scene.scale.refresh();
    menu.destroy();
  });
  return { score, instruction, tool };
}

// Only decorative loops follow Still view. Movement and puzzle tweens must finish.
export function addSpaceLoop(
  scene: Phaser.Scene,
  config: Phaser.Types.Tweens.TweenBuilderConfig,
): void {
  const tween = scene.tweens.add({
    ...config,
    paused: preferences.current.reducedMotion,
    repeat: -1,
  });
  const sync = () => {
    if (preferences.current.reducedMotion) tween.pause();
    else tween.resume();
  };
  window.addEventListener('preferenceschange', sync);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
    window.removeEventListener('preferenceschange', sync),
  );
}

export function spacePanel(
  scene: Phaser.Scene,
  x: number,
  y: number,
  width: number,
  height: number,
  color = 0x14253d,
) {
  return scene.add
    .graphics({ x, y })
    .fillStyle(color)
    .fillRoundedRect(-width / 2, -height / 2, width, height, 16)
    .lineStyle(1, 0x526980)
    .strokeRoundedRect(-width / 2, -height / 2, width, height, 16);
}

export function addSpaceButton(
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  onPress: () => void,
  width = 300,
) {
  const height = 80;
  const face = scene.add.graphics();
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: 'Arial',
      fontStyle: 'bold',
      fontSize: '20px',
      color: '#f5f1e4',
      align: 'center',
      wordWrap: { width: width - 20 },
    })
    .setOrigin(0.5);
  const button = scene.add
    .container(x, y, [face, text])
    .setSize(width, height)
    .setInteractive({ useHandCursor: true });
  const draw = (active: boolean) => {
    face
      .clear()
      .fillStyle(active ? 0xb4e8d2 : 0x1c314b)
      .fillRoundedRect(-width / 2, -height / 2, width, height, 12)
      .lineStyle(1, active ? 0xb4e8d2 : 0x526980)
      .strokeRoundedRect(-width / 2, -height / 2, width, height, 12);
    text.setColor(active ? '#10273b' : '#f5f1e4');
  };
  let selected = false;
  draw(false);
  button.on('pointerdown', () => draw(true));
  button.on('pointerout', () => draw(selected));
  button.on('pointerup', () => {
    draw(selected);
    onPress();
  });
  return Object.assign(button, {
    setSelected(value: boolean) {
      selected = value;
      draw(value);
      button.setScale(value ? 1.04 : 1);
    },
    setLabel(value: string) {
      text.setText(value);
    },
  });
}

// Keep the scrolling worlds (depth -10) behind an opaque frame and the fixed UI.
export function frameSpaceView(
  scene: Phaser.Scene,
  { x, y, width, height }: Phaser.Types.Math.RectangleLike,
) {
  const cx = x + width / 2,
    cy = y + height / 2;
  scene.add
    .graphics()
    .setDepth(-1)
    .fillStyle(0x091425)
    .fillRect(0, 0, GAME_WIDTH, y)
    .fillRect(0, y + height, GAME_WIDTH, GAME_HEIGHT - y - height)
    .fillRect(0, y, x, height)
    .fillRect(x + width, y, GAME_WIDTH - x - width, height)
    .lineStyle(2, 0x526980)
    .strokeRect(x, y, width, height)
    .lineStyle(3, 0xb4e8d2)
    .lineBetween(cx - 22, cy, cx + 22, cy)
    .lineBetween(cx, cy - 22, cx, cy + 22);
}
