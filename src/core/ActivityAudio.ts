import { AudioSession } from './AudioSession';

export class ActivityAudio {
  private voices = new Set<OscillatorNode>();
  private session: AudioSession;
  constructor(root: HTMLElement, muted: () => boolean) {
    this.session = new AudioSession(root, muted, undefined, () => this.stop());
  }

  tone = (
    hz: number,
    seconds = 0.24,
    wave: OscillatorType = 'sine',
    delay = 0,
    volume = 1,
  ): void => {
    this.session.play((context) => {
      if (this.voices.size >= 40 || !Number.isFinite(hz)) return;
      const start = context.currentTime + Math.max(0, delay);
      const duration = Math.max(0.045, Math.min(seconds, 6));
      const oscillator = context.createOscillator();
      const gain = context.createGain();
      oscillator.type = wave;
      oscillator.frequency.value = Math.max(35, Math.min(hz, 5000));
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.linearRampToValueAtTime(
        Math.max(0.0001, Math.min(1, volume) * (wave === 'sine' ? 0.085 : 0.045)),
        start + 0.012,
      );
      gain.gain.exponentialRampToValueAtTime(0.0001, start + duration);
      oscillator.connect(gain).connect(context.destination);
      this.voices.add(oscillator);
      oscillator.onended = () => {
        this.voices.delete(oscillator);
        oscillator.disconnect();
        gain.disconnect();
      };
      oscillator.start(start);
      oscillator.stop(start + duration + 0.01);
    });
  };
  stop(): void {
    for (const voice of this.voices) voice.stop();
    this.voices.clear();
  }
  destroy(): void {
    this.session.destroy();
  }
}
