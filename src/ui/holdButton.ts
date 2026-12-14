import type Phaser from 'phaser';

export const addHoldButton = (
  scene: Phaser.Scene,
  x: number,
  y: number,
  label: string,
  holdMs: number,
  onComplete: () => void,
  width = 430,
): Phaser.GameObjects.Container => {
  const background = scene.add
    .graphics()
    .fillStyle(0x1c314b)
    .fillRoundedRect(-width / 2, -41, width, 82, 12)
    .lineStyle(2, 0xf3ae9c)
    .strokeRoundedRect(-width / 2, -41, width, 82, 12);
  const fill = scene.add
    .rectangle(-width / 2 + 4, 0, width - 8, 74, 0x813e42, 0.95)
    .setOrigin(0, 0.5)
    .setScale(0, 1);
  const text = scene.add
    .text(0, 0, label, {
      fontFamily: 'Arial',
      fontSize: '20px',
      color: '#ffe2d9',
      fontStyle: 'bold',
    })
    .setOrigin(0.5);
  const button = scene.add
    .container(x, y, [background, fill, text])
    .setSize(width, 82)
    .setInteractive({ useHandCursor: true });
  let timer: Phaser.Time.TimerEvent | undefined;
  let tween: Phaser.Tweens.Tween | undefined;
  const cancel = (): void => {
    timer?.remove();
    timer = undefined;
    tween?.stop();
    tween = undefined;
    fill.setScale(0, 1);
  };
  button.on('pointerdown', () => {
    cancel();
    tween = scene.tweens.add({ targets: fill, scaleX: 1, duration: holdMs });
    timer = scene.time.delayedCall(holdMs, () => {
      cancel();
      onComplete();
    });
  });
  button.on('pointerup', cancel);
  button.on('pointerout', cancel);
  button.on('pointercancel', cancel);
  scene.events.once('shutdown', cancel);
  return button;
};
