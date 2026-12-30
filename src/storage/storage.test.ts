import { beforeEach, describe, expect, it } from 'vitest';
import type { GameState, Settings } from '#game';
import type { Progress } from '#progress';
import { createStorage } from './storage.ts';
import type { DailyRecords } from './validators.ts';

const digits = (text: string): number[] => Array.from(text, Number);

const GAME = {
  level: 'easy',
  givens: digits('530070000600195000098000060800060003400803001700020006060000280000419005000080079'),
  solution: digits(
    '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
  ),
  cells: digits('534070000600195000098000060800060003400803001700020006060000280000419005000080079'),
  notes: digits('0'.repeat(80)).concat(0).map((_, cell) => (cell === 3 ? 0b0100_0100 : 0)),
  unscored: [2],
  mistakes: 1,
  limitWaived: false,
  elapsedMs: 1234.5,
  history: [[{ cell: 2, value: 0, notes: 0b10 }]],
  hint: null,
} as unknown as GameState;

const SETTINGS: Settings = {
  theme: 'light',
  digitSize: 'larger',
  results: 'atEnd',
  hints: 'gradual',
  dailyLevel: 'medium',
  sounds: true,
  animations: true,
  limitMistakes: false,
  digitFirst: false,
  hideUsedDigits: true,
  autoRemoveNotes: true,
  highlight: true,
  keepScreenOn: true,
};
const NO_PROGRESS: Progress = { levels: {}, streak: null };
const PROGRESS: Progress = {
  levels: { easy: { completed: 2, bestMs: 10, totalMs: 30 } },
  streak: { lastDay: '2026-05-04', length: 3 },
};
const DAILY: DailyRecords = {
  '2026-05-03': { status: 'completed', level: 'hard', elapsedMs: 100, score: 400 },
  '2026-05-04': { status: 'started', game: GAME },
};

const storage = createStorage(localStorage, { progress: NO_PROGRESS, settings: SETTINGS });

beforeEach(() => localStorage.clear());

it('na nowym urządzeniu daje wartości domyślne', () => {
  expect(storage.game.load()).toBeNull();
  expect(storage.daily.load()).toEqual({});
  expect(storage.progress.load()).toEqual(NO_PROGRESS);
  expect(storage.settings.load()).toEqual(SETTINGS);
  expect(storage.stock.load()).toEqual({});
});

it('odtwarza wszystko, co zapisano', () => {
  const dark: Settings = { ...SETTINGS, theme: 'dark', dailyLevel: 'extreme' };
  storage.game.save(GAME);
  storage.daily.save(DAILY);
  storage.progress.save(PROGRESS);
  storage.settings.save(dark);
  storage.stock.save({ easy: ['x'] });

  expect(storage.game.load()).toEqual(GAME);
  expect(storage.daily.load()).toEqual(DAILY);
  expect(storage.progress.load()).toEqual(PROGRESS);
  expect(storage.settings.load()).toEqual(dark);
  expect(storage.stock.load()).toEqual({ easy: ['x'] });
  expect(Object.keys(localStorage).every((key) => key.startsWith('mojesudoku:'))).toBe(true);
});

it('usuwa ukończoną grę i nie zapisuje wskazówki', () => {
  storage.game.save({ ...GAME, hint: { kind: 'mistake', cell: 2 } });
  expect(storage.game.load()).toEqual(GAME);
  storage.game.save(null);
  expect(storage.game.load()).toBeNull();
});

it('ustawienia z wersji 1 zachowują wybory i dostają wskazówki stopniowe', () => {
  const chosen: Settings = { ...SETTINGS, theme: 'dark', sounds: false };
  // JSON pomija pola bez wartości, więc zapis wygląda tak jak w wersji 1.
  const data = { ...chosen, hints: undefined };
  localStorage.setItem('mojesudoku:settings', JSON.stringify({ version: 1, data }));
  expect(storage.settings.load()).toEqual(chosen);
});

it('uszkodzony wpis nie narusza pozostałych', () => {
  storage.progress.save(PROGRESS);
  localStorage.setItem('mojesudoku:game', '{"version":1,"data":{"level"');
  expect(storage.game.load()).toBeNull();
  expect(storage.progress.load()).toEqual(PROGRESS);
});

describe('odrzuca dane o złym kształcie', () => {
  const cells = GAME.cells;
  it.each<[string, object]>([
    ['nieznany poziom', { level: 'łatwy' }],
    ['za krótka plansza', { cells: cells.slice(1) }],
    ['cyfra spoza zakresu', { cells: [...cells.slice(0, 80), 10] }],
    ['zmieniona cyfra startowa', { cells: [1, ...cells.slice(1)] }],
    ['cyfra startowa niezgodna z rozwiązaniem', { givens: [1, ...GAME.givens.slice(1)] }],
    ['notatki spoza zakresu', { notes: GAME.notes.map(() => 1) }],
    ['ujemny czas', { elapsedMs: -1 }],
    ['zły ruch w historii', { history: [[{ cell: 81, value: 0, notes: 0 }]] }],
    ['brakujące pole', { mistakes: undefined }],
  ])('gra: %s', (_name, change) => {
    storage.game.save({ ...GAME, ...change } as GameState);
    expect(storage.game.load()).toBeNull();
  });

  it('pozostałe wpisy', () => {
    storage.daily.save({ 'wczoraj': DAILY['2026-05-03']! });
    expect(storage.daily.load()).toEqual({});
    storage.progress.save({ ...PROGRESS, streak: { lastDay: '2026-05-04', length: 0 } });
    expect(storage.progress.load()).toEqual(NO_PROGRESS);
    storage.settings.save({ ...SETTINGS, theme: 'neon' } as unknown as Settings);
    expect(storage.settings.load()).toEqual(SETTINGS);
    storage.stock.save({ easy: [7] } as never);
    expect(storage.stock.load()).toEqual({});
  });
});
