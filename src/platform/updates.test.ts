import { beforeEach, expect, it, vi } from 'vitest';
import { createUpdates, type RegisterServiceWorker, type Updates } from './updates.ts';

const activate = vi.fn(async () => {});
const reload = vi.fn();
let container: EventTarget;
let worker: Parameters<RegisterServiceWorker>[0];
let updates: Updates;

beforeEach(() => {
  vi.clearAllMocks();
  container = new EventTarget();
  const register: RegisterServiceWorker = (options) => {
    worker = options;
    return activate;
  };
  updates = createUpdates(register, container, reload);
});

it('włącza nową wersję od razu, gdy wolno', () => {
  updates.allow(true);
  worker.onNeedRefresh();
  expect(activate).toHaveBeenCalledOnce();
  container.dispatchEvent(new Event('controllerchange'));
  expect(reload).toHaveBeenCalledOnce();
});

it('w trakcie gry czeka i wczytuje raz po powrocie', () => {
  updates.allow(true);
  updates.allow(false);
  worker.onNeedRefresh();
  expect(activate).not.toHaveBeenCalled();
  updates.allow(true);
  updates.allow(true);
  expect(activate).toHaveBeenCalledOnce();
});

it('nie przerywa gry zaczętej tuż po włączeniu nowej wersji', () => {
  updates.allow(true);
  worker.onNeedRefresh();
  updates.allow(false);
  container.dispatchEvent(new Event('controllerchange'));
  expect(reload).not.toHaveBeenCalled();
  updates.allow(true);
  expect(reload).toHaveBeenCalledOnce();
});

it('szuka nowej wersji po powrocie do aplikacji, także bez internetu', () => {
  const update = vi.fn(() => Promise.reject(new Error('offline')));
  worker.onRegisteredSW('sw.js', { update });
  const visibility = vi.spyOn(document, 'visibilityState', 'get').mockReturnValue('hidden');
  document.dispatchEvent(new Event('visibilitychange'));
  expect(update).not.toHaveBeenCalled();
  visibility.mockReturnValue('visible');
  document.dispatchEvent(new Event('visibilitychange'));
  expect(update).toHaveBeenCalledOnce();
});

it('pierwsza instalacja nie wczytuje strony ponownie', () => {
  updates.allow(true);
  container.dispatchEvent(new Event('controllerchange'));
  expect(reload).not.toHaveBeenCalled();
});
