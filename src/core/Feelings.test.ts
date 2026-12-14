import { describe, it, expect, vi } from 'vitest';
import type { Activity } from './Activity';
import { feelings, clues } from '../ui/feelings';
import { create as match } from '../games/expression-match';
import { create as explore } from '../games/feelings-explorer';
import { stories } from '../games/feelings-explorer/stories';

function play(game: Activity) {
  const ctx = {
    root: {} as HTMLElement,
    muted: false,
    reducedMotion: true,
    refresh: vi.fn(),
    tone: vi.fn(),
  };
  return {
    tap: (...actions: string[]) => actions.forEach((action) => game.act(action, ctx)),
    view: () => game.render(ctx),
    ctx,
    destroy: () => game.destroy?.(),
  };
}
describe('Expression Match', () => {
  it.each(['faces', 'words'])(
    'gives exactly one matching choice for each expression in %s mode',
    (mode) => {
      const game = play(match());
      game.tap(mode);
      for (const target of feelings) {
        const picks = () =>
          Array.from(game.view().matchAll(/data-action="pick-(\w+)"/g), (match) => match[1]!);
        const options = picks();
        expect(options).toHaveLength(3);
        expect(new Set(options).size).toBe(3);
        expect(options).toContain(target);
        game.tap('pick-' + options.find((name) => name !== target), 'next');
        expect(picks()).toEqual(options);
        expect(game.view()).toContain(clues[target]);
        expect(game.view()).not.toContain('data-action="next"');
        game.tap('pick-' + target, 'pick-' + target);
        expect(game.view()).toContain('You matched ' + target.toLowerCase());
        game.tap('next');
      }
      expect(game.ctx.tone).toHaveBeenCalledTimes(feelings.length * 2);
      expect(game.view()).not.toContain('You matched');
    },
  );
  it('clears clues and completion when changing mode', () => {
    const game = play(match());
    game.tap('hint');
    expect(game.view()).toContain('Hide clue');
    game.tap('pick-Happy', 'words');
    expect(game.view()).toContain('Which word');
    game.tap('pick-Happy', 'faces');
    expect(game.view()).toContain('Which friend');
  });
});
describe('Feelings Explorer', () => {
  it('accepts every feeling in every scene and allows changes', () => {
    const game = play(explore());
    for (const story of stories) {
      expect(game.view()).toContain(story.text);
      for (const mood of feelings) {
        game.tap('feel-' + mood);
        expect(game.view()).toContain(story.friend + ' might feel ' + mood.toLowerCase());
        game.tap('say');
        expect(game.view()).toContain('Words to try');
        game.tap('back-ideas', 'try');
        for (let step = 1; step <= 3; step++) {
          expect(game.view()).toContain(step + ' of 3');
          game.tap('step');
        }
        expect(game.view()).not.toContain('data-action="step"');
        game.tap('change');
        expect(game.view()).toContain('How might');
      }
      game.tap('next');
    }
    expect(game.view()).toContain(stories[0]!.text);
  });
  it('skips to a fresh story without carrying a response forward', () => {
    const game = play(explore());
    game.tap('feel-Tired', 'try', 'step', 'next');
    expect(game.view()).toContain('How might Bunny feel?');
    game.tap('feel-Angry', 'try');
    expect(game.view()).toContain('1 of 3');
  });
});
it('shows Read aloud only for a local English voice, and cleans up on exit', () => {
  const synthesis = Object.assign(new EventTarget(), {
    getVoices: vi.fn(() => [{ localService: false, lang: 'en-US' }]),
    cancel: vi.fn(),
  });
  vi.stubGlobal('window', Object.assign(new EventTarget(), { speechSynthesis: synthesis }));
  vi.stubGlobal('document', new EventTarget());
  try {
    const game = play(explore());
    expect(game.view()).not.toContain('Read aloud');
    synthesis.getVoices.mockReturnValue([{ localService: true, lang: 'en-US' }]);
    synthesis.dispatchEvent(new Event('voiceschanged'));
    expect(game.ctx.refresh).toHaveBeenCalledOnce();
    expect(game.view()).toContain('Read aloud');
    game.ctx.muted = true;
    expect(game.view()).not.toContain('Read aloud');
    game.destroy();
    synthesis.getVoices.mockReturnValue([]);
    synthesis.dispatchEvent(new Event('voiceschanged'));
    expect(game.ctx.refresh).toHaveBeenCalledOnce();
  } finally {
    vi.unstubAllGlobals();
  }
});
