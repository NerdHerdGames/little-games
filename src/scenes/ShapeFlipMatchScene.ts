import Phaser from 'phaser';
import { playPlacementTone } from '../accessibility/FeedbackTone';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { preferences } from '../core/services';
import {
  concealShapeCards,
  createShapeFlipMatch,
  flipShapeCard,
  type ShapeFlipMatchState,
  type ShapeMatchCard,
} from '../games/shape-flip-match/rules';
import type { FishColor, FishShape } from '../games/fish-shape-match/rules';
import { ColorGameUI, typeface, colorBadge, colorPanel, drawPanel, ink } from '../ui/ColorGameUI';
import { enableTapSelection } from '../ui/TapSelection';

interface CardDisplay {
  card: ShapeMatchCard;
  container: Phaser.GameObjects.Container;
  background: Phaser.GameObjects.Graphics;
  check: Phaser.GameObjects.Text;
  backText: Phaser.GameObjects.Text;
  symbol: Phaser.GameObjects.Shape;
  label: Phaser.GameObjects.Text;
  cleanupTap: () => void;
}

export class ShapeFlipMatchScene extends Phaser.Scene {
  private ui!: ColorGameUI;
  private match: ShapeFlipMatchState = createShapeFlipMatch();
  private cards: CardDisplay[] = [];
  private feedbackText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private locked = false;

  constructor() {
    super('ShapeFlipMatch');
  }

  create(): void {
    this.match = createShapeFlipMatch();
    this.cards = [];
    this.locked = false;

    this.ui = new ColorGameUI(
      this,
      'Shape Flip Match',
      colorBadge(
        '#ffda85',
        '<rect x="12" y="11" width="28" height="37" rx="5" fill="#ffbabe" transform="rotate(-12 26 29)"/><g transform="rotate(16 38 34)"><rect x="24" y="16" width="28" height="37" rx="5" fill="white"/><circle cx="38" cy="34" r="8" fill="#a3eadc"/></g>',
      ),
    );
    this.add
      .text(91, 133, 'Flip two cards to find a matching pair.', { ...typeface, fontSize: '25px' })
      .setOrigin(0, 0.5);
    colorPanel(this, 1090, 133, 192, 48, 0xffda85, 18);
    this.progressText = this.add
      .text(1090, 133, '', { ...typeface, fontSize: '22px' })
      .setOrigin(0.5);
    this.match.deck.forEach((card, index) => {
      const column = index % 6;
      const row = Math.floor(index / 6);
      const display = this.createCard(card, 180 + column * 184, 243 + row * 164);
      this.cards.push(display);
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const card of this.cards) card.cleanupTap();
      stopSpeaking();
    });
    this.feedbackText = this.add
      .text(640, 682, 'Tap a card to begin.', {
        ...typeface,
        fontSize: '23px',
        align: 'center',
        wordWrap: { width: 600 },
      })
      .setOrigin(0.5);
    this.refreshProgress();
  }

  update(): void {
    this.ui.update();
  }

  private selectCard(cardId: string): void {
    if (this.locked) return;
    const result = flipShapeCard(this.match, cardId);
    if (!result.accepted) return;
    this.match = result.state;
    this.showCard(cardId);

    if (result.matchedPair) {
      for (const card of this.cards) {
        if (!this.match.matched.includes(card.card.id)) continue;
        drawPanel(card.background, 164, 142, 0xbff4df);
        card.check.setVisible(true);
        card.cleanupTap();
      }
      this.feedbackText.setText(result.spokenText);
      playPlacementTone(preferences.current.muted);
      speak(result.spokenText, preferences.current.muted);
      this.refreshProgress();
      if (this.match.complete) {
        this.locked = true;
        this.time.delayedCall(900, () => this.completeGame());
      }
      return;
    }

    speak(result.spokenText, preferences.current.muted);
    if (!result.needsConceal) {
      this.feedbackText.setText('Now choose one more card.');
      return;
    }

    const cardsToHide = [...this.match.revealed];
    this.locked = true;
    this.feedbackText.setText('Those are different. Watch them, then try again.');
    this.time.delayedCall(1100, () => {
      for (const id of cardsToHide) this.hideCard(id);
      this.match = concealShapeCards(this.match);
      this.locked = false;
      this.feedbackText.setText('Choose two more cards.');
    });
  }

  private createCard(card: ShapeMatchCard, x: number, y: number): CardDisplay {
    const background = this.add.graphics();
    this.drawCardBack(background);
    const check = this.add
      .text(54, -45, '✓', { ...typeface, fontSize: '28px' })
      .setOrigin(0.5)
      .setVisible(false);
    const backText = this.add
      .text(0, 0, '?', {
        ...typeface,
        fontSize: '58px',
      })
      .setOrigin(0.5);
    const symbol = this.createShape(
      card.shape,
      0,
      -26,
      this.shapeColor(card.color),
      1.35,
    ).setVisible(false);
    const label = this.add
      .text(0, 36, `${card.color}\n${card.shape}`, {
        ...typeface,
        fontSize: '19px',
        align: 'center',
      })
      .setOrigin(0.5)
      .setVisible(false);
    const container = this.add
      .container(x, y, [background, backText, symbol, label, check])
      .setSize(164, 142);
    const cleanupTap = enableTapSelection(this, container, () => this.selectCard(card.id));
    return { card, container, background, check, backText, symbol, label, cleanupTap };
  }

  private showCard(cardId: string): void {
    const card = this.cards.find(({ card: data }) => data.id === cardId);
    if (!card) return;
    drawPanel(card.background, 164, 142, 0xffffff);
    card.backText.setVisible(false);
    card.symbol.setVisible(true);
    card.label.setVisible(true);
    if (!preferences.current.reducedMotion)
      this.tweens.add({ targets: card.container, scaleX: 1.06, duration: 100, yoyo: true });
  }

  private drawCardBack(background: Phaser.GameObjects.Graphics): void {
    drawPanel(background, 164, 142, 0xb8d9ff)
      .fillStyle(0x91bfea)
      .fillEllipse(0, 39, 87, 16)
      .fillStyle(0xfff8e8)
      .fillCircle(0, 0, 40)
      .lineStyle(3, ink)
      .strokeCircle(0, 0, 40);
    for (const x of [-54, 54]) {
      const y = x > 0 ? -31 : 31;
      background
        .fillStyle(0xffda54)
        .beginPath()
        .moveTo(x, y - 13)
        .lineTo(x + 7, y)
        .lineTo(x, y + 13)
        .lineTo(x - 7, y)
        .closePath()
        .fillPath()
        .strokePath();
    }
  }

  private hideCard(cardId: string): void {
    const card = this.cards.find(({ card: data }) => data.id === cardId);
    if (!card || this.match.matched.includes(cardId)) return;
    this.drawCardBack(card.background);
    card.backText.setVisible(true);
    card.symbol.setVisible(false);
    card.label.setVisible(false);
  }

  private refreshProgress(): void {
    this.progressText.setText(`Pairs: ${this.match.pairs} of 9`);
  }

  private completeGame(): void {
    this.ui.complete('You matched all nine pairs!');
  }

  private shapeColor(color: FishColor): number {
    return { red: 0xe84141, green: 0x36b765, blue: 0x3975df }[color];
  }

  private createShape(
    shape: FishShape,
    x: number,
    y: number,
    color: number,
    scale: number,
  ): Phaser.GameObjects.Shape {
    if (shape === 'circle') return this.add.circle(x, y, 21 * scale, color);
    if (shape === 'square') return this.add.rectangle(x, y, 40 * scale, 40 * scale, color);
    return this.add
      .triangle(x, y, 0, 42 * scale, 21 * scale, 0, 42 * scale, 42 * scale, color)
      .setOrigin(0.5);
  }
}
