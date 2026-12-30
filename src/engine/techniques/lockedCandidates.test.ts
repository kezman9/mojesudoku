import { expect, it } from 'vitest';
import { BOXES, COLUMNS, ROWS } from '../board.ts';
import { confine, crossedOut } from '../candidates.test-data.ts';
import { lockedCandidates } from './lockedCandidates.ts';

it('skreśla cyfrę w rzędzie, gdy blok ma ją tylko w tym rzędzie', () => {
  expect(lockedCandidates(confine(5, BOXES[0]!, [0, 1]))).toEqual({
    technique: 'lockedCandidates',
    cells: [0, 1],
    digits: [5],
    units: [
      { kind: 'box', index: 0 },
      { kind: 'row', index: 0 },
    ],
    placements: [],
    eliminations: crossedOut([3, 4, 5, 6, 7, 8], [5]),
  });
});

it('skreśla cyfrę w bloku, gdy kolumna ma ją tylko w tym bloku', () => {
  expect(lockedCandidates(confine(5, COLUMNS[0]!, [0, 18]))).toEqual({
    technique: 'lockedCandidates',
    cells: [0, 18],
    digits: [5],
    units: [
      { kind: 'column', index: 0 },
      { kind: 'box', index: 0 },
    ],
    placements: [],
    eliminations: crossedOut([1, 2, 10, 11, 19, 20], [5]),
  });
});

it('nie działa, gdy miejsca w bloku nie leżą w jednej linii', () => {
  expect(lockedCandidates(confine(5, BOXES[0]!, [0, 10]))).toBeNull();
});

it('nie działa, gdy miejsca w rzędzie leżą w dwóch blokach', () => {
  expect(lockedCandidates(confine(5, ROWS[0]!, [2, 3]))).toBeNull();
});

it('nie działa, gdy nie ma już czego skreślić', () => {
  const grid = confine(5, BOXES[0]!, [0, 1]);
  expect(lockedCandidates(confine(5, ROWS[0]!, [0, 1], grid))).toBeNull();
});
