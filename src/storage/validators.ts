import type { Level } from '#engine';
import type { CellBefore, GameState, Settings } from '#game';
import type { LevelStats, Progress, Streak } from '#progress';
import type { StockContent } from '#puzzles';

type Check = (value: unknown) => boolean;

const LEVELS: Readonly<Record<Level, true>> = {
  easy: true,
  medium: true,
  hard: true,
  expert: true,
  master: true,
  extreme: true,
};

const isIntegerIn =
  (min: number, max: number): Check =>
  (value) =>
    Number.isInteger(value) && (value as number) >= min && (value as number) <= max;
const isCell = isIntegerIn(0, 80);
/** Bity 1–9. */
const isNotes: Check = (value) => isIntegerIn(0, 0b11_1111_1110)(value) && (value as number) % 2 === 0;
const isCount = isIntegerIn(0, Number.MAX_SAFE_INTEGER);
const isDuration: Check = (value) => Number.isFinite(value) && (value as number) >= 0;
const isBoolean: Check = (value) => typeof value === 'boolean';
const isDay: Check = (value) => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const isLevel: Check = (value) => typeof value === 'string' && Object.hasOwn(LEVELS, value);
const isOneOf =
  (...allowed: unknown[]): Check =>
  (value) =>
    allowed.includes(value);
const isArrayOf =
  (check: Check, length?: number): Check =>
  (value) =>
    Array.isArray(value) && (length === undefined || value.length === length) && value.every(check);

const isObject = (value: unknown): value is Record<string, unknown> =>
  typeof value === 'object' && value !== null && !Array.isArray(value);

/** Typ pilnuje, żeby każde pole miało swoje sprawdzenie. */
const isShape =
  <T>(checks: Readonly<Record<keyof T, Check>>) =>
  (value: unknown): value is T =>
    isObject(value) &&
    Object.entries<Check>(checks).every(([name, check]) => check(value[name]));

const isRecordOf =
  (isKey: Check, check: Check): Check =>
  (value) =>
    isObject(value) && Object.entries(value).every(([key, item]) => isKey(key) && check(item));

const isBoard = isArrayOf(isIntegerIn(0, 9), 81);

const hasGameShape = isShape<GameState>({
  level: isLevel,
  givens: isBoard,
  solution: isArrayOf(isIntegerIn(1, 9), 81),
  cells: isBoard,
  notes: isArrayOf(isNotes, 81),
  unscored: isArrayOf(isCell),
  mistakes: isCount,
  limitWaived: isBoolean,
  elapsedMs: isDuration,
  history: isArrayOf(
    isArrayOf(isShape<CellBefore>({ cell: isCell, value: isIntegerIn(0, 9), notes: isNotes })),
  ),
  // Wskazówki nie zapisujemy, bo zawsze można ją wyliczyć od nowa.
  hint: isOneOf(null),
});

export const isGame = (value: unknown): value is GameState =>
  hasGameShape(value) &&
  value.givens.every(
    (given, cell) =>
      given === 0 || (given === value.solution[cell] && given === value.cells[cell]),
  );

const hasProgressShape = isShape<Progress>({
  levels: isRecordOf(
    isLevel,
    isShape<LevelStats>({
      completed: isIntegerIn(1, Number.MAX_SAFE_INTEGER),
      bestMs: isDuration,
      totalMs: isDuration,
    }),
  ),
  streak: (value) =>
    value === null ||
    isShape<Streak>({ lastDay: isDay, length: isIntegerIn(1, Number.MAX_SAFE_INTEGER) })(value),
});
export const isProgress = (value: unknown): value is Progress => hasProgressShape(value);

export const isSettings = isShape<Settings>({
  theme: isOneOf('light', 'dark'),
  digitSize: isOneOf('large', 'larger', 'largest'),
  results: isOneOf('atEnd', 'always', 'never'),
  hints: isOneOf('gradual', 'direct'),
  dailyLevel: isLevel,
  sounds: isBoolean,
  animations: isBoolean,
  limitMistakes: isBoolean,
  digitFirst: isBoolean,
  hideUsedDigits: isBoolean,
  autoRemoveNotes: isBoolean,
  highlight: isBoolean,
  keepScreenOn: isBoolean,
});

export const isStock = (value: unknown): value is StockContent =>
  isRecordOf(isLevel, isArrayOf((item) => typeof item === 'string'))(value);

export interface CompletedDaily {
  status: 'completed';
  level: Level;
  elapsedMs: number;
  score: number;
}
export interface StartedDaily {
  status: 'started';
  game: GameState;
}
/** Wyzwania według dnia, na który były. Ukończone nie trzymają planszy, żeby nie zajmować miejsca. */
export type DailyRecords = Readonly<Record<string, StartedDaily | CompletedDaily>>;

const isStarted = isShape<StartedDaily>({ status: isOneOf('started'), game: isGame });
const isCompletedDaily = isShape<CompletedDaily>({
  status: isOneOf('completed'),
  level: isLevel,
  elapsedMs: isDuration,
  score: isCount,
});
export const isDailyRecords = (value: unknown): value is DailyRecords =>
  isRecordOf(isDay, (item) => isStarted(item) || isCompletedDaily(item))(value);
