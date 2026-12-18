import { pageCounter } from '../../ui/PageCounter';
import Phaser from 'phaser';
import { speak, stopSpeaking } from '../../accessibility/Speech';
import { playPlacementTone } from '../../accessibility/FeedbackTone';
import { actions, preferences } from '../../core/services';
import { goToScene } from '../../core/SceneTransitions';
import { ActionMenu } from '../../ui/ActionMenu';
import { planetImage, stageArt } from './art';
import {
  createRocket,
  cyclePart,
  DESTINATIONS,
  getPart,
  getRocketStats,
  PART_SLOTS,
  planFlight,
  sampleFlight,
  type Destination,
  type FlightPhase,
  type FlightPlan,
  type RocketBuild,
} from './rules';
import { spaceHeader, syncSpaceHeader } from '../../ui/SpaceHeader';
import './style.css';

const pageSize = 6;
type WorkshopStep = 'build' | 'destination' | 'flight' | 'arrived';

const button = (id: string, label: string, className = '', ariaLabel = label): string =>
  `<button type="button" data-action="${id}" class="${className}" aria-label="${ariaLabel}">${label}</button>`;

const PHASE_TEXT: Record<FlightPhase, string> = {
  launch: 'Lifting off!',
  cruise: 'Cruising through space',
  approach: 'Slowing down for arrival',
  arrived: 'You made it!',
};

/** Scene lifecycle and shared actions drive responsive HTML/SVG presentation and pure flight rules. */
export class RocketWorkshopScene extends Phaser.Scene {
  private build: RocketBuild = createRocket();
  private destination: Destination = DESTINATIONS.find(({ id }) => id === 'mars')!;
  private step: WorkshopStep = 'build';
  private menu!: ActionMenu;
  private flight: FlightPlan | undefined;
  private elapsed = 0;
  private paused = false;
  private leaving = false;
  private phase: FlightPhase = 'launch';
  private ship: SVGGElement | null = null;
  private flame: SVGGElement | null = null;
  private destinationArt: SVGGElement | null = null;
  private earth: SVGGElement | null = null;
  private stars: SVGGElement | null = null;
  private meter: HTMLProgressElement | null = null;
  private flightStatus: HTMLElement | null = null;
  private flightPercent: HTMLElement | null = null;
  private page = 0;
  private details = false;
  private lastPercent = -1;

  constructor() {
    super('RocketWorkshop');
  }

  create(): void {
    this.details = false;
    this.build = createRocket();
    this.step = 'build';
    this.flight = undefined;
    this.elapsed = 0;
    this.paused = false;
    this.leaving = false;
    this.menu = new ActionMenu(actions, 'space-lab rocket-workshop', 'Rocket Workshop');
    this.render();
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.menu.destroy();
      stopSpeaking();
    });
  }

  update(_time: number, delta: number): void {
    if (this.leaving) return;
    const activation = this.menu.readActivation();
    if (activation) this.activate(activation);
    if (actions.wasPressed('cancel')) {
      if (this.details) this.activate('details');
      else if (this.step === 'destination') {
        this.step = 'build';
        this.render();
      } else if (this.step === 'flight') this.togglePause();
      else this.leave();
    }
    if (actions.wasPressed('pause') && this.step === 'flight') this.togglePause();
    if (this.step !== 'flight' || !this.flight || this.paused || this.leaving || document.hidden)
      return;
    // Background tabs never fast-forward the trip; unusually long frames advance gently.
    this.elapsed = Math.min(this.flight.duration, this.elapsed + Math.min(delta, 100) / 1000);
    const sample = sampleFlight(this.flight, this.elapsed);
    this.paintFlight(sample);
    if (sample.phase !== this.phase) {
      this.phase = sample.phase;
      if (this.flightStatus) this.flightStatus.textContent = PHASE_TEXT[sample.phase];
      speak(PHASE_TEXT[sample.phase], preferences.current.muted);
    }
    if (sample.phase === 'arrived') {
      this.step = 'arrived';
      this.render('build');
      playPlacementTone(preferences.current.muted);
      speak(
        `You made it to ${this.destination.name}! Your rocket is safely in orbit.`,
        preferences.current.muted,
      );
    }
  }

  private activate(id: string): void {
    if (id === 'library') return this.leave();
    if (id === 'mute') {
      preferences.toggleMute();
      if (preferences.current.muted) stopSpeaking();
      this.updatePreferenceButtons();
      return;
    }
    if (id === 'motion') {
      preferences.toggleReducedMotion();
      this.updatePreferenceButtons();
      if (this.flight && this.step === 'flight')
        this.paintFlight(sampleFlight(this.flight, this.elapsed));
      return;
    }
    if (id === 'details' && this.step === 'build') {
      this.details = !this.details;
      this.render('details');
      return;
    }
    if (this.step === 'destination' && (id === 'prev-page' || id === 'next-page')) {
      const pages = Math.ceil(DESTINATIONS.length / pageSize);
      this.page = (this.page + pages + (id === 'next-page' ? 1 : -1)) % pages;
      this.render(id);
      return;
    }
    if (id === 'pause' && this.step === 'flight') return this.togglePause();
    if (id === 'build' && this.step !== 'flight') {
      this.step = 'build';
      this.render();
      return;
    }
    if (id === 'destination' && this.step !== 'flight') {
      this.step = 'destination';
      this.page = Math.floor(DESTINATIONS.indexOf(this.destination) / pageSize);
      this.render('world:' + this.destination.id);
      return;
    }
    if (id === 'launch' && (this.step === 'destination' || this.step === 'arrived')) {
      this.flight = planFlight(this.build, this.destination);
      this.elapsed = 0;
      this.paused = false;
      this.phase = 'launch';
      this.step = 'flight';
      this.lastPercent = -1;
      this.render('pause');
      speak(`Lift off! Let's visit ${this.destination.name}.`, preferences.current.muted);
      return;
    }
    if (this.step === 'destination' && id.startsWith('world:')) {
      const world = DESTINATIONS.find(({ id: worldId }) => worldId === id.slice(6));
      if (world) {
        this.destination = world;
        this.refreshDestination();
        speak(world.name, preferences.current.muted);
      }
    }
    if (this.step === 'build') {
      for (const slot of PART_SLOTS) {
        if (id !== `${slot}:previous` && id !== `${slot}:next`) continue;
        this.build = cyclePart(this.build, slot, id.endsWith('next') ? 1 : -1);
        this.refreshBuild();
        speak(getPart(this.build, slot).name, preferences.current.muted);
      }
    }
  }

  private render(focus?: string): void {
    const flying = this.step === 'flight' || this.step === 'arrived';
    const title =
      this.step === 'build'
        ? '1 / 3 · Build a rocket'
        : this.step === 'destination'
          ? '2 / 3 · Pick a planet'
          : '3 / 3 · Fly to space';
    const details =
      this.step === 'build' ? button('details', this.details ? 'Close' : 'Details') : '';
    this.menu.setContent(`
${spaceHeader('Rocket Workshop', details, `<strong class="rocket-step">${title}</strong>`)}
<main class="rocket-workspace rocket-${this.details ? 'details' : this.step}">
<div class="rocket-preview" data-stage>${stageArt(this.build, this.destination.id, flying)}</div>
<section class="rocket-panel">${this.panelContent()}</section>
</main>`);
    const header = this.menu.root.querySelector('header')!;
    const games = header.querySelector('button[data-action="library"]')!;
    games.textContent = '‹ Games';
    header.prepend(games);
    this.menu.refreshButtons();
    if (focus)
      this.menu.root
        .querySelector<HTMLButtonElement>(`[data-action="${focus}"]`)
        ?.focus({ preventScroll: true });
    this.updatePreferenceButtons();
    this.ship = this.menu.root.querySelector('[data-ship]');
    this.flame = this.menu.root.querySelector('[data-flame]');
    this.destinationArt = this.menu.root.querySelector('[data-destination]');
    this.earth = this.menu.root.querySelector('[data-earth]');
    this.stars = this.menu.root.querySelector('[data-stars]');
    this.meter = this.menu.root.querySelector('[data-flight-meter]');
    this.flightStatus = this.menu.root.querySelector('[data-flight-status]');
    this.flightPercent = this.menu.root.querySelector('[data-flight-percent]');
    if (this.step === 'destination') this.refreshDestination();
    if (this.flight && flying) this.paintFlight(sampleFlight(this.flight, this.elapsed));
  }

  private panelContent(): string {
    if (this.details)
      return `<div class="rocket-descriptions">${PART_SLOTS.map((slot) => {
        const part = getPart(this.build, slot);
        return `<div><strong>${part.name}</strong><p>${part.description}</p></div>`;
      }).join('')}</div><div class="rocket-stats">${this.statsContent()}</div>`;
    if (this.step === 'build') {
      return `<div class="rocket-parts">${PART_SLOTS.map(
        (slot) => `
<div class="rocket-part-row">
${button(slot + ':previous', '‹', 'rocket-cycle', 'Previous ' + slot + ' piece')}
<div aria-live="polite"><span class="rocket-eyebrow">${slot.toUpperCase()} <span data-piece-count="${slot}">${this.build[slot] + 1} / 3</span></span>
<strong data-part-name="${slot}">${getPart(this.build, slot).name}</strong></div>
${button(slot + ':next', '›', 'rocket-cycle', 'Next ' + slot + ' piece')}
</div>`,
      ).join('')}</div>
${button('destination', 'Pick a planet →', 'rocket-primary')}`;
    }
    if (this.step === 'destination') {
      const start = this.page * pageSize;
      return `<div class="rocket-pages">
${button('prev-page', '‹', 'rocket-cycle', 'Previous page')}
<div class="rocket-worlds" aria-label="Destinations">${DESTINATIONS.slice(start, start + pageSize)
        .map(
          (world) =>
            `<button type="button" data-action="world:${world.id}" aria-pressed="${world.id === this.destination.id}"><img src="${planetImage(world.id)}" alt=""><span>${world.name}</span></button>`,
        )
        .join('')}</div>
${button('next-page', '›', 'rocket-cycle', 'Next page')}</div>
<footer>${button('build', '‹ Pieces')}<div class="rocket-route"><strong data-route aria-live="polite"></strong>${pageCounter(this.page, Math.ceil(DESTINATIONS.length / pageSize))}</div>
${button('launch', 'Lift off! ↗', 'rocket-primary')}</footer>`;
    }
    if (this.step === 'flight')
      return `<div class="rocket-status"><h2>${this.destination.name}</h2>
<strong data-flight-status role="status">${PHASE_TEXT[this.phase]}</strong>
<span data-flight-percent>0%</span>
<progress data-flight-meter max="1" value="0" aria-label="Journey progress"></progress></div>
${button('pause', 'Pause flight', 'rocket-primary')}`;
    return `<h2>✓ Hello, ${this.destination.name}!</h2>
${button('build', 'Change my rocket', 'rocket-primary')}
${button('destination', 'Another planet')}
${button('launch', 'Fly again')}`;
  }

  private statsContent(): string {
    const stats = getRocketStats(this.build);
    return `<div><span class="rocket-eyebrow">SPEED</span><strong>${stats.speed > 25 ? 'Speedy' : stats.speed > 20 ? 'Zippy' : 'Gentle'}</strong></div>
      <div><span class="rocket-eyebrow">LIFT-OFF</span><strong>${stats.launchSeconds < 3 ? 'Quick' : stats.launchSeconds < 4.2 ? 'Steady' : 'Slow & easy'}</strong></div>
      <div><span class="rocket-eyebrow">RIDE</span><strong>${stats.wobble <= 2 ? 'Very steady' : stats.wobble <= 6 ? 'A little wiggle' : 'Wobbly'}</strong></div>`;
  }

  private refreshBuild(): void {
    for (const slot of PART_SLOTS) {
      const part = getPart(this.build, slot);
      this.setText(`[data-part-name="${slot}"]`, part.name);
      this.setText(`[data-piece-count="${slot}"]`, `${this.build[slot] + 1} / 3`);
    }
    const stage = this.menu.root.querySelector('[data-stage]');
    if (stage) stage.innerHTML = stageArt(this.build, this.destination.id, false);
  }

  private refreshDestination(): void {
    for (const world of this.menu.root.querySelectorAll<HTMLButtonElement>(
      '.rocket-worlds button',
    )) {
      world.setAttribute(
        'aria-pressed',
        String(world.dataset.action === `world:${this.destination.id}`),
      );
    }
    const plan = planFlight(this.build, this.destination);
    this.setText('[data-route]', `${this.destination.name} · About ${Math.round(plan.duration)} s`);
    const launch = this.menu.root.querySelector('[data-action="launch"]');
    launch?.setAttribute('aria-label', `Lift off to ${this.destination.name}`);
  }

  private paintFlight(sample: ReturnType<typeof sampleFlight>): void {
    const reduced = preferences.current.reducedMotion;
    const p = sample.progress;
    const x = reduced ? 270 : 130 + p * 220;
    const y = reduced ? 300 : 385 - p * 165;
    this.ship?.setAttribute(
      'transform',
      `translate(${x} ${y}) rotate(${reduced ? 0 : 35 + sample.wobble}) scale(.85)`,
    );
    this.flame?.setAttribute(
      'visibility',
      this.paused || sample.phase === 'arrived' ? 'hidden' : 'visible',
    );
    this.earth?.setAttribute('opacity', reduced ? '.7' : String(Math.max(0, 1 - p * 3)));
    this.destinationArt?.setAttribute(
      'transform',
      `translate(470 135) scale(${reduced ? 0.9 : 0.55 + p * 0.45})`,
    );
    this.stars?.setAttribute(
      'transform',
      reduced ? 'translate(0 0)' : `translate(${-p * 22} ${p * 12})`,
    );
    if (this.meter) this.meter.value = p;
    const percent = Math.floor(p * 100);
    if (percent !== this.lastPercent) {
      this.lastPercent = percent;
      if (this.flightPercent) this.flightPercent.textContent = `${percent}%`;
    }
  }

  private togglePause(): void {
    this.paused = !this.paused;
    this.setText('[data-action="pause"]', this.paused ? 'Resume flight' : 'Pause flight');
    this.menu.root
      .querySelector('[data-action="pause"]')
      ?.setAttribute('aria-label', this.paused ? 'Resume flight' : 'Pause flight');
    if (this.flightStatus)
      this.flightStatus.textContent = this.paused
        ? 'Taking a little break'
        : PHASE_TEXT[this.phase];
    if (this.flight) this.paintFlight(sampleFlight(this.flight, this.elapsed));
    if (this.paused) stopSpeaking();
  }

  private updatePreferenceButtons(): void {
    syncSpaceHeader(this.menu.root, preferences.current);
    this.menu.root
      .querySelector('[data-action="mute"]')
      ?.setAttribute('aria-label', preferences.current.muted ? 'Turn sound on' : 'Turn sound off');
    this.menu.root
      .querySelector('[data-action="motion"]')
      ?.setAttribute(
        'aria-label',
        preferences.current.reducedMotion ? 'Use gentle motion' : 'Use a still view',
      );
  }

  private setText(selector: string, text: string): void {
    const element = this.menu.root.querySelector(selector);
    if (element) element.textContent = text;
  }

  private leave(): void {
    this.leaving = true;
    this.menu.root.style.pointerEvents = 'none';
    goToScene(this, 'GameHub');
  }
}
