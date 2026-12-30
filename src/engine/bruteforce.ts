import { boxOf, columnOf, rowOf, type Board, type CellValue } from './board.ts';

/** Bity 1–9: wszystkie cyfry. */
const ALL_DIGITS = 0b11_1111_1110;

/**
 * Szuka rozwiązań nawrotami i przerywa po znalezieniu `limit` z nich.
 * Domyślny limit wystarcza do odróżnienia plansz z 0, 1 i wieloma rozwiązaniami.
 */
export function findSolutions(board: Board, limit = 2): Board[] {
  const cells: CellValue[] = [...board];
  // Maski cyfr użytych już w każdym rzędzie, kolumnie i bloku.
  const rows = new Uint16Array(9);
  const columns = new Uint16Array(9);
  const boxes = new Uint16Array(9);
  const solutions: Board[] = [];

  const usedAround = (cell: number): number =>
    rows[rowOf(cell)]! | columns[columnOf(cell)]! | boxes[boxOf(cell)]!;

  /** Wpisuje cyfrę do masek, a wywołane ponownie ją z nich usuwa. */
  const toggle = (cell: number, bit: number): void => {
    rows[rowOf(cell)]! ^= bit;
    columns[columnOf(cell)]! ^= bit;
    boxes[boxOf(cell)]! ^= bit;
  };

  const search = (): void => {
    let target = -1;
    let targetCandidates = 0;
    let fewest = 10;
    for (let cell = 0; cell < 81 && fewest > 1; cell++) {
      if (cells[cell] !== 0) continue;
      const candidates = ALL_DIGITS & ~usedAround(cell);
      const count = countBits(candidates);
      if (count < fewest) {
        target = cell;
        targetCandidates = candidates;
        fewest = count;
      }
    }

    if (target === -1) {
      solutions.push([...cells]);
      return;
    }

    for (let digit = 1; digit <= 9 && solutions.length < limit; digit++) {
      const bit = 1 << digit;
      if ((targetCandidates & bit) === 0) continue;
      cells[target] = digit as CellValue;
      toggle(target, bit);
      search();
      toggle(target, bit);
      cells[target] = 0;
    }
  };

  for (let cell = 0; cell < 81; cell++) {
    const digit = cells[cell]!;
    if (digit === 0) continue;
    const bit = 1 << digit;
    if ((usedAround(cell) & bit) !== 0) return []; // cyfry startowe są ze sobą sprzeczne
    toggle(cell, bit);
  }
  search();
  return solutions;
}

function countBits(mask: number): number {
  let count = 0;
  for (let rest = mask; rest !== 0; rest &= rest - 1) count++;
  return count;
}
