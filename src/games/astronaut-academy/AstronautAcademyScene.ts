import Phaser from 'phaser';
import { speak, stopSpeaking } from '../../accessibility/Speech';
import { playPlacementTone } from '../../accessibility/FeedbackTone';
import { actions, preferences } from '../../core/services';
import { goToScene } from '../../core/SceneTransitions';
import { ActionMenu } from '../../ui/ActionMenu';
import { icon, stageArt } from './art';
import {
  advanceTraining,
  chooseAnswer,
  completedTasks,
  createTraining,
  currentTask,
  STATIONS,
  TOTAL_TASKS,
  type TrainingState,
} from './rules';
import { spaceHeader, syncSpaceHeader } from '../../ui/SpaceHeader';
import './style.css';

const button = (action: string, label: string, className = ''): string =>
  `<button type="button" data-action="${action}" class="${className}">${label}</button>`;

export class AstronautAcademyScene extends Phaser.Scene {
  private menu!: ActionMenu;
  private training: TrainingState = createTraining();
  private started = false;
  private leaving = false;

  constructor() {
    super('AstronautAcademy');
  }

  create(): void {
    this.training = createTraining();
    this.started = false;
    this.leaving = false;
    this.menu = new ActionMenu(actions, 'space-lab astronaut-academy', 'Astronaut Academy');
    this.render();
    window.addEventListener('preferenceschange', this.syncPreferences);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      window.removeEventListener('preferenceschange', this.syncPreferences);
      this.menu.destroy();
      stopSpeaking();
    });
  }

  update(): void {
    if (this.leaving || document.hidden) return;
    const activation = this.menu.readActivation();
    if (activation) this.activate(activation);
    if (actions.wasPressed('cancel')) this.leave();
  }

  private activate(id: string): void {
    if (id === 'library') return this.leave();
    if (id === 'info') {
      const info = this.menu.root.querySelector<HTMLElement>('.academy-source')!;
      info.hidden = !info.hidden;
      this.menu.root.querySelector<HTMLElement>('.academy-welcome-skills')!.hidden = !info.hidden;
      const toggle = this.menu.root.querySelector<HTMLButtonElement>('[data-action="info"]')!;
      toggle.setAttribute('aria-expanded', String(!info.hidden));
      toggle.textContent = info.hidden ? 'Info' : 'Close';
      return;
    }
    if (id === 'mute') {
      preferences.toggleMute();
      return;
    }
    if (id === 'motion') {
      preferences.toggleReducedMotion();
      return;
    }
    if (id === 'read') {
      const task = currentTask(this.training);
      const text = !this.started
        ? 'Welcome to Astronaut Academy! Practice four astronaut skills. Tap Start training to begin.'
        : this.training.complete
          ? 'Training complete! You practiced being prepared, teamwork, caring for yourself, and science.'
          : task
            ? `${task.prompt} ${task.choices.map(({ label }) => label).join('. ')}. ${this.training.solved ? task.fact : ''}`
            : '';
      speak(text, preferences.current.muted);
      return;
    }
    if (id === 'start' || (id === 'replay' && this.training.complete)) {
      this.training = createTraining();
      this.started = true;
      this.render(true);
      return;
    }
    if (!this.started || this.training.complete) return;
    const task = currentTask(this.training)!;
    if (id === 'hint' && !this.training.solved) return this.feedback(task.hint);
    if (id === 'next' && this.training.solved) {
      this.training = advanceTraining(this.training);
      this.render(true);
      if (this.training.complete)
        speak('Training complete! Well done, space explorer.', preferences.current.muted);
      return;
    }
    if (!id.startsWith('choose:') || this.training.solved) return;
    const selected = id.slice(7);
    if (!task.choices.some(({ id: choiceId }) => choiceId === selected)) return;
    const next = chooseAnswer(this.training, selected);
    if (!next.solved) return this.feedback(`Keep exploring! ${task.hint}`);
    this.training = next;
    this.render();
    this.menu.root
      .querySelector<HTMLButtonElement>('[data-action="next"]')
      ?.focus({ preventScroll: true });
    playPlacementTone(preferences.current.muted);
    speak(`You found it! ${task.fact}`, preferences.current.muted);
  }

  private feedback(text: string): void {
    const element = this.menu.root.querySelector('[data-feedback]');
    if (element) element.textContent = text;
    speak(text, preferences.current.muted);
  }

  private render(focusHeading = false): void {
    if (focusHeading) stopSpeaking();
    const station = STATIONS[this.training.station]!;
    const done = this.training.complete;
    const active = this.started && !done;
    const extra = !this.started
      ? button('info', 'Info')
      : active
        ? button('read', 'Read to me')
        : '';
    this.menu.setContent(`
      ${spaceHeader('Astronaut Academy', extra)}
      <main class="academy-workspace ${active ? 'academy-training' : ''}">
        <div class="academy-illustration">
          ${stageArt(this.training.station, done)}
          ${
            active
              ? `<div class="academy-status">
            <strong>${station.title} · ${completedTasks(this.training)} / ${TOTAL_TASKS}</strong>
            <progress max="${TOTAL_TASKS}" value="${completedTasks(this.training)}" aria-label="Completed training activities"></progress>
          </div>`
              : ''
          }
        </div>
        <section class="academy-panel ${this.training.solved && !done ? 'solved' : ''}" aria-labelledby="academy-title">${this.panel()}</section>
      </main>`);
    const header = this.menu.root.querySelector('header')!;
    const games = header.querySelector('button[data-action="library"]')!;
    games.textContent = '‹ Games';
    header.prepend(games);
    this.syncPreferences();
    if (focusHeading)
      this.menu.root.querySelector<HTMLElement>('#academy-title')?.focus({ preventScroll: true });
  }

  private panel(): string {
    if (!this.started)
      return `<h2 id="academy-title">Ready to train like an astronaut?</h2>
        <div class="academy-welcome-skills">${STATIONS.map((station) => `<div>${icon(station.icon)}<span>${station.skill}</span></div>`).join('')}</div>
        <p class="academy-source" hidden>Learning inspired by NASA’s astronaut education resources.</p>
        <footer>${button('start', 'Start training →', 'academy-primary')}${button('read', 'Read to me')}</footer>`;
    if (this.training.complete)
      return `<div class="academy-certificate">
        <h2 id="academy-title" tabindex="-1">✦ Training complete!</h2>
        <strong>Astronaut Academy</strong>
        <ul>${STATIONS.map((station) => `<li>✓ ${station.skill}</li>`).join('')}</ul>
      </div>
      <footer>${button('replay', 'Train again', 'academy-primary')}${button('library', 'Choose another game')}</footer>`;
    const task = currentTask(this.training)!;
    const station = STATIONS[this.training.station]!;
    const solved = this.training.solved;
    const next =
      this.training.task < station.tasks.length - 1
        ? 'Next activity →'
        : this.training.station < STATIONS.length - 1
          ? 'Next station →'
          : 'Finish training ✦';
    return `<h2 id="academy-title" tabindex="-1">${task.prompt}</h2>
      <div class="academy-choices">${task.choices
        .map((item) => {
          const chosen = solved && item.id === task.answer;
          return `<button type="button" data-action="choose:${item.id}" ${solved ? 'disabled' : ''} class="${chosen ? 'chosen' : ''}">
          ${icon(item.icon)}<span>${chosen ? '✓ ' : ''}${item.label}</span></button>`;
        })
        .join('')}</div>
      <div class="academy-feedback" data-feedback role="status">${solved ? task.fact : 'Tap a picture to choose.'}</div>
      ${solved ? button('next', next, 'academy-primary') : button('hint', 'Give me a hint', 'academy-hint')}`;
  }

  private syncPreferences = (): void => {
    const { muted, reducedMotion } = preferences.current;
    this.menu.root.dataset.reducedMotion = String(reducedMotion);
    syncSpaceHeader(this.menu.root, preferences.current);
    const read = this.menu.root.querySelector<HTMLButtonElement>('[data-action="read"]');
    if (read) {
      read.disabled = muted;
      read.textContent = muted ? 'Sound off' : 'Read to me';
    }
    this.menu.refreshButtons();
    if (muted) stopSpeaking();
  };

  private leave(): void {
    if (this.leaving) return;
    this.leaving = true;
    stopSpeaking();
    this.menu.root.style.pointerEvents = 'none';
    goToScene(this, 'GameHub');
  }
}
