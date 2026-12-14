import Phaser from 'phaser';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { actions, preferences } from '../core/services';
import { goToScene } from '../core/SceneTransitions';
import { FACTS_BY_PLANET, PLANETS } from '../data/planets';
import { MenuFocus } from '../ui/MenuFocus';
import { addSpaceHeader, addSpaceButton } from '../ui/SpaceScene';
import { createPlanetArt, preloadPlanetArt } from '../ui/PlanetArt';

export class FreeExploreScene extends Phaser.Scene {
  private focus = new MenuFocus(PLANETS.length);
  private factIndex = 0;
  private illustration!: Phaser.GameObjects.Container;
  private title!: Phaser.GameObjects.Text;
  private fact!: Phaser.GameObjects.Text;
  private counter!: Phaser.GameObjects.Text;
  private cards: ReturnType<typeof addSpaceButton>[] = [];
  constructor() {
    super('FreeExplore');
  }

  preload(): void {
    preloadPlanetArt(
      this,
      PLANETS.map(({ id }) => id),
    );
  }

  create(): void {
    this.factIndex = 0;
    this.cards = [];
    addSpaceHeader(this, 'Free Explore');
    PLANETS.forEach((planet, index) => {
      const x = 145 + index * 245;
      const card = addSpaceButton(
        this,
        x,
        155,
        planet.name,
        () => {
          this.focus.set(index);
          this.factIndex = 0;
          this.refresh();
        },
        215,
      );
      this.cards.push(card);
    });
    this.illustration = createPlanetArt(this, this.planet().id, 260, 355, {
      maxWidth: 255,
      maxHeight: 240,
    });
    this.title = this.add
      .text(260, 520, '', {
        fontFamily: 'Arial',
        fontSize: '35px',
        color: '#f5f1e4',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.fact = this.add
      .text(780, 330, '', {
        fontFamily: 'Arial',
        fontSize: '35px',
        color: '#f5f1e4',
        align: 'center',
        wordWrap: { width: 620 },
        lineSpacing: 10,
      })
      .setOrigin(0.5);
    this.counter = this.add
      .text(780, 450, '', { fontFamily: 'Arial', fontSize: '21px', color: '#b4e8d2' })
      .setOrigin(0.5);
    addSpaceButton(this, 450, 550, 'Previous Fact', () => this.previousFact(), 230);
    addSpaceButton(this, 695, 550, 'Next Fact', () => this.nextFact(), 230);
    addSpaceButton(this, 940, 550, 'Replay Mission', () => this.replay(), 230);
    addSpaceButton(
      this,
      500,
      655,
      'Hear Name',
      () => speak(this.planet().name, preferences.current.muted),
      250,
    );
    addSpaceButton(this, 820, 655, 'Main Menu', () => goToScene(this, 'MainMenu'), 250);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, stopSpeaking);
    this.refresh();
  }

  update(): void {
    if (actions.wasPressed('moveRight')) {
      this.focus.next();
      this.factIndex = 0;
      this.refresh();
    }
    if (actions.wasPressed('moveLeft')) {
      this.focus.previous();
      this.factIndex = 0;
      this.refresh();
    }
    if (actions.wasPressed('moveDown')) this.nextFact();
    if (actions.wasPressed('moveUp')) this.previousFact();
    if (actions.wasPressed('confirm')) this.replay();
    if (actions.wasPressed('cancel')) goToScene(this, 'MainMenu');
  }

  private planet() {
    return PLANETS[this.focus.current] ?? PLANETS[0]!;
  }
  private facts(): readonly string[] {
    return FACTS_BY_PLANET[this.planet().id];
  }
  private refresh(): void {
    stopSpeaking();
    const planet = this.planet();
    const facts = this.facts();
    this.cards.forEach((card, index) => card.setSelected(index === this.focus.current));
    this.illustration.destroy(true);
    this.illustration = createPlanetArt(this, planet.id, 260, 355, {
      maxWidth: 255,
      maxHeight: 240,
    });
    this.title.setText(planet.name);
    this.fact.setText(facts[this.factIndex] ?? '');
    this.counter.setText(`Fact ${this.factIndex + 1} of ${facts.length}`);
  }
  private nextFact(): void {
    this.factIndex = Math.min(this.facts().length - 1, this.factIndex + 1);
    this.refresh();
  }
  private previousFact(): void {
    this.factIndex = Math.max(0, this.factIndex - 1);
    this.refresh();
  }
  private replay(): void {
    const scene = this.planet().missionScene;
    if (scene) goToScene(this, scene);
  }
}
