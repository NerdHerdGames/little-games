import Phaser from 'phaser';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { actions, preferences, progress } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { FACTS_BY_PLANET, PLANETS } from '../data/planets';
import type { PlanetId } from '../storage/ProgressStore';
import { addSpaceHeader, addSpaceButton, spacePanel } from '../ui/SpaceScene';
import { createPlanetArt, preloadPlanetArt } from '../ui/PlanetArt';

type FactPlanetId = keyof typeof FACTS_BY_PLANET;

export class FactCardScene extends Phaser.Scene {
  private index = 0;
  private planetId: FactPlanetId = 'ceres';
  private facts: readonly string[] = FACTS_BY_PLANET.ceres;
  private fact!: Phaser.GameObjects.Text;
  private counter!: Phaser.GameObjects.Text;

  constructor() {
    super('FactCard');
  }

  preload(): void {
    preloadPlanetArt(
      this,
      PLANETS.map(({ id }) => id),
    );
  }

  create(data: { planetId?: PlanetId } = {}): void {
    this.index = 0;
    this.planetId = isFactPlanetId(data.planetId) ? data.planetId : 'ceres';
    this.facts = FACTS_BY_PLANET[this.planetId];
    const planet = PLANETS.find((candidate) => candidate.id === this.planetId);
    createPlanetArt(this, this.planetId, 230, 340, { maxWidth: 330, maxHeight: 270 });
    addSpaceHeader(this, (planet?.name ?? 'Planet') + ' Discovery Card');
    spacePanel(this, 790, 310, 750, 350);
    this.fact = this.add
      .text(790, 300, '', {
        fontFamily: 'Arial',
        fontSize: '38px',
        color: '#f5f1e4',
        align: 'center',
        wordWrap: { width: 680 },
        lineSpacing: 12,
      })
      .setOrigin(0.5);
    this.counter = this.add
      .text(790, 445, '', { fontFamily: 'Arial', fontSize: '22px', color: '#c7d9ed' })
      .setOrigin(0.5);
    addSpaceButton(this, 500, 555, 'Previous', () => this.previous(), 250);
    addSpaceButton(this, 790, 555, 'Next', () => this.next(), 250);
    addSpaceButton(
      this,
      500,
      650,
      'Read Aloud',
      () => speak(this.facts[this.index] ?? '', preferences.current.muted),
      260,
    );
    addSpaceButton(this, 810, 650, 'Finish Mission', () => this.finish(), 320);
    this.refresh();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopSpeaking);
  }

  update(): void {
    if (actions.wasPressed('moveRight')) this.next();
    if (actions.wasPressed('moveLeft')) this.previous();
    if (actions.wasPressed('confirm')) {
      if (this.index === this.facts.length - 1) this.finish();
      else this.next();
    }
    if (actions.wasPressed('cancel')) goToScene(this, 'PlanetSelect');
  }

  private next(): void {
    this.index = Math.min(this.facts.length - 1, this.index + 1);
    this.refresh();
  }

  private previous(): void {
    this.index = Math.max(0, this.index - 1);
    this.refresh();
  }

  private refresh(): void {
    stopSpeaking();
    this.fact.setText(this.facts[this.index] ?? '');
    this.counter.setText(`Fact ${this.index + 1} of ${this.facts.length}`);
  }

  private finish(): void {
    progress.unlock(this.planetId);
    if (progress.areAllUnlocked()) goToScene(this, 'AllWorldsCelebration');
    else goToScene(this, 'BadgeCollection', { fromMission: true });
  }
}

const isFactPlanetId = (value: PlanetId | undefined): value is FactPlanetId =>
  value !== undefined && value in FACTS_BY_PLANET;
