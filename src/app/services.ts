import { registerSW } from 'virtual:pwa-register';
import { createRandom, type GeneratedPuzzle, type Level } from '#engine';
import { DEFAULT_SETTINGS } from '#game';
import { dayOf, EMPTY_PROGRESS, type Day } from '#progress';
import {
  createScreenLock,
  createSounds,
  createUpdates,
  type ScreenLock,
  type Sounds,
  type Updates,
} from '#platform';
import { createStock, dailyPuzzle, startGeneratorWorker, type PuzzleStock } from '#puzzles';
import { createStorage, type AppStorage, type Backend } from '#storage';

/** Wszystko, czego aplikacja potrzebuje z zewnątrz. Testy podają własne wersje. */
export interface Services {
  storage: AppStorage;
  stock: PuzzleStock;
  dailyPuzzle: (day: Day, level: Level) => GeneratedPuzzle;
  updates: Updates;
  sounds: Sounds;
  screenLock: ScreenLock;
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
    dailyPuzzle,
    updates: createUpdates(registerSW, navigator.serviceWorker, () => location.reload()),
    sounds: createSounds(() => new AudioContext()),
    // Starsze przeglądarki nie mają tej funkcji, choć typy mówią inaczej.
    screenLock: createScreenLock(navigator.wakeLock as WakeLock | undefined),
    today: () => dayOf(new Date()),
    clock: () => Math.round(performance.now()),
  };
}
