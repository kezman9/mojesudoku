import type { GameState, Settings } from '#game';
import type { Progress } from '#progress';
import type { StockContent } from '#puzzles';
import { createEntry, type Backend, type Entry } from './entry.ts';
import {
  isDailyRecords,
  isGame,
  isProgress,
  isSettings,
  isStock,
  type DailyRecords,
} from './validators.ts';

export interface AppStorage {
  /** Bieżąca zwykła gra albo `null`. */
  game: Entry<GameState | null>;
  daily: Entry<DailyRecords>;
  progress: Entry<Progress>;
  settings: Entry<Settings>;
  stock: Entry<StockContent>;
}

/** Wartości domyślne z modułów, z których `storage` bierze tylko typy. */
export interface Defaults {
  progress: Progress;
  settings: Settings;
}

/**
 * Wspólny przedrostek kluczy jest konieczny: strony jednego konta GitHub Pages dzielą `localStorage`.
 * Zmiana kształtu danych wymaga podniesienia wersji i migracji z testem.
 */
export function createStorage(backend: Backend, defaults: Defaults): AppStorage {
  const game = createEntry<GameState | null>(backend, {
    key: 'mojesudoku:game',
    version: 1,
    isValid: (data) => data === null || isGame(data),
    fallback: null,
  });
  return {
    game: { ...game, save: (value) => game.save(value && withoutHint(value)) },
    daily: dailyEntry(backend),
    progress: createEntry(backend, {
      key: 'mojesudoku:progress',
      version: 1,
      isValid: isProgress,
      fallback: defaults.progress,
    }),
    settings: createEntry(backend, {
      key: 'mojesudoku:settings',
      version: 2,
      migrations: { 1: (data) => ({ ...(data as object), hints: 'gradual' }) },
      isValid: isSettings,
      fallback: defaults.settings,
    }),
    stock: createEntry(backend, {
      key: 'mojesudoku:stock',
      version: 1,
      isValid: isStock,
      fallback: {},
    }),
  };
}

function dailyEntry(backend: Backend): Entry<DailyRecords> {
  const daily = createEntry(backend, {
    key: 'mojesudoku:daily',
    version: 1,
    isValid: isDailyRecords,
    fallback: {},
  });
  return {
    ...daily,
    save: (records) =>
      daily.save(
        Object.fromEntries(
          Object.entries(records).map(([day, record]) => [
            day,
            record.status === 'started' ? { ...record, game: withoutHint(record.game) } : record,
          ]),
        ),
      ),
  };
}

const withoutHint = (game: GameState): GameState => ({ ...game, hint: null });
