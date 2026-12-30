import { expect, it, vi } from 'vitest';
import { createSounds, type SoundName } from './sounds.ts';

function fakeContext(state: AudioContextState = 'running') {
  const start = vi.fn();
  const gain = { setValueAtTime: vi.fn(), exponentialRampToValueAtTime: vi.fn() };
  const context = {
    state,
    currentTime: 0,
    destination: {},
    resume: vi.fn(async () => {}),
    createOscillator: () => ({
      frequency: { value: 0 },
      connect: (target: unknown) => target,
      start,
      stop: vi.fn(),
    }),
    createGain: () => ({ gain, connect: vi.fn() }),
  };
  return { context: context as unknown as AudioContext, start, resume: context.resume };
}

it('gra każdy dźwięk i tworzy wyjście dopiero przy pierwszym', () => {
  const { context, start } = fakeContext();
  const create = vi.fn(() => context);
  const sounds = createSounds(create);
  expect(create).not.toHaveBeenCalled();
  for (const name of ['digit', 'mistake', 'unit', 'completed'] satisfies SoundName[]) {
    start.mockClear();
    sounds.play(name);
    expect(start).toHaveBeenCalled();
  }
  expect(create).toHaveBeenCalledOnce();
});

it('wznawia dźwięk uśpiony w tle', () => {
  const { context, resume } = fakeContext('suspended');
  createSounds(() => context).play('digit');
  expect(resume).toHaveBeenCalledOnce();
});

it('brak obsługi dźwięku nie przerywa gry', () => {
  const sounds = createSounds(() => {
    throw new Error('brak');
  });
  expect(() => sounds.play('digit')).not.toThrow();
});
