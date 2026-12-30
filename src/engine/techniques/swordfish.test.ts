import { expect, it } from 'vitest';
import { ROWS } from '../board.ts';
import { confine, crossedOut } from '../candidates.test-data.ts';
import { swordfish } from './swordfish.ts';

const twoRows = confine(5, ROWS[4]!, [40, 43], confine(5, ROWS[0]!, [1, 4]));

it('skreśla cyfrę w trzech kolumnach poza rzędami wzorca', () => {
  expect(swordfish(confine(5, ROWS[8]!, [73, 79], twoRows))).toEqual({
    technique: 'swordfish',
    cells: [1, 4, 40, 43, 73, 79],
    digits: [5],
    units: [
      { kind: 'row', index: 0 },
      { kind: 'row', index: 4 },
      { kind: 'row', index: 8 },
      { kind: 'column', index: 1 },
      { kind: 'column', index: 4 },
      { kind: 'column', index: 7 },
    ],
    placements: [],
    eliminations: crossedOut(
      [10, 19, 28, 46, 55, 64, 13, 22, 31, 49, 58, 67, 16, 25, 34, 52, 61, 70],
      [5],
    ),
  });
});

it('nie działa, gdy miejsca leżą w czterech kolumnach', () => {
  expect(swordfish(confine(5, ROWS[8]!, [73, 80], twoRows))).toBeNull();
});
