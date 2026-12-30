import { describe, expect, it } from 'vitest';
import { parseBoard } from './board.ts';
import {
  applyStep,
  closedGroups,
  createCandidateGrid,
  digitsIn,
  PEERS,
  UNITS,
} from './candidates.ts';
import { gridWith } from './candidates.test-data.ts';
import { PUZZLE } from './samples.test-data.ts';
import type { Step } from './step.ts';

const STEP: Step = {
  technique: 'nakedSingle',
  cells: [],
  digits: [],
  units: [],
  placements: [],
  eliminations: [],
};

it('zna 27 obszarów i 20 sąsiadów każdego pola', () => {
  expect(UNITS).toHaveLength(27);
  expect(PEERS.map((peers) => peers.length)).toEqual(Array.from({ length: 81 }, () => 20));
  expect(PEERS[0]).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 18, 19, 20, 27, 36, 45, 54, 63, 72]);
});

it('wylicza kandydatów z cyfr na planszy', () => {
  const { candidates } = createCandidateGrid(parseBoard(PUZZLE));
  expect(digitsIn(candidates[0]!)).toEqual([]); // pole wypełnione
  expect(digitsIn(candidates[2]!)).toEqual([1, 2, 4]);
  expect(digitsIn(candidates[40]!)).toEqual([5]);
});

describe('applyStep', () => {
  it('wpisuje cyfrę i skreśla ją tylko w polach, które ją widzą', () => {
    const before = gridWith({});
    const after = applyStep(before, { ...STEP, placements: [{ cell: 0, digit: 5 }] });
    expect(after.cells[0]).toBe(5);
    expect(after.candidates[0]).toBe(0);
    const changed = after.candidates.flatMap((mask, cell) =>
      cell !== 0 && !digitsIn(mask).includes(5) ? [cell] : [],
    );
    expect(changed).toEqual(PEERS[0]);
    expect(before).toEqual(gridWith({}));
  });

  it('skreśla tylko wymienionych kandydatów', () => {
    const after = applyStep(gridWith({ 7: [1, 2, 3] }), {
      ...STEP,
      eliminations: [
        { cell: 7, digit: 1 },
        { cell: 7, digit: 3 },
      ],
    });
    expect(after).toEqual(gridWith({ 7: [2] }));
  });
});

it('wybiera maski, które mają razem tyle bitów, ile ich jest', () => {
  const masks = [0b0011, 0b0110, 0b0001, 0b0101, 0b1100, 0];
  expect(closedGroups(masks, 3)).toEqual([{ members: [0, 1, 3], union: 0b0111 }]);
  expect(closedGroups(masks, 2)).toEqual([]);
  expect(closedGroups([0b0011, 0b0011], 2)).toEqual([{ members: [0, 1], union: 0b0011 }]);
});
