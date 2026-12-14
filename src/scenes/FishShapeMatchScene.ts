import Phaser from 'phaser';
import { playPlacementTone } from '../accessibility/FeedbackTone';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { preferences } from '../core/services';
import {
  createFishShapeMatch,
  matchShapeFish,
  SHAPE_FISH,
  type FishColor,
  type FishShape,
  type FishShapeMatchState,
} from '../games/fish-shape-match/rules';
import { ColorGameUI, typeface, colorBadge, colorPanel, ink } from '../ui/ColorGameUI';
import { enableDragPlacement } from '../ui/DragPlacement';

const TANK = { left: 35, right: 920, top: 125, bottom: 650 } as const;
const PANEL = { left: 965, right: 1245, top: 150, bottom: 625 } as const;

interface MovingFish {
  id: string;
  display: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  velocityX: number;
  velocityY: number;
  cleanupDrag: () => void;
  collected: boolean;
}

export class FishShapeMatchScene extends Phaser.Scene {
  private ui!: ColorGameUI;
  private match: FishShapeMatchState = createFishShapeMatch();
  private fish: MovingFish[] = [];
  private activeDrag: string | undefined;
  private targetDisplay: Phaser.GameObjects.GameObject | undefined;
  private targetText!: Phaser.GameObjects.Text;
  private feedbackText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;

  constructor() {
    super('FishShapeMatch');
  }

  create(): void {
    this.match = createFishShapeMatch();
    this.fish = [];
    this.activeDrag = undefined;
    this.targetDisplay = undefined;

    this.ui = new ColorGameUI(
      this,
      'Fish Shape Match',
      colorBadge(
        '#a3eadc',
        '<path fill="#ffda54" d="M20 32 8 22v20z"/><ellipse cx="36" cy="32" rx="18" ry="14" fill="#ff9c76"/><circle cx="31" cy="32" r="7" fill="white"/><circle cx="46" cy="29" r="1.5"/>',
      ),
    );
    colorPanel(this, 477, 388, TANK.right - TANK.left, TANK.bottom - TANK.top, 0xa4e5f7, 30);
    this.add
      .graphics()
      .fillStyle(0xffda85)
      .fillRoundedRect(38, 593, 879, 55, { tl: 0, tr: 0, bl: 27, br: 27 });
    for (let i = 0; i < 18; i++)
      this.add
        .circle(65 + ((i * 173) % 820), 150 + ((i * 113) % 420), 4 + (i % 6), 0xffffff, 0.45)
        .setStrokeStyle(2, 0xffffff, 0.8);
    for (const x of [85, 400, 812]) {
      for (const j of [-1, 0, 1])
        this.add
          .ellipse(x + 16 * j, 598, 18, j === 0 ? 88 : 62, 0x53c6a4)
          .setRotation(j * 0.42)
          .setStrokeStyle(3, ink);
      this.add.ellipse(x, 626, 78, 23, 0xffbabe).setStrokeStyle(3, ink);
    }
    colorPanel(this, 1105, 388, PANEL.right - PANEL.left, PANEL.bottom - PANEL.top, 0xffffff, 28);
    this.add
      .graphics()
      .fillStyle(0xffda85)
      .fillRoundedRect(967, 153, 276, 96, { tl: 26, tr: 26, bl: 0, br: 0 })
      .lineStyle(3, ink)
      .lineBetween(966, 249, 1244, 249);
    this.add.text(1105, 201, 'Find this shape', { ...typeface, fontSize: '29px' }).setOrigin(0.5);
    this.add.circle(1105, 338, 65, 0xfff8e8).setStrokeStyle(3, ink);
    this.add.text(1105, 494, 'Drag it here!', { ...typeface, fontSize: '23px' }).setOrigin(0.5);
    colorPanel(this, 1105, 562, 222, 60, 0xa3eadc, 20);
    this.targetText = this.add
      .text(1105, 445, '', {
        ...typeface,
        fontSize: '31px',
      })
      .setOrigin(0.5);
    this.progressText = this.add
      .text(1105, 562, '', {
        ...typeface,
        fontSize: '22px',
      })
      .setOrigin(0.5);

    SHAPE_FISH.forEach((data, index) => {
      const x = 180 + (index % 3) * 275;
      const y = 220 + Math.floor(index / 3) * 175;
      const display = this.createFish(data.shape, data.color, x, y).setDepth(10);
      const cleanupDrag = enableDragPlacement(this, display, {
        onSelect: () => {
          this.activeDrag = data.id;
          display.setDepth(25);
        },
        onDrop: (dropX, dropY) => this.dropFish(data.id, dropX, dropY),
      });
      this.fish.push({
        id: data.id,
        display,
        homeX: x,
        homeY: y,
        velocityX: 26 + index * 3,
        velocityY: index % 2 === 0 ? 9 : -8,
        cleanupDrag,
        collected: false,
      });
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const fish of this.fish) fish.cleanupDrag();
      stopSpeaking();
    });

    this.feedbackText = this.add
      .text(477, 686, 'Drag a fish to the matching shape on the right.', {
        ...typeface,
        fontSize: '22px',
        align: 'center',
        wordWrap: { width: 800 },
      })
      .setOrigin(0.5);
    this.refreshTarget();
  }

  update(_time: number, delta: number): void {
    if (this.ui.update()) return;
    const motionScale = preferences.current.reducedMotion ? 0.25 : 1;
    for (const fish of this.fish) {
      if (fish.collected || fish.id === this.activeDrag) continue;
      fish.homeX += (fish.velocityX * Math.min(delta, 40) * motionScale) / 1000;
      fish.homeY += (fish.velocityY * Math.min(delta, 40) * motionScale) / 1000;
      if (fish.homeX < TANK.left + 75 || fish.homeX > TANK.right - 75) {
        fish.velocityX *= -1;
        fish.display.setScale(Math.sign(fish.velocityX), 1);
      }
      if (fish.homeY < TANK.top + 55 || fish.homeY > TANK.bottom - 75) fish.velocityY *= -1;
      fish.display.setPosition(fish.homeX, fish.homeY);
    }
  }

  private dropFish(id: string, x: number, y: number): void {
    const fish = this.fish.find((item) => item.id === id);
    if (!fish || fish.collected) return;
    this.activeDrag = undefined;
    const inPanel = x >= PANEL.left && x <= PANEL.right && y >= PANEL.top && y <= PANEL.bottom;
    if (!inPanel) {
      fish.display.setPosition(fish.homeX, fish.homeY).setDepth(10);
      this.feedbackText.setText('Drag the fish into the panel on the right.');
      return;
    }

    const result = matchShapeFish(this.match, id);
    if (!result.correct) {
      fish.display.setPosition(fish.homeX, fish.homeY).setDepth(10);
      this.feedbackText.setText(result.message);
      return;
    }
    this.match = result.state;
    fish.collected = true;
    fish.cleanupDrag();
    fish.display.setVisible(false);
    this.feedbackText.setText(result.message);
    playPlacementTone(preferences.current.muted);
    speak(result.message, preferences.current.muted);
    this.refreshTarget();
    if (this.match.complete) this.completeGame();
  }

  private refreshTarget(): void {
    this.targetDisplay?.destroy();
    const target = this.match.target;
    if (target) {
      this.targetDisplay = this.createShape(target, 1105, 338, ink, 2.1).setDepth(5);
      this.targetText.setText(target[0]?.toUpperCase() + target.slice(1));
    } else this.targetText.setText('All matched!');
    this.progressText.setText(`Matched: ${this.match.collected} of 9`);
  }

  private completeGame(): void {
    this.ui.complete('You matched all nine shape fish!');
  }

  private createFish(
    shape: FishShape,
    color: FishColor,
    x: number,
    y: number,
  ): Phaser.GameObjects.Container {
    const colors: Readonly<Record<FishColor, number>> = {
      red: 0xe84141,
      green: 0x36b765,
      blue: 0x3975df,
    };
    const body = this.add.ellipse(0, 0, 118, 66, 0x49b9e6).setStrokeStyle(3, ink);
    const tail = this.add.triangle(-56, 0, 0, 0, 36, 27, 0, 54, 0xffda85).setStrokeStyle(3, ink);
    const badge = this.add.circle(5, 0, 24, 0xffffff).setStrokeStyle(3, ink);
    const symbol = this.createShape(shape, 5, 0, colors[color], 0.72);
    const eye = this.add.circle(42, -9, 5, ink);
    const cheek = this.add.ellipse(38, 4, 11, 6, 0xff9eac);
    const smile = this.add
      .graphics()
      .lineStyle(3, ink)
      .beginPath()
      .arc(48, 5, 6, 0, Math.PI)
      .strokePath();
    return this.add
      .container(x, y, [tail, body, badge, symbol, eye, cheek, smile])
      .setSize(145, 95);
  }

  private createShape(
    shape: FishShape,
    x: number,
    y: number,
    color: number,
    scale: number,
  ): Phaser.GameObjects.Shape {
    if (shape === 'circle') return this.add.circle(x, y, 17 * scale, color);
    if (shape === 'square') return this.add.rectangle(x, y, 32 * scale, 32 * scale, color);
    return this.add
      .triangle(x, y, 0, 34 * scale, 17 * scale, 0, 34 * scale, 34 * scale, color)
      .setOrigin(0.5);
  }
}
