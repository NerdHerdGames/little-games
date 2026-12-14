import { button, type Activity } from '../../core/Activity';
import { feelings, portrait, reading, type Feeling } from '../../ui/feelings';
import { scene, stories } from './stories';

const ideas: Record<Feeling, { say: string; activity: string; steps: string[] }> = {
  Happy: {
    say: 'I feel happy. Can I tell you about it?',
    activity: 'Share a smile',
    steps: [
      'Think of a happy moment.',
      'Draw a smile in the air.',
      'Who would you like to share it with?',
    ],
  },
  Sad: {
    say: 'I feel sad. Will you sit with me?',
    activity: 'Find comfort',
    steps: ['Think of something soft.', 'Imagine holding it close.', 'What else feels cozy?'],
  },
  Angry: {
    say: 'I feel angry. I need some space.',
    activity: 'Take a pause',
    steps: ['Imagine smelling a flower.', 'Blow a pretend bubble.', 'Let your hands relax.'],
  },
  Surprised: {
    say: 'That surprised me! What happened?',
    activity: 'Look around',
    steps: ['Find something round.', 'Find something with corners.', 'What else do you notice?'],
  },
  Worried: {
    say: 'I feel worried. Can you help me?',
    activity: 'Find a helper',
    steps: [
      'Think of someone you trust.',
      'Imagine calling their name.',
      'What would you ask them?',
    ],
  },
  Calm: {
    say: 'I feel calm. I like this quiet moment.',
    activity: 'Notice sounds',
    steps: [
      'Listen for a nearby sound.',
      'Can you hear a sound far away?',
      'What was the quietest sound?',
    ],
  },
  Excited: {
    say: 'I’m excited! Can I show you?',
    activity: 'Do a little dance',
    steps: [
      'Wiggle your fingers.',
      'Give your shoulders a little bounce.',
      'Make up your own move!',
    ],
  },
  Tired: {
    say: 'I feel tired. I need a break.',
    activity: 'Slow down',
    steps: ['Find a comfy spot.', 'Let your shoulders drop.', 'Rest for as long as you like.'],
  },
};
export function create(): Activity {
  const reader = reading();
  let index = 0;
  let mood: Feeling | undefined;
  let action: 'say' | 'try' | undefined;
  let step = 0;
  const story = () => stories[index]!;
  function prompt() {
    if (!mood) return 'How might ' + story().friend + ' feel?';
    const idea = ideas[mood];
    if (action === 'say') return '“' + idea.say + '”';
    if (action === 'try') return idea.steps[step]!;
    return story().friend + ' might feel ' + mood.toLowerCase() + '.';
  }
  function controls() {
    if (!mood)
      return `<div class="fm-grid">${feelings.map((m) => button('feel-' + m, portrait(story().friend, m) + m)).join('')}</div>
        <p class="fm-note">Different feelings are okay.</p>`;
    const idea = ideas[mood];
    if (!action)
      return `<p class="fm-note">What could ${story().friend} try?</p>
      <div class="fm-responses">${button('say', '💬 Say how I feel')}${button('try', '✦ ' + idea.activity)}</div>
      ${button('change', 'Choose another feeling')}`;
    const last = action === 'say' || step === idea.steps.length - 1;
    return `<div class="fm-actions">
      ${button('back-ideas', 'Other ideas')}
      ${last ? button('change', 'Change feeling') : button('step', 'Next step →')}
      </div>`;
  }
  return {
    render(ctx) {
      const label =
        mood && action
          ? action === 'say'
            ? 'Words to try'
            : ideas[mood].activity + ' · ' + (step + 1) + ' of ' + ideas[mood].steps.length
          : '';
      return `<div class="fm-bar">
        <strong>Story ${index + 1} of ${stories.length}</strong>
        ${reader.control(ctx)}${button('next', 'Next story →')}
      </div>
      <div class="fm-layout fm-stories">
        <div class="fm-scene">${scene(index, mood)}<p>${story().text}</p></div>
        <section class="fm-panel">
          ${label ? `<span class="fm-caption">${label}</span>` : ''}
          <p class="fm-feedback" role="status">${prompt()}</p>
          ${controls()}
        </section>
      </div>`;
    },
    act(id, ctx) {
      if (id === 'hear') {
        reader.play(
          story().text +
            ' ' +
            prompt() +
            (mood && !action ? ' Say how I feel, or ' + ideas[mood].activity + '.' : ''),
          ctx,
        );
        return;
      }
      reader.stop();
      if (id === 'next') {
        index = (index + 1) % stories.length;
        mood = action = undefined;
        step = 0;
      } else if (!mood) {
        mood = feelings.find((m) => id === 'feel-' + m);
        if (mood) ctx.tone(494);
      } else if (id === 'change') {
        mood = action = undefined;
      } else if (id === 'back-ideas') {
        action = undefined;
      } else if (id === 'say' || id === 'try') {
        action = id;
        step = 0;
      } else if (id === 'step' && action === 'try' && step < ideas[mood].steps.length - 1) {
        step++;
        ctx.tone(440 + step * 55);
      }
    },
    destroy: reader.destroy,
  };
}
