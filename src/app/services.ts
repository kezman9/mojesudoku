import { registerSW } from 'virtual:pwa-register';
import { createRandom } from '#engine';
import { DEFAULT_SETTINGS } from '#game';
import { dayOf, EMPTY_PROGRESS, type Day } from '#progress';
import { createUpdates, type Updates } from '#platform';
import { createStock, startGeneratorWorker, type PuzzleStock } from '#puzzles';
import { createStorage, type AppStorage, type Backend } from '#storage';

/** Wszystko, czego aplikacja potrzebuje z zewnątrz. Testy podają własne wersje. */
export interface Services {
  storage: AppStorage;
  stock: PuzzleStock;
  updates: Updates;
  today: () => Day;
  /** Rosnący zegar w milisekundach, niezależny od zmian godziny. */
  clock: () => number;
}

export function createServices(backend: Backend): Services {
  const storage = createStorage(backend, { progress: EMPTY_PROGRESS, settings: DEFAULT_SETTINGS });
  return {
    storage,
    stock: createStock({
      storage: storage.stock,
      random: createRandom(crypto.randomUUID()),
      startWorker: startGeneratorWorker,
    }),
    updates: createUpdates(registerSW, navigator.serviceWorker, () => location.reload()),
    today: () => dayOf(new Date()),
    clock: () => Math.round(performance.now()),
  };
}
