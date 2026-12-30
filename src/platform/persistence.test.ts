import { expect, it, vi } from 'vitest';
import { requestPersistentStorage } from './persistence.ts';

const manager = (persisted: boolean, granted: boolean) => ({
  persisted: vi.fn(async () => persisted),
  persist: vi.fn(async () => granted),
});

it('prosi o trwały zapis i zwraca decyzję przeglądarki', async () => {
  expect(await requestPersistentStorage(manager(false, true))).toBe(true);
  expect(await requestPersistentStorage(manager(false, false))).toBe(false);
});

it('nie prosi ponownie, gdy zapis jest już trwały', async () => {
  const storage = manager(true, false);
  expect(await requestPersistentStorage(storage)).toBe(true);
  expect(storage.persist).not.toHaveBeenCalled();
});

it('brak obsługi lub błąd nie przerywa startu', async () => {
  expect(await requestPersistentStorage(undefined)).toBe(false);
  const broken = { ...manager(false, false), persist: () => Promise.reject(new Error('nie')) };
  expect(await requestPersistentStorage(broken)).toBe(false);
});
