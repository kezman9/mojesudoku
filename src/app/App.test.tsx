import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board, Digit, Level } from '#engine';
import { DEFAULT_SETTINGS } from '#game';
import { EMPTY_PROGRESS } from '#progress';
import { createStorage } from '#storage';
import { App } from './App.tsx';
import type { Services } from './services.ts';

const board = (text: string): Board => Array.from(text, Number) as unknown as Board;
const SOLUTION = board(
  '534678912672195348198342567859761423426853791713924856961537284287419635345286179',
);
/** Do końca brakuje dwóch pól: 2 (czwórka) i 3 (szóstka). */
const PUZZLE: Board = SOLUTION.map((digit, cell) => (cell === 2 || cell === 3 ? 0 : digit));

let now = 0;
let visibility: DocumentVisibilityState = 'visible';
const storage = createStorage(localStorage, {
  progress: EMPTY_PROGRESS,
  settings: DEFAULT_SETTINGS,
});
const stock = {
  take: vi.fn((level) => ({ level, puzzle: PUZZLE, solution: SOLUTION })),
  refill: vi.fn(),
  stop: vi.fn(),
};
const dailyPuzzle = vi.fn((_day: string, level: Level) => ({
  level,
  puzzle: PUZZLE,
  solution: SOLUTION,
}));
const updates = { allow: vi.fn() };
const sounds = { play: vi.fn() };
const screenLock = { keepOn: vi.fn() };
let today = '2026-05-04';
const services: Services = {
  storage,
  stock,
  dailyPuzzle,
  updates,
  sounds,
  screenLock,
  today: () => today,
  clock: () => now,
};

beforeEach(() => {
  localStorage.clear();
  vi.clearAllMocks();
  today = '2026-05-04';
  now = 0;
  visibility = 'visible';
  vi.spyOn(document, 'visibilityState', 'get').mockImplementation(() => visibility);
});
afterEach(cleanup);

const open = () => render(<App services={services} />);
/** Zamyka i ponownie otwiera aplikację. */
const reopen = (): void => {
  cleanup();
  open();
};
const press = (name: string | RegExp): boolean =>
  fireEvent.click(screen.getByRole('button', { name }));
const cell = (index: number): HTMLElement =>
  within(screen.getByRole('group', { name: 'Plansza' })).getAllByRole('button')[index]!;
const enter = (index: number, digit: Digit): void => {
  fireEvent.click(cell(index));
  press(String(digit));
};
const startGame = (level = 'Średni'): void => {
  press('Nowa gra');
  press(level);
};
const setVisibility = (state: DocumentVisibilityState): void => {
  visibility = state;
  act(() => void document.dispatchEvent(new Event('visibilitychange')));
};

it('otwiera się na ekranie głównym i uzupełnia zapas plansz', () => {
  open();
  expect(screen.getByRole('heading', { name: 'MojeSudoku' })).toBeDefined();
  expect(screen.queryByRole('button', { name: /Kontynuuj/ })).toBeNull();
  expect(stock.refill).toHaveBeenCalled();
});

it('prowadzi od wyboru poziomu do podsumowania i zapisuje wynik', () => {
  open();
  startGame();
  expect(stock.take).toHaveBeenLastCalledWith('medium');
  now = 65_000;
  enter(2, 4);
  enter(3, 6);
  expect(screen.getByRole('heading', { name: 'Gratulacje!' })).toBeDefined();
  expect(screen.getByText('1:05')).toBeDefined();
  expect(screen.getByText('1 dzień')).toBeDefined();
  expect(storage.game.load()).toBeNull();
  expect(storage.progress.load()).toEqual({
    levels: { medium: { completed: 1, bestMs: 65_000, totalMs: 65_000 } },
    streak: { lastDay: '2026-05-04', length: 1 },
  });
  press('Ekran główny');
  expect(screen.queryByRole('button', { name: /Kontynuuj/ })).toBeNull();
});

describe('zapis', () => {
  it('po ponownym otwarciu wraca do tej samej planszy, z cofaniem', () => {
    open();
    startGame();
    enter(2, 6);
    reopen();
    press(/Kontynuuj/);
    expect(cell(2).textContent).toBe('6');
    press('Cofnij');
    expect(cell(2).textContent).toBe('');
  });

  it('nowa gra przy rozpoczętej wymaga potwierdzenia', () => {
    open();
    startGame();
    enter(2, 6);
    press('Ekran główny');
    startGame('Trudny');
    press('Zostaw rozpoczętą');
    press(/Kontynuuj/);
    expect(cell(2).textContent).toBe('6');
    press('Ekran główny');
    startGame('Trudny');
    press('Zacznij nową');
    expect(screen.getByRole('heading', { name: 'Trudny' })).toBeDefined();
    expect(cell(2).textContent).toBe('');
  });
});

describe('kończenie gry', () => {
  it('wymaga potwierdzenia, a potem usuwa grę bez śladu w statystykach', () => {
    open();
    startGame();
    enter(2, 6);
    press('Zakończ');
    fireEvent.keyDown(document.body, { key: '4' });
    press('Graj dalej');
    expect(cell(2).textContent).toBe('6');
    now = 5000;
    press('Zakończ');
    press('Zakończ grę');
    expect(screen.getByRole('heading', { name: 'MojeSudoku' })).toBeDefined();
    expect(screen.queryByRole('button', { name: /Kontynuuj/ })).toBeNull();
    expect(storage.game.load()).toBeNull();
    expect(storage.progress.load()).toEqual(EMPTY_PROGRESS);
    // Następna gra nie pyta już o porzuconą.
    startGame('Trudny');
    expect(screen.getByRole('heading', { name: 'Trudny' })).toBeDefined();
  });

  it('wyzwanie można potem zacząć od nowa, a zwykła gra zostaje', () => {
    open();
    startGame();
    press('Ekran główny');
    press(/Codzienne wyzwanie/);
    enter(2, 6);
    now = 5000;
    press('Zakończ');
    press('Zakończ grę');
    expect(storage.daily.load()).toEqual({});
    expect(storage.game.load()).not.toBeNull();
    press(/Codzienne wyzwanie/);
    expect(cell(2).textContent).toBe('');
  });
});

describe('czas', () => {
  const elapsed = (): number => storage.game.load()!.elapsedMs;

  it('stoi w tle i poza ekranem gry, a przy ukryciu się zapisuje', () => {
    open();
    startGame();
    now = 1000;
    setVisibility('hidden');
    expect(elapsed()).toBe(1000);
    now = 50_000;
    setVisibility('visible');
    now = 52_000;
    press('Ekran główny');
    expect(elapsed()).toBe(3000);
    now = 90_000;
    press(/Kontynuuj/);
    now = 91_000;
    enter(2, 4);
    expect(elapsed()).toBe(4000);
  });
});

it('pozwala wczytać nową wersję tylko na ekranie głównym', () => {
  open();
  expect(updates.allow).toHaveBeenLastCalledWith(true);
  press('Nowa gra');
  expect(updates.allow).toHaveBeenLastCalledWith(false);
  press('Średni');
  expect(updates.allow).toHaveBeenLastCalledWith(false);
  press('Ekran główny');
  expect(updates.allow).toHaveBeenLastCalledWith(true);
});

describe('codzienne wyzwanie', () => {
  const finish = (): void => {
    enter(2, 4);
    enter(3, 6);
  };

  it('ma poziom z ustawień, a rozpoczęte zachowuje swój', () => {
    open();
    press(/Codzienne wyzwanie/);
    expect(dailyPuzzle).toHaveBeenLastCalledWith('2026-05-04', 'medium');
    enter(2, 6);
    storage.settings.save({ ...DEFAULT_SETTINGS, dailyLevel: 'extreme' });
    reopen();
    press(/Codzienne wyzwanie.*Średni, rozpoczęte/);
    expect(cell(2).textContent).toBe('6');
    expect(dailyPuzzle).toHaveBeenCalledOnce();
  });

  it('nie narusza rozpoczętej zwykłej gry', () => {
    open();
    startGame('Trudny');
    enter(2, 6);
    press('Ekran główny');
    press(/Codzienne wyzwanie/);
    expect(cell(2).textContent).toBe('');
    finish();
    press('Ekran główny');
    press(/Kontynuuj/);
    expect(screen.getByRole('heading', { name: 'Trudny' })).toBeDefined();
    expect(cell(2).textContent).toBe('6');
  });

  it('nadrobione z kalendarza liczy się do dnia ukończenia', () => {
    open();
    press('Kalendarz');
    press('2 maja');
    press('Zagraj');
    expect(dailyPuzzle).toHaveBeenLastCalledWith('2026-05-02', 'medium');
    now = 5000;
    finish();
    expect(screen.getByText('2 maja')).toBeDefined();
    expect(storage.progress.load().streak).toEqual({ lastDay: '2026-05-04', length: 1 });
    expect(storage.daily.load()).toEqual({
      '2026-05-02': { status: 'completed', level: 'medium', elapsedMs: 5000, score: 180 },
    });
    press('Ekran główny');
    press('Kalendarz');
    press('2 maja, ukończone');
    expect(screen.getByText(/0:05 · 180 pkt/)).toBeDefined();
    expect(screen.queryByRole('button', { name: 'Zagraj' })).toBeNull();
  });

  it('po powrocie z tła następnego dnia proponuje nowe', () => {
    open();
    press(/Codzienne wyzwanie/);
    finish();
    press('Ekran główny');
    expect(screen.getByRole('button', { name: /wyzwanie.*ukończone/ })).toBeDefined();
    today = '2026-05-05';
    setVisibility('visible');
    expect(screen.queryByRole('button', { name: /wyzwanie.*ukończone/ })).toBeNull();
  });
});

describe('ustawienia', () => {
  it('działają od razu i po ponownym otwarciu', () => {
    open();
    press('Ustawienia');
    press('Ciemny');
    fireEvent.click(screen.getByRole('switch', { name: 'Animacje' }));
    expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', animations: 'off' });
    reopen();
    expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', animations: 'off' });
  });

  it('dźwięki odpowiadają ruchom, chyba że są wyłączone', () => {
    open();
    startGame();
    enter(2, 6);
    expect(sounds.play).toHaveBeenLastCalledWith('mistake');
    enter(2, 4);
    expect(sounds.play).toHaveBeenLastCalledWith('unit');
    enter(3, 6);
    expect(sounds.play).toHaveBeenLastCalledWith('completed');
    storage.settings.save({ ...DEFAULT_SETTINGS, sounds: false });
    sounds.play.mockClear();
    reopen();
    startGame();
    enter(2, 6);
    expect(sounds.play).not.toHaveBeenCalled();
  });

  it('ekran nie gaśnie tylko podczas gry i gdy tak ustawiono', () => {
    open();
    expect(screenLock.keepOn).toHaveBeenLastCalledWith(false);
    startGame();
    expect(screenLock.keepOn).toHaveBeenLastCalledWith(true);
    press('Ekran główny');
    expect(screenLock.keepOn).toHaveBeenLastCalledWith(false);
    storage.settings.save({ ...DEFAULT_SETTINGS, keepScreenOn: false });
    reopen();
    press(/Kontynuuj/);
    expect(screenLock.keepOn).toHaveBeenLastCalledWith(false);
  });
});

it('stosuje zapisany motyw i rozmiar cyfr', () => {
  storage.settings.save({ ...DEFAULT_SETTINGS, theme: 'dark', digitSize: 'largest' });
  open();
  expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', digitSize: 'largest' });
});
