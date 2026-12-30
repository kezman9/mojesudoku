import { afterEach, expect, it, vi } from 'vitest';
import { createScreenLock } from './wakeLock.ts';

afterEach(() => vi.restoreAllMocks());

const settle = (): Promise<void> => new Promise((done) => setTimeout(done));

function fakeManager() {
  const locks: { released: boolean; release: () => Promise<void> }[] = [];
  const request = vi.fn(async () => {
    const lock = {
      released: false,
      release: async () => {
        lock.released = true;
      },
    };
    locks.push(lock);
    return lock;
  });
  return { request, active: () => locks.filter(({ released }) => !released).length, locks };
}

it('włącza i wyłącza blokadę', async () => {
  const manager = fakeManager();
  const screen = createScreenLock(manager);
  screen.keepOn(true);
  await settle();
  screen.keepOn(true);
  await settle();
  expect(manager.request).toHaveBeenCalledOnce();
  screen.keepOn(false);
  await settle();
  expect(manager.active()).toBe(0);
});

it('zwalnia blokadę przyznaną już po wyjściu z gry', async () => {
  const manager = fakeManager();
  const screen = createScreenLock(manager);
  screen.keepOn(true);
  screen.keepOn(false);
  await settle();
  expect(manager.active()).toBe(0);
});

it('odnawia blokadę po powrocie z tła', async () => {
  const manager = fakeManager();
  createScreenLock(manager).keepOn(true);
  await settle();
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  manager.locks[0]!.released = true;
  document.dispatchEvent(new Event('visibilitychange'));
  await settle();
  expect(manager.active()).toBe(0);
  visibility.mockReturnValue('visible');
  document.dispatchEvent(new Event('visibilitychange'));
  await settle();
  expect(manager.active()).toBe(1);
});

it('brak obsługi lub odmowa nie przerywa gry', async () => {
  createScreenLock(undefined).keepOn(true);
  const request = vi.fn(() => Promise.reject(new Error('słaba bateria')));
  const screen = createScreenLock({ request });
  screen.keepOn(true);
  await settle();
  screen.keepOn(true);
  await settle();
  expect(request).toHaveBeenCalledTimes(2);
});
