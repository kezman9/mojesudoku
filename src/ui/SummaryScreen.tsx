import { scoreOf, type GameState, type Settings } from '#game';
import { formatDays, formatTime, LEVEL_NAMES } from './texts.ts';

interface SummaryScreenProps {
  game: GameState;
  results: Settings['results'];
  streak: number;
  onNewGame: () => void;
  onHome: () => void;
}

export function SummaryScreen({ game, results, streak, onNewGame, onHome }: SummaryScreenProps) {
  return (
    <main className="menu">
      <h1>Gratulacje!</h1>
      <p>Sudoku rozwiązane.</p>
      <dl className="results">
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
