import Phaser from 'phaser';
import { actions, preferences } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { PLANETS } from '../data/planets';
import { addSpaceHeader, addSpaceButton } from '../ui/SpaceScene';
import { createPlanetArt, preloadPlanetArt } from '../ui/PlanetArt';

export class AllWorldsCelebrationScene extends Phaser.Scene {
  constructor() {
    super('AllWorldsCelebration');
  }
  preload(): void {
    preloadPlanetArt(
      this,
      PLANETS.map(({ id }) => id),
    );
  }
  create(): void {
    addSpaceHeader(this, 'Dwarf Planet Explorer');
    this.add
      .text(640, 145, 'You explored five little worlds!', {
        fontFamily: 'Arial',
        fontSize: '52px',
        color: '#b4e8d2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(640, 205, 'Every dwarf-planet badge is unlocked.', {
        fontFamily: 'Arial',
        fontSize: '27px',
        color: '#d2e0ee',
      })
      .setOrigin(0.5);
    PLANETS.forEach((planet, index) => {
      const x = 170 + index * 235;
      const world = createPlanetArt(this, planet.id, x, 315, {
        maxWidth: 145,
        maxHeight: 130,
      });
      this.add
        .text(x, 410, planet.name, {
          fontFamily: 'Arial',
          fontSize: '25px',
          color: '#f5f1e4',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      if (!preferences.current.reducedMotion)
        this.tweens.add({
          targets: world,
          y: 305,
          duration: 1100 + index * 90,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
    });
    addSpaceButton(
      this,
      285,
      570,
      'Badge Collection',
      () => goToScene(this, 'BadgeCollection'),
      330,
    );
    addSpaceButton(this, 640, 570, 'Play Again', () => goToScene(this, 'PlanetSelect'), 280);
    addSpaceButton(this, 1000, 570, 'Free Explore', () => goToScene(this, 'FreeExplore'), 300);
  }
  update(): void {
    if (actions.wasPressed('confirm')) goToScene(this, 'FreeExplore');
  }
}
