export const FRAMES = 5;
export const AIM_DISTANCE = 17.2;
export const AIM_LIMIT = 4;
const STEP = 1 / 120;
const STEPS = 270;
type Phase = 'aim' | 'rolling' | 'scored' | 'finished';

export interface Body {
  x: number;
  z: number;
  vx: number;
  vz: number;
  radius: number;
  mass: number;
  fallen: boolean;
  tilt: number;
}
function body(x: number, z: number, ball = false): Body {
  return {
    x,
    z,
    vx: 0,
    vz: 0,
    radius: ball ? 0.83 : 0.55,
    mass: ball ? 4.7 : 1,
    fallen: false,
    tilt: 0,
  };
}

/** Draw the back row first so that the nearer pins overlap the farther ones. */
function rack(): Body[] {
  const pins: Body[] = [];
  for (let row = 3; row >= 0; row--)
    for (let col = 0; col <= row; col++) pins.push(body((col - row / 2) * 2.08, 14.6 + row * 1.8));
  return pins;
}

/** Exchange momentum along the contact normal. Sliding pins can topple others. */
function collide(a: Body, b: Body): void {
  const dx = b.x - a.x,
    dz = b.z - a.z;
  const distance = Math.hypot(dx, dz);
  if (!distance || distance >= a.radius + b.radius) return;
  const nx = dx / distance,
    nz = dz / distance;
  const closing = (a.vx - b.vx) * nx + (a.vz - b.vz) * nz;
  if (closing <= 0) return;
  const impulse = (1.66 * closing) / (1 / a.mass + 1 / b.mass);
  a.vx -= (impulse * nx) / a.mass;
  a.vz -= (impulse * nz) / a.mass;
  b.vx += (impulse * nx) / b.mass;
  b.vz += (impulse * nz) / b.mass;
}

/** A short game counts each pin once, without bonuses or extra rolls. */
export class Bowling {
  phase: Phase = 'aim';
  pins = rack();
  ball = body(0, 1, true);
  aim = 0;
  gentle = false;
  roll = 1;
  scores: number[] = [];
  message = 'Tap the lane to aim. Then roll!';
  private steps = 0;
  private remainder = 0;
  private before = 10;

  get standing(): number {
    return this.pins.filter((pin) => !pin.fallen).length;
  }
  get frame(): number {
    return this.scores.length + Number(this.phase === 'aim' || this.phase === 'rolling');
  }
  get total(): number {
    const complete = this.scores.reduce((a, b) => a + b, 0);
    return this.phase === 'aim' || this.phase === 'rolling'
      ? complete + 10 - this.before
      : complete;
  }
  aimAt(x: number): void {
    if (this.phase === 'aim') this.aim = Math.max(-AIM_LIMIT, Math.min(AIM_LIMIT, x));
  }
  launch(): void {
    if (this.phase !== 'aim') return;
    this.phase = 'rolling';
    this.message = 'Rolling…';
    this.before = this.standing;
    this.steps = this.remainder = 0;
    this.ball.vz = this.gentle ? 12 : 17;
    this.ball.vx = (this.aim * this.ball.vz) / (AIM_DISTANCE - this.ball.z);
  }
  advance(seconds: number): void {
    if (this.phase !== 'rolling') return;
    this.remainder += seconds;
    while (this.remainder >= STEP && this.steps < STEPS) {
      this.remainder -= STEP;
      this.steps++;
      this.step();
    }
    if (this.steps >= STEPS) this.finishRoll();
  }
  private step(): void {
    const ball = this.ball;
    ball.x += ball.vx * STEP;
    ball.z += ball.vz * STEP;
    for (const pin of this.pins) {
      pin.x += pin.vx * STEP;
      pin.z += pin.vz * STEP;
      pin.vx *= 0.981;
      pin.vz *= 0.981;
    }
    for (let i = 0; i < this.pins.length; i++) {
      const pin = this.pins[i]!;
      collide(ball, pin);
      for (let j = i + 1; j < this.pins.length; j++) collide(pin, this.pins[j]!);
      if (!pin.fallen && Math.hypot(pin.vx, pin.vz) > 0.75) pin.fallen = true;
      if (pin.fallen)
        pin.tilt =
          Math.sign(pin.tilt || pin.vx || 1) * Math.min(90, Math.abs(pin.tilt) + 425 * STEP);
    }
  }
  private finishRoll(): void {
    const remaining = this.standing,
      hit = this.before - remaining;
    this.pins = this.pins.filter((pin) => !pin.fallen);
    this.ball = body(0, 1, true);
    if (remaining && this.roll === 1) {
      this.phase = 'aim';
      this.roll = 2;
      this.before = remaining;
      this.message = hit ? `${hit} down! Try the rest.` : 'Try aiming a little closer.';
      // Start the second roll pointing at a standing pin.
      const target = this.pins.at(-1)!;
      this.aimAt((target.x * (AIM_DISTANCE - this.ball.z)) / (target.z - this.ball.z));
      return;
    }
    const score = 10 - remaining;
    this.scores.push(score);
    this.message = remaining
      ? score
        ? `${score} ${score === 1 ? 'pin' : 'pins'} down!`
        : 'Ready for a fresh rack?'
      : this.roll === 1
        ? 'Strike! All ten!'
        : 'Spare! All ten!';
    this.phase = this.scores.length === FRAMES ? 'finished' : 'scored';
  }
  next(): void {
    if (this.phase !== 'scored') return;
    this.pins = rack();
    this.roll = 1;
    this.before = 10;
    this.phase = 'aim';
    this.aim = 0;
    this.message = 'Ten new pins. Pick a spot!';
  }
}
