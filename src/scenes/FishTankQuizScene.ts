import Phaser from 'phaser';
import { playPlacementTone } from '../accessibility/FeedbackTone';
import { speak, stopSpeaking } from '../accessibility/Speech';
import { preferences } from '../core/services';
import {
  answerFishQuestion,
  createFishTankState,
  SEA_ANIMALS,
  type FishTankState,
  type SeaAnimalId,
} from '../games/fish-tank/rules';
import { ColorGameUI, typeface, colorPanel, colorBadge, ink } from '../ui/ColorGameUI';
import { enableDragPlacement } from '../ui/DragPlacement';

import { enableTapSelection } from '../ui/TapSelection';

const TANK = { left: 340, right: 1240, top: 120, bottom: 650 } as const;
const OCEAN_ANIMALS_TEXTURE = 'ocean-animals';
const FISH_TANK_BACKGROUND_TEXTURE = 'fish-tank-quiz-background';
const SWIM_FRAME_COUNT = 6;
const SWIM_FRAME_WIDTH = 362;
interface AnimalAnimationDefinition {
  texture: string;
  path: string;
  cropY: number;
  cropHeight: number;
  frameRate: number;
  sizeMultiplier: number;
}
const ANIMAL_ANIMATIONS: Record<SeaAnimalId, AnimalAnimationDefinition> = {
  clownfish: {
    texture: 'clownfish-animation-sheet',
    path: 'assets/ocean/ClownFishAnimation.png',
    cropY: 210,
    cropHeight: 250,
    frameRate: 7,
    sizeMultiplier: 1,
  },
  'regal-blue-tang': {
    texture: 'regal-blue-tang-animation-sheet',
    path: 'assets/ocean/RegalBlueTangAnimation.png',
    cropY: 210,
    cropHeight: 250,
    frameRate: 7,
    sizeMultiplier: 1,
  },
  pufferfish: {
    texture: 'pufferfish-animation-sheet',
    path: 'assets/ocean/PufferFishAnimation.png',
    cropY: 205,
    cropHeight: 280,
    frameRate: 6,
    sizeMultiplier: 1,
  },
  shark: {
    texture: 'shark-animation-sheet',
    path: 'assets/ocean/SharkAnimation.png',
    cropY: 235,
    cropHeight: 210,
    frameRate: 7,
    sizeMultiplier: 2,
  },
  'sea-turtle': {
    texture: 'sea-turtle-animation-sheet',
    path: 'assets/ocean/SeaTurtleAnimation.png',
    cropY: 220,
    cropHeight: 260,
    frameRate: 6,
    sizeMultiplier: 1,
  },
  jellyfish: {
    texture: 'jellyfish-animation-sheet',
    path: 'assets/ocean/JellyFishAnimation.png',
    cropY: 140,
    cropHeight: 390,
    frameRate: 5,
    sizeMultiplier: 1,
  },
};
const OCEAN_ANIMAL_FRAMES: Record<
  SeaAnimalId,
  { x: number; y: number; width: number; height: number }
> = {
  clownfish: { x: 45, y: 125, width: 445, height: 325 },
  'regal-blue-tang': { x: 535, y: 125, width: 430, height: 325 },
  jellyfish: { x: 1025, y: 90, width: 345, height: 430 },
  shark: { x: 20, y: 570, width: 525, height: 365 },
  'sea-turtle': { x: 550, y: 630, width: 430, height: 315 },
  pufferfish: { x: 1005, y: 575, width: 430, height: 380 },
};

interface SwimmingAnimal {
  id: SeaAnimalId;
  display: Phaser.GameObjects.Container;
  startX: number;
  startY: number;
  velocityX: number;
  velocityY: number;
  released: boolean;
  cleanupDrag: () => void;
  cleanupTap: (() => void) | undefined;
  label: Phaser.GameObjects.Text;
}

export class FishTankQuizScene extends Phaser.Scene {
  private ui!: ColorGameUI;
  private state: FishTankState = createFishTankState();
  private animals: SwimmingAnimal[] = [];
  private pending: SwimmingAnimal | undefined;

  private instructions!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private selectedNameText!: Phaser.GameObjects.Text;

  constructor() {
    super('FishTankQuiz');
  }

  preload(): void {
    this.load.image(OCEAN_ANIMALS_TEXTURE, 'assets/ocean/OceanAnimals.png');
    this.load.image(FISH_TANK_BACKGROUND_TEXTURE, 'assets/ocean/FishTankQuizBackground.png');
    for (const definition of Object.values(ANIMAL_ANIMATIONS))
      this.load.image(definition.texture, definition.path);
  }

  create(): void {
    this.state = createFishTankState();
    this.animals = [];
    this.pending = undefined;

    this.registerAnimalFrames();
    this.registerAnimalAnimations();

    this.ui = new ColorGameUI(
      this,
      'Fish Tank Quiz',
      colorBadge(
        '#b8d9ff',
        '<path d="M11 23h42l-4 19q-2 8-17 8T15 42Z" fill="white"/><path d="M14 32q9-5 18 0t18 0l-2 10q-15 14-32 0Z" fill="#75dae3" stroke="none"/><ellipse cx="34" cy="35" rx="10" ry="7" fill="#ffae63"/><path fill="#ffda54" d="M24 35 17 30v10Z"/><circle cx="39" cy="34" r="1"/><circle cx="44" cy="17" r="3" fill="white"/>',
      ),
      { label: 'Watch Tank', run: () => this.watchFullTank() },
    );
    colorPanel(this, 790, 385, 916, 546, 0xa3eadc, 24).setDepth(-21);

    this.add
      .image(790, 385, FISH_TANK_BACKGROUND_TEXTURE)
      .setDisplaySize(TANK.right - TANK.left, TANK.bottom - TANK.top)
      .setDepth(-20);

    this.add.graphics().lineStyle(3, ink).strokeRoundedRect(340, 120, 900, 530, 18);
    this.instructions = this.add
      .text(167, 596, 'Drag an animal into the tank to start a quiz.', {
        ...typeface,
        fontSize: '22px',
        align: 'center',
        wordWrap: { width: 286 },
      })
      .setOrigin(0.5);
    colorPanel(this, 167, 665, 294, 54, 0xa3eadc, 20);

    this.progressText = this.add
      .text(167, 665, '', {
        ...typeface,
        fontSize: '22px',
      })
      .setOrigin(0.5);
    this.selectedNameText = this.add
      .text(790, 688, 'Tap a swimming animal to hear its name.', {
        ...typeface,
        fontSize: '20px',
      })
      .setOrigin(0.5);
    SEA_ANIMALS.forEach((animal, index) => {
      const x = index % 2 === 0 ? 90 : 245;
      const y = 181 + Math.floor(index / 2) * 150;
      const tints = [0xffda85, 0xb8d9ff, 0xffbabe, 0xa3eadc, 0xc5edb0, 0xdfcdff];
      colorPanel(this, x, y + 10, 136, 130, tints[index]!, 20);
      this.add
        .graphics()
        .fillStyle(0xffffff)
        .fillRoundedRect(x - 66, y + 35, 132, 38, { tl: 0, tr: 0, bl: 17, br: 17 })
        .lineStyle(3, ink)
        .lineBetween(x - 67, y + 35, x + 67, y + 35);

      const display = this.createAnimal(animal.id, x, y).setDepth(10);
      const label = this.add
        .text(x, y + 54, animal.name, {
          ...typeface,
          fontSize: '16px',
          align: 'center',
          wordWrap: { width: 127 },
        })
        .setOrigin(0.5);
      const cleanupDrag = enableDragPlacement(this, display, {
        onSelect: () => display.setDepth(20),
        onDrop: (dropX, dropY) => this.dropAnimal(animal.id, dropX, dropY),
      });
      this.animals.push({
        id: animal.id,
        display,
        startX: x,
        startY: y,
        velocityX: 34 + index * 4,
        velocityY: index % 2 === 0 ? 12 : -10,
        released: false,
        cleanupDrag,
        cleanupTap: undefined,
        label,
      });
    });
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      for (const animal of this.animals) {
        animal.cleanupDrag();
        animal.cleanupTap?.();
      }
      stopSpeaking();
    });
    this.refreshProgress();
  }

  update(_time: number, delta: number): void {
    if (this.ui.update()) return;
    this.updateSwimming(Math.min(delta, 40));
  }

  private dropAnimal(id: SeaAnimalId, x: number, y: number): void {
    const animal = this.animals.find((item) => item.id === id);
    if (!animal || animal.released || this.pending) return;
    if (x < TANK.left || x > TANK.right || y < TANK.top || y > TANK.bottom) {
      animal.display.setPosition(animal.startX, animal.startY).setDepth(10);
      return;
    }
    animal.display.setPosition(
      Phaser.Math.Clamp(x, TANK.left + 70, TANK.right - 70),
      Phaser.Math.Clamp(y, TANK.top + 60, TANK.bottom - 80),
    );
    this.openQuestion(animal);
  }

  private openQuestion(animal: SwimmingAnimal): void {
    this.pending = animal;
    const data = SEA_ANIMALS.find(({ id }) => id === animal.id)!;
    this.ui.showDialog(
      data.question,
      data.choices.map((label, index) => ({ label, run: () => this.chooseAnswer(index) })),
      { name: data.name, cancel: () => this.cancelQuestion() },
    );
  }
  private chooseAnswer(choiceIndex: number): void {
    if (!this.pending) return;
    const result = answerFishQuestion(this.state, this.pending.id, choiceIndex);
    if (!result.correct) {
      this.ui.feedback('Good try! Choose another answer.');
      return;
    }
    this.state = result.state;
    const released = this.pending;
    released.released = true;
    released.cleanupDrag();
    released.display.setDepth(5);
    this.startTankAnimation(released);
    this.enableAnimalTap(released);
    this.pending = undefined;
    this.ui.closeDialog();
    playPlacementTone(preferences.current.muted);
    this.refreshProgress();
    if (this.state.complete) this.completeGame();
  }

  private cancelQuestion(): void {
    if (!this.pending) return;
    this.pending.display.setPosition(this.pending.startX, this.pending.startY).setDepth(10);
    this.pending = undefined;
    this.ui.closeDialog();
  }

  private updateSwimming(delta: number): void {
    const motionScale = preferences.current.reducedMotion ? 0.25 : 1;
    for (const animal of this.animals) {
      if (!animal.released) continue;
      animal.display.x += (animal.velocityX * delta * motionScale) / 1000;
      animal.display.y += (animal.velocityY * delta * motionScale) / 1000;
      const sprite = animal.display.getAt(0);
      const horizontalPadding =
        sprite instanceof Phaser.GameObjects.Sprite ? sprite.displayWidth / 2 + 10 : 65;
      const verticalPadding =
        sprite instanceof Phaser.GameObjects.Sprite ? sprite.displayHeight / 2 + 10 : 55;
      if (
        animal.display.x < TANK.left + horizontalPadding ||
        animal.display.x > TANK.right - horizontalPadding
      ) {
        animal.velocityX *= -1;
        animal.display.setScale(Math.sign(animal.velocityX), 1);
      }
      if (
        animal.display.y < TANK.top + verticalPadding ||
        animal.display.y > TANK.bottom - Math.max(85, verticalPadding)
      )
        animal.velocityY *= -1;
    }
  }

  private refreshProgress(): void {
    if (this.state.complete) this.instructions.setText('All six animals are swimming!');
    this.progressText.setText(`In the tank: ${this.state.released.length} of 6`);
  }

  private watchFullTank(): void {
    if (this.pending) this.cancelQuestion();
    this.ui.closeDialog();
    SEA_ANIMALS.forEach((data, index) => {
      const animal = this.animals.find(({ id }) => id === data.id);
      if (!animal || animal.released) return;
      animal.released = true;
      animal.cleanupDrag();
      animal.display
        .setPosition(470 + (index % 3) * 280, 230 + Math.floor(index / 3) * 230)
        .setDepth(5);
      this.startTankAnimation(animal);
      this.enableAnimalTap(animal);
      this.state = answerFishQuestion(this.state, data.id, data.correctChoice).state;
    });
    this.refreshProgress();
    this.selectedNameText.setText('Tap a swimming animal');
  }

  private enableAnimalTap(animal: SwimmingAnimal): void {
    animal.cleanupTap?.();
    animal.cleanupTap = enableTapSelection(this, animal.display, () => {
      const data = SEA_ANIMALS.find(({ id }) => id === animal.id);
      if (!data) return;
      for (const item of this.animals) item.label.setColor('#193550').setScale(1);
      animal.label.setColor('#a43d62');
      this.selectedNameText.setText(`This is the ${data.name}`);
      speak(data.name, preferences.current.muted);
    });
  }
  private completeGame(): void {
    this.ui.complete('Your fish tank is full of ocean friends!');
  }

  private createAnimal(id: SeaAnimalId, x: number, y: number): Phaser.GameObjects.Container {
    const sprite = this.add.sprite(0, -9, OCEAN_ANIMALS_TEXTURE, id);
    const scale = Math.min(116 / sprite.width, 80 / sprite.height);
    sprite.setScale(scale);
    return this.add.container(x, y, [sprite]).setSize(140, 108);
  }

  private registerAnimalFrames(): void {
    const texture = this.textures.get(OCEAN_ANIMALS_TEXTURE);
    for (const [id, frame] of Object.entries(OCEAN_ANIMAL_FRAMES)) {
      if (!texture.has(id)) texture.add(id, 0, frame.x, frame.y, frame.width, frame.height);
    }
  }

  private registerAnimalAnimations(): void {
    for (const [id, definition] of Object.entries(ANIMAL_ANIMATIONS)) {
      const texture = this.textures.get(definition.texture);
      const frames: Phaser.Types.Animations.AnimationFrame[] = [];
      for (let index = 0; index < SWIM_FRAME_COUNT; index += 1) {
        const frameName = `swim-${index}`;
        if (!texture.has(frameName))
          texture.add(
            frameName,
            0,
            index * SWIM_FRAME_WIDTH,
            definition.cropY,
            SWIM_FRAME_WIDTH,
            definition.cropHeight,
          );
        frames.push({ key: definition.texture, frame: frameName });
      }
      const animationKey = `${id}-swim`;
      if (!this.anims.exists(animationKey))
        this.anims.create({
          key: animationKey,
          frames,
          frameRate: definition.frameRate,
          repeat: -1,
          yoyo: true,
        });
    }
  }

  private startTankAnimation(animal: SwimmingAnimal): void {
    const { startX: x, startY: y } = animal;
    this.add
      .graphics()
      .fillStyle(0xffffff)
      .fillCircle(x, y - 9, 29)
      .lineStyle(3, ink)
      .strokeCircle(x, y - 9, 29)
      .lineStyle(7, ink)
      .beginPath()
      .moveTo(x - 14, y - 10)
      .lineTo(x - 4, y)
      .lineTo(x + 15, y - 20)
      .strokePath();
    const sprite = animal.display.getAt(0);
    if (!(sprite instanceof Phaser.GameObjects.Sprite)) return;
    sprite.y = 0;
    if (preferences.current.reducedMotion) return;
    const definition = ANIMAL_ANIMATIONS[animal.id];
    const scale =
      Math.min(122 / SWIM_FRAME_WIDTH, 92 / definition.cropHeight) * definition.sizeMultiplier;
    sprite.setScale(scale).play(`${animal.id}-swim`);
    animal.display.setPosition(
      Phaser.Math.Clamp(
        animal.display.x,
        TANK.left + sprite.displayWidth / 2 + 10,
        TANK.right - sprite.displayWidth / 2 - 10,
      ),
      Phaser.Math.Clamp(
        animal.display.y,
        TANK.top + sprite.displayHeight / 2 + 10,
        TANK.bottom - Math.max(85, sprite.displayHeight / 2 + 10),
      ),
    );
  }
}
