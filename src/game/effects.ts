import { UNITS, type CellIndex } from '#engine';
import { isCompleted } from './selectors.ts';
import type { GameState } from './state.ts';

/** Co się stało w ruchu, od najmniej do najbardziej ważnego. */
export type MoveEffect = 'digit' | 'mistake' | 'unit' | 'completed';

/** Cofnięcie i rozpoczęcie od nowa skracają historię. Nie są ruchem do nagrodzenia. */
const isMove = (before: GameState, after: GameState): boolean =>
  after.history.length > before.history.length;

/** Pola rzędów, kolumn i bloków, które właśnie zostały poprawnie wypełnione. */
export function finishedCells(before: GameState, after: GameState): Set<CellIndex> {
  if (!isMove(before, after)) return new Set();
  const isFull = ({ cells, solution }: GameState, unit: readonly CellIndex[]): boolean =>
    unit.every((cell) => cells[cell] === solution[cell]);
  return new Set(
    UNITS.filter(({ cells }) => isFull(after, cells) && !isFull(before, cells)).flatMap(
      ({ cells }) => [...cells],
    ),
  );
}

/** Najważniejszy skutek ruchu albo `null`, gdy na planszy nie przybyła cyfra. */
export function effectOf(before: GameState, after: GameState): MoveEffect | null {
  if (!isMove(before, after)) return null;
  if (after.mistakes > before.mistakes) return 'mistake';
  if (isCompleted(after)) return 'completed';
  if (finishedCells(before, after).size > 0) return 'unit';
  const isNew = after.cells.some((value, cell) => value !== 0 && value !== before.cells[cell]);
  return isNew ? 'digit' : null;
}
