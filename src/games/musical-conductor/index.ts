import { button, type Activity, type ActivityContext } from '../../core/Activity';
import { clamp, repeat, scene, shape, word, sky } from '../../ui/creative';
const sections = ['Strings', 'Flutes', 'Brass', 'Bells'];
const melody = [60, 64, 67, 72, 69, 65, 64, 62, 60, 62, 64, 67, 65, 64, 62, 60];
export function create(): Activity {
  const ensemble = [true, true, false, false];
  let bpm = 96,
    volume = 0.7,
    running = false,
    step = -1,
    elapsed = 0;
  function conduct(ctx: ActivityContext) {
    step = (step + 1) % melody.length;
    const note = melody[step]!,
      bass = melody[step - (step % 4)]!;
    const parts = [note, note + 12, bass - 12, bass + 19];
    parts.forEach((m, i) => {
      if (
        ensemble[i] &&
        (i === 0 ||
          (i === 1 && step % 2 === 0) ||
          (i === 2 && step % 2 === 1) ||
          (i === 3 && step % 4 === 0))
      )
        ctx.tone(
          440 * 2 ** ((m - 69) / 12),
          [0.65, 0.42, 0.74, 0.95][i],
          i % 2 === 0 ? 'triangle' : 'sine',
          0,
          volume,
        );
    });
  }
  return {
    render(ctx) {
      const swing = running && !ctx.reducedMotion ? (step % 2 ? -27 : 25) : 0;
      return scene(
        sky('#323967', '#bf6a82') +
          `<path d="M0 305Q360 224 720 305V384H0" fill="#e5b783"/>` +
          repeat(
            4,
            (i) =>
              `<g opacity="${ensemble[i] ? 1 : 0.45}">` +
              shape(99 + 174 * i, 107, 75, '#ffe6ab') +
              word(99 + 174 * i, 131, ['🎻', '🪈', '🎺', '🔔'][i]!, 76) +
              word(99 + 174 * i, 223, sections[i]!, 26, 'white') +
              '</g>',
          ) +
          word(356, 358, '🐧', 116) +
          `<path d="M409 323l52-90" stroke="#fff" stroke-width="10" transform="rotate(${swing} 409 323)"/>` +
          word(118, 353, bpm + ' bpm') +
          word(602, 353, Math.round(volume * 100) + '%'),
        running
          ? 'Tap the sections to change the orchestra.'
          : 'Choose the orchestra and start the music.',
        button('play', running ? 'Pause' : '▶ Begin', running) +
          button('fast', 'Faster') +
          button('slow', 'Slower') +
          button('up', 'Louder') +
          button('down', 'Softer') +
          sections.map((s, i) => button('section' + i, s, ensemble[i])).join(''),
      );
    },
    act(a, ctx) {
      if (a === 'play') {
        running = !running;
        if (running) {
          elapsed = 0;
          conduct(ctx);
        }
      }
      if (a === 'fast' || a === 'slow') bpm = clamp(bpm + (a === 'fast' ? 12 : -12), 48, 156);
      if (a === 'up' || a === 'down') volume = clamp(volume + (a === 'up' ? 0.15 : -0.15), 0.1, 1);
      if (a.startsWith('section')) {
        const i = Number(a.slice(7));
        ensemble[i] = !ensemble[i];
      }
    },
    point(x, y, p, ctx) {
      if (p === 'start' && y < 0.61) {
        this.act('section' + Math.min(3, Math.floor(x * 4)), ctx);
        ctx.refresh();
      }
    },
    tick(dt, ctx) {
      if (!running) return;
      elapsed += dt;
      if (elapsed >= 60 / bpm) {
        elapsed -= 60 / bpm;
        conduct(ctx);
        if (!ctx.reducedMotion) ctx.refresh();
      }
    },
  };
}
