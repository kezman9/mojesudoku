import { scoreOf, type GameState, type Settings } from '#game';
import type { Day } from '#progress';
import { formatDay, formatDays, formatTime, LEVEL_NAMES } from './texts.ts';

interface SummaryScreenProps {
  game: GameState;
  /** Dzień, na który było wyzwanie, albo `null` po zwykłej grze. */
  challenge: Day | null;
  results: Settings['results'];
  streak: number;
  onNewGame: () => void;
  onHome: () => void;
}

export function SummaryScreen(props: SummaryScreenProps) {
  const { game, challenge, results, streak, onNewGame, onHome } = props;
  return (
    <main className="menu">
      <h1 className="celebration">Gratulacje!</h1>
      <p>Sudoku rozwiązane.</p>
      <dl className="results">
        {challenge !== null && (
          <>
            <dt>Wyzwanie</dt>
            <dd>{formatDay(challenge)}</dd>
          </>
        )}
        <dt>Poziom</dt>
        <dd>{LEVEL_NAMES[game.level]}</dd>
        {results !== 'never' && (
          <>
            <dt>Czas</dt>
            <dd>{formatTime(game.elapsedMs)}</dd>
            <dt>Punkty</dt>
            <dd>{scoreOf(game)}</dd>
          </>
        )}
        <dt>Seria dni</dt>
        <dd>{formatDays(streak)}</dd>
      </dl>
      <button type="button" className="button primary" onClick={onNewGame}>
        Nowa gra
      </button>
      <button type="button" className="button" onClick={onHome}>
        Ekran główny
      </button>
    </main>
  );
}
