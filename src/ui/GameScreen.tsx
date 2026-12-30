import { useEffect, useState } from 'react';
import type { CellIndex, Digit } from '#engine';
import {
  isGiven,
  isLimitReached,
  isWrong,
  MISTAKE_LIMIT,
  notesOf,
  rulesOf,
  scoreOf,
  usedUpDigits,
  type GameAction,
  type GameState,
  type Hint,
  type Settings,
} from '#game';
import { Board } from './Board.tsx';
import { Dialog } from './Dialog.tsx';
import { DIGITS } from './digits.ts';
import { HintPanel } from './HintPanel.tsx';
import { BACK_ICON, ERASE_ICON, HINT_ICON, NOTES_ICON, UNDO_ICON } from './icons.tsx';
import { formatTime, LEVEL_NAMES } from './texts.ts';

interface GameScreenProps {
  game: GameState;
  settings: Settings;
  onAction: (action: GameAction) => void;
  onExit: () => void;
}

const CENTER: CellIndex = 40;

export function GameScreen({ game, settings, onAction, onExit }: GameScreenProps) {
  const [chosenCell, setChosenCell] = useState<CellIndex | null>(null);
  const [notesMode, setNotesMode] = useState(false);
  /** Cyfra wybrana w trybie „najpierw cyfra, potem pole”. */
  const [chosenDigit, setChosenDigit] = useState<Digit | null>(null);
  // Strona dotyczy konkretnej wskazówki, więc nowa zaczyna się od pierwszej.
  const [pageOf, setPageOf] = useState<{ hint: Hint; page: number } | null>(null);

  const { hint } = game;
  const page = hint !== null && pageOf?.hint === hint ? pageOf.page : 0;
  const isStopped = isLimitReached(game, rulesOf(settings));
  const usedUp = usedUpDigits(game);
  const activeDigit =
    settings.digitFirst && chosenDigit !== null && !usedUp.includes(chosenDigit)
      ? chosenDigit
      : null;
  const selected =
    hint === null ? chosenCell : hint.kind === 'mistake' ? hint.cell : hintTarget(hint, page);

  const enter = (cell: CellIndex, digit: Digit): void =>
    onAction({ type: notesMode ? 'toggleNote' : 'placeDigit', cell, digit });

  const selectCell = (cell: CellIndex): void => {
    onAction({ type: 'dismissHint' });
    setChosenCell(cell);
    // Pełne pole tylko się wybiera, żeby przypadkowe dotknięcie nie zastąpiło dobrej cyfry.
    const canEnter = !isGiven(game, cell) && (game.cells[cell] === 0 || isWrong(game, cell));
    if (activeDigit !== null && canEnter) enter(cell, activeDigit);
  };

  const pressDigit = (digit: Digit): void => {
    if (settings.digitFirst) setChosenDigit(digit === activeDigit ? null : digit);
    else if (chosenCell !== null) enter(chosenCell, digit);
  };

  const erase = (): void => {
    if (chosenCell !== null) onAction({ type: 'erase', cell: chosenCell });
  };

  const requestHint = (): void => {
    // Po zastosowaniu wskazówki wybrane zostaje pole, którego dotyczyła.
    if (hint !== null) setChosenCell(hint.kind === 'mistake' ? hint.cell : hint.placement.cell);
    onAction({ type: 'hint' });
  };

  const handleKey = (event: KeyboardEvent): void => {
    if (isStopped || event.altKey || event.metaKey) return;
    const key = event.key.toLowerCase();
    if (event.ctrlKey) {
      if (key !== 'z') return;
      onAction({ type: 'undo' });
    } else if (event.key in ARROWS) {
      selectCell(moveBy(selected, ARROWS[event.key]!));
    } else if (/^[1-9]$/.test(key)) {
      if (hint === null) pressDigit(Number(key) as Digit);
    } else if (key === 'delete' || key === 'backspace') {
      erase();
    } else if (key === 'n') {
      setNotesMode(!notesMode);
    } else if (key === 'h') {
      requestHint();
    } else if (key === 'escape') {
      onAction({ type: 'dismissHint' });
    } else {
      return;
    }
    event.preventDefault();
  };

  useEffect(() => {
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  });

  const selectedNotes = chosenCell !== null && game.cells[chosenCell] === 0 ? notesOf(game, chosenCell) : [];
  const highlightedDigit = activeDigit ?? (selected === null ? 0 : game.cells[selected]!);

  return (
    <main className="game">
      <header className="game-header">
        <button type="button" className="icon-button" onClick={onExit} aria-label="Ekran główny">
          {BACK_ICON}
        </button>
        <h1>{LEVEL_NAMES[game.level]}</h1>
        <p className="status">
          {settings.limitMistakes && !game.limitWaived && (
            <span>{`Błędy: ${game.mistakes} z ${MISTAKE_LIMIT}`}</span>
          )}
          {settings.results === 'always' && (
            <span>{`${formatTime(game.elapsedMs)} · ${scoreOf(game)} pkt`}</span>
          )}
        </p>
      </header>

      <Board
        game={game}
        selected={selected}
        highlightedDigit={settings.highlight ? highlightedDigit : 0}
        highlightArea={settings.highlight}
        hintStep={hint?.kind === 'steps' ? hint.steps[page]! : null}
        onSelect={selectCell}
      />

      <div className="tools">
        <button
          type="button"
          className="tool"
          disabled={game.history.length === 0}
          onClick={() => onAction({ type: 'undo' })}
        >
          {UNDO_ICON}
          Cofnij
        </button>
        <button type="button" className="tool" onClick={erase}>
          {ERASE_ICON}
          Wymaż
        </button>
        <button
          type="button"
          className="tool"
          aria-pressed={notesMode}
          onClick={() => setNotesMode(!notesMode)}
        >
          {NOTES_ICON}
          Notatki
        </button>
        <button type="button" className="tool" onClick={requestHint}>
          {HINT_ICON}
          Wskazówka
        </button>
      </div>

      {hint !== null ? (
        <HintPanel
          hint={hint}
          page={page}
          onNextPage={() => setPageOf({ hint, page: page + 1 })}
          onApply={requestHint}
          onClose={() => onAction({ type: 'dismissHint' })}
        />
      ) : (
        <div className="keypad">
          <p className="strip">
            {selectedNotes.length > 0 ? (
              <>
                Notatki: <strong>{selectedNotes.join(' ')}</strong>
              </>
            ) : notesMode ? (
              'Piszesz notatki'
            ) : settings.digitFirst && activeDigit === null ? (
              'Wybierz cyfrę, a potem pola'
            ) : !settings.digitFirst && chosenCell === null ? (
              'Dotknij pola, a potem cyfry'
            ) : null}
          </p>
          <div className={notesMode ? 'digits notes-mode' : 'digits'}>
            {DIGITS.map((digit) => (
              <button
                key={digit}
                type="button"
                className="digit"
                // Zostawia puste miejsce, żeby pozostałe cyfry się nie przesuwały.
                hidden={settings.hideUsedDigits && usedUp.includes(digit)}
                aria-pressed={settings.digitFirst ? digit === activeDigit : undefined}
                onClick={() => pressDigit(digit)}
              >
                {digit}
              </button>
            ))}
          </div>
        </div>
      )}

      {isStopped && (
        <Dialog
          title={`To już ${game.mistakes}. błąd`}
          actions={[
            { label: 'Graj dalej bez limitu', onClick: () => onAction({ type: 'waiveLimit' }) },
            { label: 'Zacznij od nowa', onClick: () => onAction({ type: 'restart' }) },
          ]}
        >
          <p>Możesz spokojnie dokończyć tę planszę albo zacząć ją od początku.</p>
        </Dialog>
      )}
    </main>
  );
}

/** Pole, do którego trafi cyfra, jest wyróżnione dopiero na ostatniej stronie. */
const hintTarget = (hint: Extract<Hint, { kind: 'steps' }>, page: number): CellIndex | null =>
  page === hint.steps.length - 1 ? hint.placement.cell : null;

const ARROWS: Readonly<Record<string, readonly [number, number]>> = {
  ArrowUp: [-1, 0],
  ArrowDown: [1, 0],
  ArrowLeft: [0, -1],
  ArrowRight: [0, 1],
};

/** Na krawędzi planszy przechodzi na jej drugą stronę. */
function moveBy(cell: CellIndex | null, [rows, columns]: readonly [number, number]): CellIndex {
  if (cell === null) return CENTER;
  const row = (Math.floor(cell / 9) + rows + 9) % 9;
  const column = ((cell % 9) + columns + 9) % 9;
  return row * 9 + column;
}
