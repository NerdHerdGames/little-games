import Phaser from 'phaser';
import { actions, preferences } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { addSpaceHeader, addSpaceButton } from '../ui/SpaceScene';

export class SettingsScene extends Phaser.Scene {
  constructor() {
    super('Settings');
  }
  create(): void {
    addSpaceHeader(this, 'Settings');
    this.add
      .text(640, 165, 'Your choices are saved on this device.', {
        fontFamily: 'Arial',
        fontSize: '25px',
        color: '#b4e8d2',
      })
      .setOrigin(0.5);
    const sound = addSpaceButton(this, 640, 260, 'Sound', () => preferences.toggleMute(), 440);
    const motion = addSpaceButton(
      this,
      640,
      365,
      'Motion',
      () => preferences.toggleReducedMotion(),
      440,
    );
    const sync = () => {
      sound.setLabel(preferences.current.muted ? 'Sound off' : 'Sound on');
      motion.setLabel(preferences.current.reducedMotion ? 'Still view' : 'Gentle motion');
    };
    sync();
    window.addEventListener('preferenceschange', sync);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () =>
      window.removeEventListener('preferenceschange', sync),
    );
    addSpaceButton(
      this,
      640,
      470,
      'Information for Grown-ups',
      () => goToScene(this, 'ParentInfo'),
      440,
    );
    addSpaceButton(this, 640, 585, 'Back to Main Menu', () => goToScene(this, 'MainMenu'), 440);
    this.add
      .text(640, 675, 'No accounts, ads, tracking, or purchases.', {
        fontFamily: 'Arial',
        fontSize: '22px',
        color: '#b4e8d2',
      })
      .setOrigin(0.5);
  }
  update(): void {
    if (actions.wasPressed('cancel')) goToScene(this, 'MainMenu');
  }
}
