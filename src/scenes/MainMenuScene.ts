import Phaser from 'phaser';
import { actions } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { MenuFocus } from '../ui/MenuFocus';
import { addSpaceHeader, addSpaceButton, addSpaceLoop } from '../ui/SpaceScene';

const LABELS = ['Play', 'Free Explore', 'Badge Collection', 'Settings'] as const;
const DESTINATIONS = ['PlanetSelect', 'FreeExplore', 'BadgeCollection', 'Settings'] as const;

export class MainMenuScene extends Phaser.Scene {
  private focus = new MenuFocus(4);
  private choices: ReturnType<typeof addSpaceButton>[] = [];
  private focusText!: Phaser.GameObjects.Text;
  constructor() {
    super('MainMenu');
  }

  create(): void {
    for (let index = 0; index < 26; index += 1) {
      const star = this.add.circle(
        40 + ((index * 193) % 1200),
        30 + ((index * 97) % 650),
        2 + (index % 3),
        0xfff4c2,
      );
      addSpaceLoop(this, {
        targets: star,
        alpha: 0.35,
        duration: 900 + index * 29,
        yoyo: true,
      });
    }
    addSpaceHeader(this, 'Dwarf Planet Explorer');
    this.add
      .text(640, 190, 'Visit small worlds with your rover!', {
        fontFamily: 'Arial, sans-serif',
        fontSize: '28px',
        color: '#d2e0ee',
      })
      .setOrigin(0.5);
    this.choices = DESTINATIONS.map((destination, index) =>
      addSpaceButton(
        this,
        640,
        285 + index * 95,
        LABELS[index]!,
        () => goToScene(this, destination),
        390,
      ),
    );
    this.focusText = this.add
      .text(640, 665, '', { fontFamily: 'Arial, sans-serif', fontSize: '23px', color: '#b4e8d2' })
      .setOrigin(0.5);
    this.refreshFocus();
  }

  update(): void {
    if (actions.wasPressed('moveDown')) {
      this.focus.next();
      this.refreshFocus();
    }
    if (actions.wasPressed('moveUp')) {
      this.focus.previous();
      this.refreshFocus();
    }
    if (actions.wasPressed('confirm') || actions.wasPressed('primaryAction'))
      goToScene(this, DESTINATIONS[this.focus.current] ?? 'PlanetSelect');
    if (actions.wasPressed('cancel')) goToScene(this, 'GameHub');
  }

  private refreshFocus(): void {
    this.choices.forEach((choice, index) => choice.setSelected(index === this.focus.current));
    this.focusText.setText(`Selected: ${LABELS[this.focus.current] ?? 'Play'} • Up/Down then Go`);
    this.focusText.setVisible(actions.lastInputMethod !== 'gamepad');
  }
}
