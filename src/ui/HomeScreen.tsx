import type { Level } from '#engine';
import { CALENDAR_ICON, HOME_ICON, SETTINGS_ICON, STATISTICS_ICON } from './icons.tsx';
import { formatDays, LEVEL_NAMES } from './texts.ts';

interface HomeScreenProps {
  /** Poziom rozpoczętej gry albo `null`. */
  unfinished: Level | null;
  /** Dzisiejsze wyzwanie. */
  challenge: { status: 'new' | 'started' | 'completed'; level: Level };
  streak: number;
  onContinue: () => void;
  onNewGame: () => void;
  onChallenge: () => void;
  onCalendar: () => void;
  onStatistics: () => void;
  onSettings: () => void;
}

const CHALLENGE_STATUS = { new: '', started: ', rozpoczęte', completed: ', ukończone ✓' } as const;

export function HomeScreen(props: HomeScreenProps) {
  const { unfinished, challenge, streak } = props;
  return (
    <main className="menu home">
      <a
        className="icon-button polana-link"
        href="https://kezman9.github.io/"
        aria-label="Wróć do Polany"
        title="Wróć do Polany"
      >
        {HOME_ICON}
      </a>
      <h1>MojeSudoku</h1>
      {unfinished !== null && (
        <button type="button" className="button primary" onClick={props.onContinue}>
          Kontynuuj grę
          <small>{LEVEL_NAMES[unfinished]}</small>
        </button>
      )}
      <button
        type="button"
        className={unfinished === null ? 'button primary' : 'button'}
        onClick={props.onNewGame}
      >
        Nowa gra
      </button>
      <button type="button" className="button" onClick={props.onChallenge}>
        Codzienne wyzwanie
        <small>{LEVEL_NAMES[challenge.level] + CHALLENGE_STATUS[challenge.status]}</small>
      </button>
      {streak > 0 && (
        <p>
          Seria dni z sudoku: <strong>{formatDays(streak)}</strong>
        </p>
      )}
      <nav className="shortcuts">
        <button type="button" className="tool" onClick={props.onCalendar}>
          {CALENDAR_ICON}
          Kalendarz
        </button>
        <button type="button" className="tool" onClick={props.onStatistics}>
          {STATISTICS_ICON}
          Statystyki
        </button>
        <button type="button" className="tool" onClick={props.onSettings}>
          {SETTINGS_ICON}
          Ustawienia
        </button>
      </nav>
    </main>
  );
}
