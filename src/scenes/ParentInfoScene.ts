import Phaser from 'phaser';
import { actions, progress } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { addSpaceHeader, addSpaceButton } from '../ui/SpaceScene';
import { addHoldButton } from '../ui/holdButton';

export class ParentInfoScene extends Phaser.Scene {
  private status!: Phaser.GameObjects.Text;
  constructor() {
    super('ParentInfo');
  }
  create(): void {
    addSpaceHeader(this, 'Information for Grown-ups');
    this.add
      .text(
        640,
        245,
        [
          '• Progress is stored only on this device.',
          '• There are no accounts or advertisements.',
          '• There is no analytics tracking.',
          '• The game makes no gameplay network requests.',
          '• Progress can be reset locally below.',
        ].join('\n'),
        { fontFamily: 'Arial', fontSize: '29px', color: '#f5f1e4', lineSpacing: 15 },
      )
      .setOrigin(0.5);
    this.status = this.add
      .text(640, 430, 'Hold the reset button for 2 seconds to prevent accidents.', {
        fontFamily: 'Arial',
        fontSize: '22px',
        color: '#b4e8d2',
      })
      .setOrigin(0.5);
    addHoldButton(this, 640, 510, 'Hold to Reset All Badge Progress', 2000, () => {
      progress.reset();
      this.status.setText('Progress was reset on this device.');
    });
    addSpaceButton(this, 640, 625, 'Back to Settings', () => goToScene(this, 'Settings'), 360);
  }
  update(): void {
    if (actions.wasPressed('cancel')) goToScene(this, 'Settings');
  }
}
