import { act, cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board, Digit } from '#engine';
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
const updates = { allow: vi.fn() };
const services: Services = {
  storage,
  stock,
  updates,
  today: () => '2026-05-04',
  clock: () => now,
};

beforeEach(() => {
  localStorage.clear();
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

it('stosuje zapisany motyw i rozmiar cyfr', () => {
  storage.settings.save({ ...DEFAULT_SETTINGS, theme: 'dark', digitSize: 'largest' });
  open();
  expect(document.documentElement.dataset).toMatchObject({ theme: 'dark', digitSize: 'largest' });
});
