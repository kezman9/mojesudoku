import {
  digitsIn,
  DIGITS,
  maskOf,
  PEERS,
  stepsToNextDigit,
  UNITS,
  type CellIndex,
  type Digit,
  type Level,
} from '#engine';
import type { GameRules } from './reducer.ts';
import type { GameState, Hint } from './state.ts';

export const isGiven = (state: GameState, cell: CellIndex): boolean => state.givens[cell] !== 0;

/** Czy w polu jest cyfra niezgodna z rozwiązaniem. */
export const isWrong = (state: GameState, cell: CellIndex): boolean =>
  state.cells[cell] !== 0 && state.cells[cell] !== state.solution[cell];

const isCorrect = (state: GameState, cell: CellIndex): boolean =>
  state.cells[cell] === state.solution[cell];

export const isCompleted = (state: GameState): boolean =>
  state.cells.every((_, cell) => isCorrect(state, cell));

/** Czy gra czeka na decyzję po wyczerpaniu limitu błędów. */
export const isLimitReached = (state: GameState, rules: GameRules): boolean =>
  rules.mistakeLimit !== null && !state.limitWaived && state.mistakes >= rules.mistakeLimit;

export const notesOf = (state: GameState, cell: CellIndex): Digit[] =>
  digitsIn(state.notes[cell]!);

/** Pola w tym samym rzędzie, kolumnie lub bloku. */
export const isPeer = (a: CellIndex, b: CellIndex): boolean => PEERS[a]!.includes(b);

/** Pola z cyfrą, która powtarza się w rzędzie, kolumnie lub bloku. */
export const duplicates = ({ cells }: GameState): Set<CellIndex> =>
  new Set(
    cells.flatMap((value, cell) =>
      value !== 0 && PEERS[cell]!.some((peer) => cells[peer] === value) ? [cell] : [],
    ),
  );

/** Cyfry, które są już poprawnie wpisane 9 razy. Błędne wpisy się nie liczą. */
export const usedUpDigits = (state: GameState): Digit[] =>
  DIGITS.filter(
    (digit) =>
      state.cells.filter((value, cell) => value === digit && isCorrect(state, cell)).length === 9,
  );

/** Punkty za jedno pole. Ukończony rząd, kolumna lub blok daje dwa razy tyle. */
export const BASE_POINTS: Readonly<Record<Level, number>> = {
  easy: 10,
  medium: 15,
  hard: 20,
  expert: 30,
  master: 40,
  extreme: 50,
};

/** Punkty wynikają z tego, co jest teraz na planszy, więc cofanie i ponawianie ruchów ich nie mnoży. */
export function scoreOf(state: GameState): number {
  const cells = state.cells.filter(
    (_, cell) => !isGiven(state, cell) && isCorrect(state, cell) && !state.unscored.includes(cell),
  ).length;
  const units = UNITS.filter(
    (unit) =>
      unit.cells.every((cell) => isCorrect(state, cell)) &&
      unit.cells.some((cell) => !isGiven(state, cell)),
  ).length;
  return (cells + 2 * units) * BASE_POINTS[state.level];
}

/** Najpierw błąd, a na poprawnej planszy rozumowanie do najbliższej cyfry. */
export function findHint(state: GameState): Hint | null {
  const wrong = state.cells.findIndex((_, cell) => isWrong(state, cell));
  if (wrong !== -1) return { kind: 'mistake', cell: wrong };
  const steps = stepsToNextDigit(state.cells);
  const placement = steps?.at(-1)?.placements[0];
  if (!steps || !placement) return null;
  return { kind: 'steps', steps, placement };
}

export const hasNote = (state: GameState, cell: CellIndex, digit: Digit): boolean =>
  (state.notes[cell]! & maskOf(digit)) !== 0;
