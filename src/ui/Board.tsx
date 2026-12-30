import { useEffect, useRef } from 'react';
import type { CellIndex, Step, UnitId } from '#engine';
import {
  duplicates,
  hasNote,
  isGiven,
  isPeer,
  isWrong,
  notesOf,
  type GameState,
} from '#game';
import { DIGITS } from './digits.ts';
import { describeCell } from './texts.ts';

interface BoardProps {
  game: GameState;
  selected: CellIndex | null;
  /** Cyfra, której wszystkie wystąpienia są wyróżnione. */
  highlightedDigit: number;
  highlightArea: boolean;
  /** Pokazywany krok wskazówki. */
  hintStep: Step | null;
  /** Pola właśnie ukończonych rzędów, kolumn i bloków. */
  finished: ReadonlySet<CellIndex>;
  onSelect: (cell: CellIndex) => void;
}

export function Board(props: BoardProps) {
  const { game, selected, highlightedDigit, highlightArea, hintStep, finished, onSelect } = props;
  const repeated = duplicates(game);
  const ref = useRef<HTMLDivElement>(null);

  // Strzałki przesuwają wybór, a czytnik ekranu podąża za fokusem.
  useEffect(() => {
    const board = ref.current;
    if (selected === null || !board?.contains(document.activeElement)) return;
    (board.children[selected] as HTMLElement | undefined)?.focus();
  }, [selected]);

  const classOf = (cell: CellIndex): string => {
    const classes = ['cell'];
    if (isGiven(game, cell)) classes.push('given');
    if (isWrong(game, cell)) classes.push('wrong');
    if (repeated.has(cell)) classes.push('repeated');
    if (finished.has(cell)) classes.push('finished');
    if (hintStep !== null) {
      if (hintStep.cells.includes(cell)) classes.push('hint-cell');
      else if (hintStep.eliminations.some((item) => item.cell === cell)) classes.push('excluded');
      else if (hintStep.units.some((unit) => isInUnit(cell, unit))) classes.push('area');
      if (cell === selected) classes.push('target');
    } else if (cell === selected) {
      classes.push('selected');
    } else if (highlightedDigit !== 0 && game.cells[cell] === highlightedDigit) {
      classes.push('same');
    } else if (highlightArea && selected !== null && isPeer(cell, selected)) {
      classes.push('area');
    }
    return classes.join(' ');
  };

  return (
    <div className="board" role="group" aria-label="Plansza" ref={ref}>
      {game.cells.map((value, cell) => (
        <button
          key={cell}
          type="button"
          className={classOf(cell)}
          tabIndex={cell === (selected ?? 0) ? 0 : -1}
          aria-pressed={cell === selected}
          aria-label={describeCell({
            cell,
            value,
            notes: notesOf(game, cell),
            isGiven: isGiven(game, cell),
            isWrong: isWrong(game, cell),
          })}
          onClick={() => onSelect(cell)}
        >
          {value !== 0 && value}
          {value === 0 && game.notes[cell] !== 0 && (
            <span className="notes">
              {DIGITS.map((digit) => (
                <span key={digit}>{hasNote(game, cell, digit) && digit}</span>
              ))}
            </span>
          )}
        </button>
      ))}
    </div>
  );
}

function isInUnit(cell: CellIndex, { kind, index }: UnitId): boolean {
  const row = Math.floor(cell / 9);
  const column = cell % 9;
  if (kind === 'row') return row === index;
  if (kind === 'column') return column === index;
  return Math.floor(row / 3) * 3 + Math.floor(column / 3) === index;
}
