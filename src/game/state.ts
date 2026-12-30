import type {
  Board,
  CellIndex,
  CellValue,
  DigitMask,
  GeneratedPuzzle,
  Level,
  Placement,
  Step,
} from '#engine';

/** Zawartość pola sprzed ruchu. */
export interface CellBefore {
  cell: CellIndex;
  value: CellValue;
  notes: DigitMask;
}

export type Hint =
  /** Błędna cyfra gracza, od której trzeba zacząć. */
  | { kind: 'mistake'; cell: CellIndex }
  /** Rozumowanie, którego ostatni krok wpisuje cyfrę. */
  | { kind: 'steps'; steps: readonly Step[]; placement: Placement };

/** Cały stan rozgrywki, gotowy do zapisania jako JSON. Punkty i podświetlenia są z niego wyliczane. */
export interface GameState {
  level: Level;
  /** Cyfry startowe. */
  givens: Board;
  solution: Board;
  cells: Board;
  notes: readonly DigitMask[];
  /** Pola po błędzie lub wskazówce. Nie dają punktów, także po cofnięciu ruchu. */
  unscored: readonly CellIndex[];
  mistakes: number;
  /** Gracz przekroczył limit błędów i zdecydował się grać dalej bez niego. */
  limitWaived: boolean;
  elapsedMs: number;
  /** Zmiany kolejnych ruchów, od najstarszego. */
  history: readonly (readonly CellBefore[])[];
  hint: Hint | null;
}

export const createGame = ({ level, puzzle, solution }: GeneratedPuzzle): GameState => ({
  level,
  givens: puzzle,
  solution,
  cells: puzzle,
  notes: puzzle.map(() => 0),
  unscored: [],
  mistakes: 0,
  limitWaived: false,
  elapsedMs: 0,
  history: [],
  hint: null,
});
