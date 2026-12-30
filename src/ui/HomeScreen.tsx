import type { Level } from '#engine';
import { formatDays, LEVEL_NAMES } from './texts.ts';

interface HomeScreenProps {
  /** Poziom rozpoczętej gry albo `null`. */
  unfinished: Level | null;
  streak: number;
  onContinue: () => void;
  onNewGame: () => void;
}

export function HomeScreen({ unfinished, streak, onContinue, onNewGame }: HomeScreenProps) {
  return (
    <main className="menu">
      <h1>MojeSudoku</h1>
      {unfinished !== null && (
        <button type="button" className="button primary" onClick={onContinue}>
          Kontynuuj grę
          <small>{LEVEL_NAMES[unfinished]}</small>
        </button>
      )}
      <button
        type="button"
        className={unfinished === null ? 'button primary' : 'button'}
        onClick={onNewGame}
      >
        Nowa gra
      </button>
      {streak > 0 && (
        <p>
          Seria dni z sudoku: <strong>{formatDays(streak)}</strong>
        </p>
      )}
    </main>
  );
}
