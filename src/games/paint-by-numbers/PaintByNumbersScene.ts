import Phaser from 'phaser';
import { playPlacementTone } from '../../accessibility/FeedbackTone';
import { goToScene } from '../../core/SceneTransitions';
import { actions, preferences } from '../../core/services';
import { PaintAdapter } from '../../input/PaintAdapter';
import { ActionMenu } from '../../ui/ActionMenu';
import {
  CATEGORIES,
  COLORS,
  PICTURES,
  picturePage,
  thumbnail,
  type CategoryId,
  type Picture,
} from './art';
import { PaintSurface } from './PaintSurface';
import { DEFAULT_BRUSH_RADIUS } from './rules';
import './style.css';

const button = (action: string, label: string, extra = ''): string =>
  `<button type="button" data-action="${action}" ${extra}>${label}</button>`;

export class PaintByNumbersScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private resize!: ResizeObserver;
  private adapter: PaintAdapter | undefined;
  private surface: PaintSurface | undefined;
  private canvas: HTMLCanvasElement | undefined;
  private current: Picture | undefined;
  private category: CategoryId | undefined;
  private screen: 'categories' | 'pictures' | 'painting' = 'categories';
  private page = 0;
  private selected = 1;
  private leaving = false;
  private resetPending = false;

  constructor() {
    super('PaintByNumbers');
  }

  create(): void {
    this.category = undefined;
    this.current = undefined;
    this.surface = undefined;
    this.canvas = undefined;
    this.leaving = false;
    this.resetPending = false;
    this.menu = new ActionMenu(actions, 'paint-game', 'Paint by Numbers');
    this.resize = new ResizeObserver(() => this.surface?.draw());
    this.showCategories();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.resize.disconnect();
      this.adapter?.destroy();
      this.adapter = undefined;
      this.surface = undefined;
      this.canvas = undefined;
      this.current = undefined;
      this.menu.destroy();
    });
  }

  update(): void {
    if (this.leaving) return;
    if (actions.wasPressed('cancel')) {
      this.back();
      return;
    }
    // Finish queued strokes with the color active when the stroke was made.
    const segments = actions.consumePaint();
    if (this.screen === 'painting' && this.surface && segments.length) {
      let completed = false;
      for (const segment of segments)
        if (this.surface.stroke(segment, this.selected, DEFAULT_BRUSH_RADIUS).length)
          completed = true;
      this.surface.draw();
      if (completed) {
        playPlacementTone(preferences.current.muted);
        this.refreshProgress();
      }
    }
    const activation = this.menu.readActivation();
    if (activation) this.activate(activation);
  }

  private header(title: string, back: string): string {
    const painting = this.screen === 'painting';
    return `<header class="paint-header">
    ${button('back', '‹ ' + back)}
    <div class="paint-title"><h1>${title}</h1>${painting ? '<p id="paint-instruction">Pick a number, then color its matching spaces.</p>' : ''}</div>
    ${painting ? '<div class="paint-progress" role="status"><strong data-color-status></strong><span data-progress-count></span></div>' + button('reset', 'Start over') : ''}
    ${button('mute', preferences.current.muted ? 'Sound off' : 'Sound on', `aria-pressed="${preferences.current.muted}"`)}
    </header>`;
  }

  private showCategories(): void {
    this.screen = 'categories';
    this.menu.setContent(
      `${this.header('Paint by Numbers', 'Games')}<main class="paint-category-grid" aria-label="Choose a collection">${CATEGORIES.map(
        (category) => {
          const pictures = PICTURES.filter((p) => p.category === category.id);
          const cover =
            pictures.find((p) =>
              ['saturn', 'school-bus', 'butterfly', 'breakfast'].includes(p.id),
            ) ?? pictures[0]!;
          return button(
            `category:${category.id}`,
            `<div class="paint-cover">${thumbnail(cover)}</div><h2>${category.title}</h2><span>${pictures.length} pictures</span>`,
            `class="paint-card" style="--card-color:${category.color}"`,
          );
        },
      ).join('')}</main>`,
    );
    if (this.category) this.focusAction('category:' + this.category);
  }

  private focusAction(action: string): void {
    this.menu.root
      .querySelector<HTMLButtonElement>(`[data-action="${action}"]`)
      ?.focus({ preventScroll: true });
  }

  private showPictures(category: CategoryId, turn = 0): void {
    this.resize.disconnect();
    this.adapter?.destroy();
    this.adapter = undefined;
    const returning = this.screen === 'painting';
    this.screen = 'pictures';
    if (this.category !== category) this.page = 0;
    this.category = category;
    const collection = CATEGORIES.find((c) => c.id === category)!;
    const { index, count, items } = picturePage(category, this.page + turn);
    this.page = index;
    const paged = count > 1;
    this.menu.setContent(
      `${this.header(collection.title, 'Collections')}<main class="paint-gallery ${paged ? 'paint-paged' : ''}" aria-label="Choose a picture">
      ${paged ? button('prev-page', '‹', 'aria-label="Previous page"') : ''}
      <div class="paint-picture-grid">${items
        .map((p) =>
          button(
            `picture:${p.id}`,
            `<div class="paint-cover">${thumbnail(p)}</div><h2>${p.title}</h2>${this.current?.id === p.id ? '<span>Continue coloring</span>' : ''}`,
            `class="paint-card" style="--card-color:${collection.color}"`,
          ),
        )
        .join('')}</div>
      ${paged ? button('next-page', '›', 'aria-label="Next page"') + `<strong role="status">Page ${index + 1} / ${count}</strong>` : ''}
      </main>`,
    );
    if (turn) this.focusAction(turn > 0 ? 'next-page' : 'prev-page');
    else if (returning && this.current) this.focusAction('picture:' + this.current.id);
  }

  private showPainting(picture: Picture, restart = false): void {
    this.resize.disconnect();
    this.adapter?.destroy();
    this.screen = 'painting';

    this.resetPending = false;
    const reuse = !restart && this.current?.id === picture.id && this.canvas && this.surface;
    this.current = picture;
    this.category = picture.category;
    const colors = [...new Set(picture.regions.map((r) => r.color))].sort((a, b) => a - b);
    if (!reuse || !colors.includes(this.selected)) this.selected = colors[0]!;
    this.menu.setContent(`${this.header(picture.title, 'Pictures')}
      <div class="paint-workspace"><section class="paint-paper" aria-label="Numbered coloring picture"><div class="paint-art" style="--paint-art-aspect:${picture.width} / ${picture.height}"><canvas width="${picture.width}" height="${picture.height}" role="img" aria-label="${picture.title}. White sections with numbers. Drag a matching color inside each section." aria-describedby="paint-instruction"></canvas><svg viewBox="${picture.origin?.x ?? 0} ${picture.origin?.y ?? 0} ${picture.width} ${picture.height}" class="paint-details" aria-hidden="true"><g stroke="#344757" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" fill="#344757" font-family="Arial" font-size="22" text-anchor="middle">${picture.details.join('')}</g></svg></div></section>
      <aside class="paint-palette" aria-label="Numbered color palette"><div class="paint-swatches">${colors
        .map((number) => {
          const color = COLORS[number - 1]!;
          return button(
            `color:${number}`,
            `<span class="paint-color-chip" style="background:${color.hex}"><b>${number}</b></span><span class="paint-color-check" aria-hidden="true"></span>`,
            `class="paint-swatch" aria-label="Color ${number}, ${color.name}" aria-pressed="${this.selected === number}"`,
          );
        })
        .join('')}</div></aside></div>
      <div class="paint-dialog paint-celebration" hidden role="dialog" aria-modal="true" aria-labelledby="paint-done"><div><h2 id="paint-done">Look what you made!</h2><p>Every number has found its color.</p>${button('back', 'Choose another picture')}</div></div>
<div class="paint-dialog paint-reset" hidden role="dialog" aria-modal="true" aria-labelledby="paint-reset-title"><div><h2 id="paint-reset-title">Start this picture again?</h2><p>This will clear the colors on this picture.</p>${button('keep', 'Keep coloring')}${button('clear', 'Clear picture')}</div></div>`);
    const placeholder = this.menu.root.querySelector<HTMLCanvasElement>('canvas')!;
    if (reuse) placeholder.replaceWith(this.canvas!);
    else {
      this.canvas = placeholder;
      this.surface = new PaintSurface(placeholder, picture);
    }
    this.adapter = new PaintAdapter(this.canvas!, actions);
    this.resize.observe(this.canvas!);
    this.refreshProgress();
  }

  private refreshProgress(): void {
    const painting = this.surface!.painting;
    const count = this.menu.root.querySelector('[data-progress-count]');
    if (count)
      count.textContent = `${painting.complete.size} / ${painting.visibleRegions.length} sections`;
    const allDone = painting.progress === 1;
    for (const color of COLORS.keys()) {
      const number = color + 1;
      const swatch = this.menu.root.querySelector(`[data-action="color:${number}"]`);
      const ids = painting.visibleRegions.filter((id) => painting.colors[id] === number);
      const done = ids.length > 0 && ids.every((id) => painting.complete.has(id));
      swatch?.setAttribute('aria-pressed', String(this.selected === number));
      swatch?.classList.toggle('is-finished', done);
      const check = swatch?.querySelector('.paint-color-check');
      if (check) check.textContent = done ? '✓' : '';
      if (swatch)
        swatch.setAttribute(
          'aria-label',
          `Color ${number}, ${COLORS[color]!.name}${done ? ', all sections complete' : ''}`,
        );
    }
    const status = this.menu.root.querySelector('[data-color-status]');
    if (status) status.textContent = `Number ${this.selected} · ${COLORS[this.selected - 1]!.name}`;
    if (allDone) this.setDialog('celebration', true);
    else this.menu.refreshButtons();
  }

  private activate(id: string): void {
    if (this.resetPending && !['keep', 'clear'].includes(id)) return;
    if (id === 'back') this.back();
    else if (id === 'mute') {
      preferences.toggleMute();
      const control = this.menu.root.querySelector('[data-action="mute"]');
      if (control) {
        control.textContent = preferences.current.muted ? 'Sound off' : 'Sound on';
        control.setAttribute('aria-pressed', String(preferences.current.muted));
      }
    } else if (id.startsWith('category:')) this.showPictures(id.slice(9) as CategoryId);
    else if ((id === 'next-page' || id === 'prev-page') && this.category)
      this.showPictures(this.category, id === 'next-page' ? 1 : -1);
    else if (id.startsWith('picture:')) {
      const p = PICTURES.find((p) => p.id === id.slice(8));
      if (p) this.showPainting(p);
    } else if (id.startsWith('color:')) {
      this.selected = Number(id.slice(6));
      this.refreshProgress();
    } else if (id === 'reset') this.setDialog('reset', true);
    else if (id === 'keep') this.setDialog('reset', false);
    else if (id === 'clear' && this.current) this.showPainting(this.current, true);
  }

  private setDialog(name: 'reset' | 'celebration', open: boolean): void {
    this.resetPending = open && name === 'reset';
    actions.clearPaint();
    const dialog = this.menu.root.querySelector<HTMLElement>('.paint-' + name)!;
    dialog.toggleAttribute('hidden', !open);
    for (const selector of ['.paint-header', '.paint-workspace']) {
      const element = this.menu.root.querySelector<HTMLElement>(selector);
      if (element) {
        element.inert = open;
        for (const control of element.querySelectorAll('button')) control.disabled = open;
      }
    }
    if (open) {
      this.adapter?.destroy();
      this.adapter = undefined;
    } else if (this.canvas) this.adapter = new PaintAdapter(this.canvas, actions);
    this.menu.refreshButtons();
    if (open) dialog.querySelector('button')?.focus();
    else this.focusAction('reset');
  }

  private back(): void {
    if (this.resetPending) {
      this.setDialog('reset', false);
      return;
    }
    if (this.screen === 'painting' && this.category) this.showPictures(this.category);
    else if (this.screen === 'pictures') this.showCategories();
    else {
      this.leaving = true;
      this.adapter?.destroy();
      goToScene(this, 'GameHub');
    }
  }
}
