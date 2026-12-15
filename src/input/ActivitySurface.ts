import type { ActionState, TraceAction } from './ActionState';

/** Capture on the stable host so replacing the artwork during a stroke is safe. */
export class ActivitySurface {
  private readonly listeners = new AbortController();
  private pointer?: number;
  private bounds?: DOMRect;
  private trace = false;
  private cancelOutside = false;
  private x = 0;
  private y = 0;

  constructor(
    private root: HTMLElement,
    private state: ActionState,
  ) {
    const options = { signal: this.listeners.signal };
    root.addEventListener('pointerdown', this.down, options);
    root.addEventListener('pointermove', this.move, options);
    root.addEventListener('pointerup', this.up, options);
    root.addEventListener('lostpointercapture', this.cancel, options);
    root.addEventListener('pointercancel', this.cancel, options);
    window.addEventListener('blur', this.cancel, options);
    document.addEventListener('visibilitychange', this.cancel, options);
    state.clearTraces();
  }

  private down = (event: PointerEvent): void => {
    const target = event.target as Element;
    const surface = target.closest('[data-surface]');
    if (!surface || target.closest('button') || this.pointer !== undefined || event.button !== 0)
      return;
    event.preventDefault();
    this.bounds = surface.getBoundingClientRect();
    // SVG artwork can be inset by borders or letterboxing. Cache its actual
    // drawn bounds so the model can redraw without discarding finger capture.
    if (surface instanceof SVGSVGElement) {
      const box = surface.viewBox.baseVal;
      const matrix = surface.getScreenCTM();
      if (matrix && box.width && box.height && !matrix.b && !matrix.c)
        this.bounds = new DOMRect(
          matrix.e + box.x * matrix.a,
          matrix.f + box.y * matrix.d,
          box.width * matrix.a,
          box.height * matrix.d,
        );
    }
    this.trace = surface.hasAttribute('data-trace');
    this.cancelOutside = surface.hasAttribute('data-cancel-outside');
    this.pointer = event.pointerId;
    this.root.setPointerCapture(event.pointerId);
    this.send(event, 'start');
  };
  private move = (event: PointerEvent): void => {
    if (this.pointer !== event.pointerId) return;
    const samples = this.trace ? event.getCoalescedEvents?.() : undefined;
    if (samples?.length) for (const sample of samples) this.send(sample, 'move');
    else this.send(event, 'move');
  };
  private up = (event: PointerEvent): void => {
    if (this.pointer !== event.pointerId) return;
    if (this.trace) this.send(event, 'move');
    this.send(event, 'end');
    this.release();
  };
  private send(event: PointerEvent, phase: TraceAction['phase']): void {
    const b = this.bounds;
    if (!b || !b.width || !b.height) return;
    const x = (event.clientX - b.left) / b.width;
    const y = (event.clientY - b.top) / b.height;
    if (this.cancelOutside && phase === 'end' && (x < 0 || x > 1 || y < 0 || y > 1))
      phase = 'cancel';
    this.x = Math.max(0, Math.min(1, x));
    this.y = Math.max(0, Math.min(1, y));
    this.state.requestTrace({ phase, x: this.x, y: this.y });
  }
  private release(): void {
    const id = this.pointer;
    delete this.pointer;
    if (id !== undefined && this.root.hasPointerCapture(id)) this.root.releasePointerCapture(id);
  }
  private cancel = (): void => {
    if (this.pointer !== undefined)
      this.state.requestTrace({ phase: 'cancel', x: this.x, y: this.y });
    this.release();
  };
  reset(): void {
    this.release();
    this.state.clearTraces();
  }
  destroy(): void {
    this.listeners.abort();
    this.reset();
  }
}
