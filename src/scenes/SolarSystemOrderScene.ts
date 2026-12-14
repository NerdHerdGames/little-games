import Phaser from 'phaser';
import { playPlacementTone } from '../accessibility/FeedbackTone';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { actions, preferences } from '../core/services';
import {
  createSolarOrderGame,
  placeSolarObject,
  SOLAR_ORDER_NAMES,
  SOLAR_SYSTEM_ORDER,
  type SolarOrderId,
  type SolarOrderState,
} from '../games/solar-system-order/rules';
import { addSpaceHeader, addSpaceButton, spacePanel } from '../ui/SpaceScene';
import { enableDragPlacement } from '../ui/DragPlacement';
import { createPlanetArt, preloadPlanetArt } from '../ui/PlanetArt';
import { enableTapSelection } from '../ui/TapSelection';

const TRAY_X = [100, 280, 460, 640, 820, 1000, 1180] as const;
const SLOT_X = TRAY_X;
const SLOT_Y = [365, 505] as const;
const TRAY_Y = [145, 235] as const;

interface OrderPiece {
  id: SolarOrderId;
  display: Phaser.GameObjects.Container;
  trayX: number;
  trayY: number;
  cleanupDrag: () => void;
  cleanupTap: (() => void) | undefined;
  placed: boolean;
}

export class SolarSystemOrderScene extends Phaser.Scene {
  private order: SolarOrderState = createSolarOrderGame();
  private pieces: OrderPiece[] = [];
  private feedbackText!: Phaser.GameObjects.Text;
  private progressText!: Element;
  private locked = false;

  constructor() {
    super('SolarSystemOrder');
  }

  preload(): void {
    preloadPlanetArt(this, SOLAR_SYSTEM_ORDER);
  }

  create(): void {
    this.order = createSolarOrderGame();
    this.pieces = [];
    this.locked = false;
    this.progressText = addSpaceHeader(this, 'Solar System Order', {
      instruction: 'Drag each world into order, nearest to farthest from the Sun.',
    }).score;
    this.add
      .text(640, 666, 'Sizes and distances are not to scale.', {
        fontFamily: 'Arial',
        fontSize: '18px',
        color: '#a3c2db',
      })
      .setOrigin(0.5);
    for (const id of SOLAR_SYSTEM_ORDER) {
      const display = this.createObject(id, 0, TRAY_Y[0]).setDepth(15);
      const cleanupDrag = enableDragPlacement(this, display, {
        onSelect: () => display.setDepth(30),
        onDrop: (x, y) => this.dropObject(id, x, y),
        onTap: () => speak(SOLAR_ORDER_NAMES[id], preferences.current.muted),
      });
      this.pieces.push({
        id,
        display,
        trayX: 0,
        trayY: TRAY_Y[0],
        cleanupDrag,
        cleanupTap: undefined,
        placed: false,
      });
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const piece of this.pieces) {
        piece.cleanupDrag();
        piece.cleanupTap?.();
      }
      stopSpeaking();
    });

    spacePanel(this, 640, 435, 1220, 286);
    this.add
      .text(65, 312, 'NEAR', {
        fontFamily: 'Arial',
        fontSize: '17px',
        color: '#b4e8d2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    this.add
      .text(65, 559, 'FAR', {
        fontFamily: 'Arial',
        fontSize: '17px',
        color: '#b4e8d2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    SOLAR_SYSTEM_ORDER.forEach((_id, index) => {
      const { x, y } = this.slotPosition(index);
      this.add.ellipse(x, y, 140, 102, 0x091425).setStrokeStyle(2, 0x526980);
      this.add
        .text(x, y - 34, `${index + 1}`, {
          fontFamily: 'Arial',
          fontSize: '17px',
          color: '#f5f1e4',
          fontStyle: 'bold',
        })
        .setOrigin(0.5);
      if (index % 7 !== 6) {
        const firstRow = index < 7;
        this.add
          .text(x + (firstRow ? 89 : -89), y, firstRow ? '→' : '←', {
            fontFamily: 'Arial',
            fontSize: '25px',
            color: '#b4e8d2',
            fontStyle: 'bold',
          })
          .setOrigin(0.5);
      }
    });
    this.add
      .text(1180, 435, '↓', {
        fontFamily: 'Arial',
        fontSize: '30px',
        color: '#b4e8d2',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.feedbackText = this.add
      .text(640, 616, 'Place any object into its correct numbered slot.', {
        fontFamily: 'Arial',
        fontSize: '23px',
        color: '#d2e0ee',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: 850 },
      })
      .setOrigin(0.5);
    this.refreshTray();
  }

  update(): void {
    if (actions.wasPressed('cancel')) this.scene.start('GameHub');
  }

  private dropObject(id: SolarOrderId, x: number, y: number): void {
    const piece = this.pieces.find((item) => item.id === id);
    if (!piece) return;
    if (this.locked || piece.placed) {
      piece.display.setPosition(piece.trayX, piece.trayY).setDepth(15);
      return;
    }
    const slotIndex = this.closestSlot(x, y);
    const result = placeSolarObject(this.order, id, slotIndex);
    if (!result.correct) {
      piece.display.setPosition(piece.trayX, piece.trayY).setDepth(15);
      this.feedbackText.setText(result.message);
      return;
    }

    this.order = result.state;
    piece.placed = true;
    piece.cleanupDrag();
    piece.cleanupTap = enableTapSelection(this, piece.display, () =>
      speak(SOLAR_ORDER_NAMES[id], preferences.current.muted),
    );
    const correctSlot = SOLAR_SYSTEM_ORDER.indexOf(id);
    const target = this.slotPosition(correctSlot);
    piece.display.setPosition(target.x, target.y + 8).setDepth(20);
    this.feedbackText.setText(result.message);
    playPlacementTone(preferences.current.muted);
    if (!preferences.current.reducedMotion)
      this.tweens.add({ targets: piece.display, scale: 1.12, duration: 170, yoyo: true });
    this.locked = true;
    this.time.delayedCall(preferences.current.reducedMotion ? 100 : 350, () => {
      this.locked = false;
      this.refreshTray();
      if (this.order.complete) this.completeGame();
    });
  }

  private refreshTray(): void {
    const visibleIds = this.order.trayOrder.filter((id) => !this.order.placed.includes(id));
    for (const piece of this.pieces) {
      if (piece.placed) continue;
      const trayIndex = visibleIds.indexOf(piece.id);
      piece.display.setVisible(trayIndex >= 0);
      if (trayIndex >= 0) {
        piece.trayX = TRAY_X[trayIndex % 7] ?? 100;
        piece.trayY = TRAY_Y[Math.floor(trayIndex / 7)] ?? TRAY_Y[0];
        piece.display.setPosition(piece.trayX, piece.trayY).setDepth(15);
      }
    }
    this.progressText.textContent = `Placed: ${this.order.placed.length} of 14`;
  }

  private closestSlot(x: number, y: number): number {
    let closest = -1;
    let distance = 78;
    SOLAR_SYSTEM_ORDER.forEach((_id, index) => {
      const slot = this.slotPosition(index);
      const candidate = Phaser.Math.Distance.Between(x, y, slot.x, slot.y);
      if (candidate < distance) {
        distance = candidate;
        closest = index;
      }
    });
    return closest;
  }

  private slotPosition(index: number): { x: number; y: number } {
    const row = Math.floor(index / 7);
    const column = index % 7;
    const xIndex = row === 0 ? column : 6 - column;
    return { x: SLOT_X[xIndex] ?? 100, y: SLOT_Y[row] ?? 345 };
  }

  private completeGame(): void {
    const shade = this.add.rectangle(0, 0, 1280, 720, 0x0d1b2a, 0.9).setOrigin(0);
    const panel = spacePanel(this, 640, 350, 800, 430);
    const title = this.add
      .text(640, 240, 'Wonderful! You ordered fourteen worlds from near to far!', {
        fontFamily: 'Arial',
        fontSize: '38px',
        color: '#f5f1e4',
        fontStyle: 'bold',
        align: 'center',
        wordWrap: { width: 690 },
      })
      .setOrigin(0.5);
    const replay = addSpaceButton(this, 500, 445, 'Play Again', () => this.scene.restart(), 250);
    const library = addSpaceButton(this, 790, 445, 'Games', () => this.scene.start('GameHub'), 250);
    this.add.container(0, 0, [shade, panel, title, replay, library]).setDepth(100);
  }

  private createObject(id: SolarOrderId, x: number, y: number): Phaser.GameObjects.Container {
    const parts: Phaser.GameObjects.GameObject[] = [];
    parts.push(createPlanetArt(this, id, 0, -8, { maxWidth: 82, maxHeight: 58 }));
    const label = this.add
      .text(0, 32, SOLAR_ORDER_NAMES[id], {
        fontFamily: 'Arial',
        fontSize: '15px',
        color: '#f5f1e4',
        backgroundColor: '#14253d',
        padding: { x: 4, y: 2 },
        fontStyle: 'bold',
      })
      .setOrigin(0.5);
    parts.push(label);
    return this.add.container(x, y, parts).setSize(130, 90);
  }
}
