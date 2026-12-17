import { pageCounter } from '../../ui/PageCounter';
import Phaser from 'phaser';
import { LetterSpeech } from '../../accessibility/LetterSpeech';
import { goToScene } from '../../core/SceneTransitions';
import { actions, preferences } from '../../core/services';
import { TraceAdapter } from '../../input/TraceAdapter';
import { ActionMenu } from '../../ui/ActionMenu';
import { LETTERS, type Letter } from './letters';
import {
  pickerLayout,
  nextLetterIndex,
  pointAt,
  startTrace,
  strokeLength,
  tracePoint,
  type TraceState,
} from './rules';
import './style.css';

const button = (action: string, text: string, extra = ''): string =>
  `<button type="button" data-action="${action}" ${extra}>${text}</button>`;
const exampleFor = (letter: Letter) =>
  letter.letter === 'X'
    ? `Like the x in ${letter.example}`
    : `${letter.letter} as in ${letter.example}`;
const pencil =
  '<svg viewBox="0 0 48 48" aria-hidden="true"><path d="M10 31 31 10l9 9-21 21-12 3Z" fill="#f2bd68" stroke="currentColor" stroke-width="2.5"/><path d="m10 31 9 9m8-26 9 9M7 43l4-10 6 6Z" fill="#fffaf0" stroke="currentColor" stroke-width="2.5"/></svg>';

export class AlphabetTracingScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private adapter!: TraceAdapter;
  private speech!: LetterSpeech;
  private index: number | undefined;
  private trace: TraceState = startTrace();
  private leaving = false;
  private completed = new Set<number>();
  private page = 0;
  private resize!: ResizeObserver;
  private speechCheck = 0;

  constructor() {
    super('AlphabetTracing');
  }

  create(): void {
    this.index = undefined;
    this.trace = startTrace();
    this.completed = new Set();
    this.leaving = false;
    this.menu = new ActionMenu(actions, 'alphabet-tracing', 'Alphabet Trail');
    this.adapter = new TraceAdapter(this.menu.root, actions);
    this.speech = new LetterSpeech(() => preferences.current.muted);
    this.page = 0;
    this.resize = new ResizeObserver(() => this.layoutPicker());
    this.render();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.resize.disconnect();
      this.adapter.destroy();
      this.speech.destroy();
      this.menu.destroy();
    });
  }

  update(time: number): void {
    if (this.leaving) return;
    if (time > this.speechCheck) {
      this.refreshSound();
      this.speechCheck = time + 1000;
    }
    if (actions.wasPressed('cancel')) {
      if (this.index === undefined) this.leave();
      else this.showLetters();
      return;
    }
    const activation = this.menu.readActivation();
    if (activation) this.activate(activation, time);
    let input;
    while ((input = actions.consumeTrace())) {
      if (this.index === undefined || this.trace.complete) continue;
      const letter = LETTERS[this.index]!;
      const before = this.trace;
      this.trace = tracePoint(letter, before, input, input.phase);
      if (this.trace.complete) {
        this.completed.add(this.index);
        this.speech.name(letter.name);
        this.paintTrace();
        this.menu.root
          .querySelector<HTMLButtonElement>('[data-action="next"]')
          ?.focus({ preventScroll: true });
        break;
      }
      if (this.trace.stroke !== before.stroke || !this.trace.drawing) this.speech.stopSound();
      else if (this.trace.distance > before.distance) this.speech.sound(letter.sound, time);
      this.paintTrace();
    }
  }

  private activate(id: string, time: number): void {
    if (id === 'previous-page' || id === 'next-page') {
      this.page = 1 - this.page;
      this.layoutPicker(true);
      return;
    }
    if (id === 'library') return this.leave();
    if (id === 'letters') return this.showLetters();
    if (id === 'mute') {
      preferences.toggleMute();
      this.refreshSound();
      if (!preferences.current.muted && this.index !== undefined)
        this.speech.name(LETTERS[this.index]!.name);
      return;
    }
    if (id === 'hear' && this.index !== undefined) {
      this.speech.name(LETTERS[this.index]!.name);
      return;
    }
    if (id === 'sound' && this.index !== undefined) {
      this.speech.sound(LETTERS[this.index]!.sound, time);
      return;
    }
    let selected: number | undefined;
    if (id.startsWith('letter:')) selected = Number(id.slice(7));
    if (id === 'next' && this.index !== undefined && this.trace.complete)
      selected = nextLetterIndex(this.index);
    if (id === 'retry' && this.index !== undefined) selected = this.index;
    if (selected !== undefined && Number.isInteger(selected) && LETTERS[selected]) {
      this.index = selected;
      this.trace = startTrace();
      this.adapter.reset();
      this.speech.name(LETTERS[selected]!.name);
      this.render();
      this.menu.root
        .querySelector<SVGSVGElement>('[data-trace-surface]')
        ?.focus({ preventScroll: true });
    }
  }

  private layoutPicker(turningPage = false): void {
    const picker = this.menu.root.querySelector<HTMLElement>('.at-picker');
    if (!picker) return;
    const { columns, paged } = pickerLayout(picker.clientWidth, picker.clientHeight);
    const focused = document.activeElement;
    const tiles = [...picker.querySelectorAll<HTMLButtonElement>('.at-letter')];
    const index = tiles.findIndex((tile) => tile === focused);
    if (!turningPage && index >= 0) this.page = Math.floor(index / 13);
    picker.style.setProperty('--columns', String(columns));
    tiles.forEach((tile, i) => {
      tile.hidden = paged && Math.floor(i / 13) !== this.page;
    });
    const footer = picker.querySelector('footer')!;
    footer.hidden = !paged;
    if (paged) footer.querySelector('[data-count]')!.innerHTML = pageCounter(this.page, 2);
    this.menu.refreshButtons();
    if (!paged && footer.contains(focused)) tiles[this.page * 13]?.focus({ preventScroll: true });
  }

  private render(): void {
    this.resize.disconnect();
    const letter = this.index === undefined ? undefined : LETTERS[this.index];
    this.menu.setContent(`
      <header class="at-header">
      ${letter ? `${button('letters', '‹ Letters')}<h1>Trace ${letter.letter}</h1>${pageCounter(this.index!, LETTERS.length, 'letters')}<span data-stroke-label></span>` : `<h1>${pencil} Alphabet Trail</h1>`}
      <nav aria-label="Game options">${button('mute', '', 'aria-pressed="false"')}${button('library', 'All games ↗')}</nav></header>
      ${
        letter
          ? `
        <main class="at-workspace">
          <aside class="at-instructions">
          <div class="at-prompt"><h2 data-title>${exampleFor(letter)}</h2><p data-feedback role="status"></p><small data-audio-note></small></div>
          <div class="at-listen">${button('hear', 'Letter name')}${button('sound', `Letter sound “${letter.sound}”`)}</div>
          ${button('next', `Next letter · ${LETTERS[nextLetterIndex(this.index!)]!.letter} →`, 'hidden class="at-primary"')}
          ${button('retry', '↻ Start again')}</aside>
          <section class="at-paper" aria-label="Letter tracing practice">
          <svg data-trace-surface viewBox="0 0 400 400" tabindex="0" role="img" aria-label="Trace uppercase ${letter.letter}. Follow the numbered dot and arrow. Resuming at the dot keeps your progress.">
            <defs><marker id="at-arrow" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse"><path d="M 1 1 L 8 5 L 1 9" fill="none" stroke="#24564a" stroke-width="2" stroke-linejoin="round"/></marker></defs>
            <g class="at-writing-lines" aria-hidden="true"><path d="M30 75H370M30 325H370"/><path d="M30 200H370" stroke-dasharray="5 7"/></g>
            <g fill="none" stroke-linecap="round" stroke-linejoin="round">${letter.strokes
              .map((points) => {
                const path = points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' ');
                return `<path d="${path}" stroke="#b3beb2" stroke-width="48"/><path d="${path}" stroke="#fffdf5" stroke-width="43"/>`;
              })
              .join('')}
            ${letter.strokes.map((points, i) => `<path data-ink="${i}" d="${points.map((p, j) => `${j ? 'L' : 'M'}${p.x},${p.y}`).join(' ')}" stroke="#75b8a0" stroke-width="43"/>`).join('')}
            <path data-guide stroke="#708b73" stroke-width="2" stroke-dasharray="3 7"/>
            <path data-direction stroke="#24564a" stroke-width="3" marker-end="url(#at-arrow)"/>
            </g><g data-start aria-hidden="true"><circle r="17" fill="#24564a" stroke="#fffdf5" stroke-width="3"/><text text-anchor="middle" y="6" fill="white" font-size="17" font-weight="bold" data-start-number></text></g>
          </svg>
</section>
        </main>`
          : `<main class="at-picker" aria-label="Choose a letter">
        <div class="at-letter-grid">${LETTERS.map((entry, i) => button(`letter:${i}`, `${entry.letter}${this.completed.has(i) ? '<small aria-hidden="true">✓</small>' : ''}`, `class="at-letter at-color-${i % 4}" aria-label="Trace ${entry.letter}${this.completed.has(i) ? ', practiced' : ''}"`)).join('')}</div>
        <footer hidden>${button('previous-page', '‹ Back', 'aria-label="Previous page"')}<div data-count></div>${button('next-page', 'Next ›', 'aria-label="Next page"')}</footer></main>`
      }`);
    this.refreshSound();
    const picker = this.menu.root.querySelector<HTMLElement>('.at-picker');
    if (picker) {
      this.layoutPicker();
      this.resize.observe(picker);
    } else this.paintTrace();
  }

  private paintTrace(): void {
    if (this.index === undefined) return;
    const letter = LETTERS[this.index]!;
    const complete = this.trace.complete;
    letter.strokes.forEach((points, i) => {
      const length = strokeLength(points);
      const ink = this.menu.root.querySelector<SVGPathElement>(`[data-ink="${i}"]`)!;
      const filled =
        i < this.trace.stroke ? length : i === this.trace.stroke ? this.trace.distance : 0;
      ink.setAttribute('stroke-dasharray', `${filled} ${length + 1}`);
      ink.style.visibility = filled ? 'visible' : 'hidden';
    });
    for (const selector of ['[data-start]', '[data-guide]', '[data-direction]'])
      this.menu.root.querySelector(selector)?.toggleAttribute('hidden', complete);
    if (!complete) {
      const points = letter.strokes[this.trace.stroke]!;
      const current = pointAt(points, this.trace.distance);
      const ahead = pointAt(points, this.trace.distance + 43);
      this.menu.root
        .querySelector('[data-start]')
        ?.setAttribute('transform', `translate(${current.x} ${current.y})`);
      this.setText('[data-start-number]', String(this.trace.stroke + 1));
      this.menu.root
        .querySelector('[data-guide]')
        ?.setAttribute('d', points.map((p, i) => `${i ? 'L' : 'M'}${p.x},${p.y}`).join(' '));
      this.menu.root
        .querySelector('[data-direction]')
        ?.setAttribute('d', `M${current.x},${current.y} L${ahead.x},${ahead.y}`);
    }
    this.setText(
      '[data-stroke-label]',
      complete ? 'Complete ✓' : `Stroke ${this.trace.stroke + 1} of ${letter.strokes.length}`,
    );
    if (complete) {
      this.setText('[data-title]', `✓ You traced ${letter.letter}!`);
      this.setText('[data-feedback]', exampleFor(letter));
      this.setText('[data-action="retry"]', `Trace ${letter.letter} again`);
      this.menu.root.querySelector('.at-listen')!.setAttribute('hidden', '');
      this.menu.root.querySelector('[data-action="next"]')!.removeAttribute('hidden');
      this.menu.root.querySelector('[data-audio-note]')!.setAttribute('hidden', '');
      this.menu.refreshButtons();
    } else
      this.setText(
        '[data-feedback]',
        this.trace.drawing
          ? 'Follow the arrow.'
          : this.trace.distance
            ? 'Continue from the dot.'
            : `Start at dot ${this.trace.stroke + 1}. Follow the arrow.`,
      );
  }

  private refreshSound(): void {
    this.setText(
      '[data-action="mute"]',
      preferences.current.muted ? '◖× Sound off' : '◖)) Sound on',
    );
    this.menu.root
      .querySelector('[data-action="mute"]')
      ?.setAttribute('aria-pressed', String(preferences.current.muted));
    this.setText(
      '[data-audio-note]',
      this.speech.available ? '' : 'Enable an English voice for speech.',
    );
  }

  private setText(selector: string, text: string): void {
    const element = this.menu.root.querySelector(selector);
    if (element && element.textContent !== text) element.textContent = text;
  }

  private showLetters(): void {
    const previous = this.index;
    if (previous !== undefined) this.page = Math.floor(previous / 13);
    this.adapter.reset();
    this.speech.stop();
    this.index = undefined;
    this.render();
    if (previous !== undefined)
      this.menu.root
        .querySelector<HTMLButtonElement>(`[data-action="letter:${previous}"]`)
        ?.focus({ preventScroll: true });
  }

  private leave(): void {
    this.leaving = true;
    this.adapter.reset();
    this.speech.stop();
    goToScene(this, 'GameHub');
  }
}
