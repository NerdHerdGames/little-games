import type Phaser from 'phaser';
import { GAME_HEIGHT } from '../config/settings';
// Fit the board so offset + (height - offset) * reserved / GAME_HEIGHT clears the toolbar.
export function boardOffset(height: number, toolbar: number, reserved: number): number {
  return Math.max(
    0,
    Math.ceil((toolbar * GAME_HEIGHT - height * reserved) / (GAME_HEIGHT - reserved)),
  );
}

export function fitCanvasHeader(scene: Phaser.Scene, header: HTMLElement, reserved: number) {
  const game = scene.game.canvas.parentElement!;
  const fit = () => {
    const top = boardOffset(game.parentElement!.clientHeight, header.offsetHeight, reserved);
    game.style.top = top + 'px';
    if (scene.scale.getParentBounds()) scene.scale.refresh();
  };
  const observer = new ResizeObserver(fit);
  observer.observe(header);
  observer.observe(game.parentElement!);
  fit();

  scene.events.once('shutdown', () => {
    observer.disconnect();
    game.style.removeProperty('top');
    if (scene.scale.getParentBounds()) scene.scale.refresh();
  });
}
