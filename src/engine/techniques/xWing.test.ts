import { expect, it } from 'vitest';
import { COLUMNS, ROWS } from '../board.ts';
import { confine, crossedOut } from '../candidates.test-data.ts';
import { xWing } from './xWing.ts';

it('skreśla cyfrę w dwóch kolumnach poza rzędami wzorca', () => {
  expect(xWing(confine(5, ROWS[4]!, [37, 43], confine(5, ROWS[0]!, [1, 7])))).toEqual({
    technique: 'xWing',
    cells: [1, 7, 37, 43],
    digits: [5],
    units: [
      { kind: 'row', index: 0 },
      { kind: 'row', index: 4 },
      { kind: 'column', index: 1 },
      { kind: 'column', index: 7 },
    ],
    placements: [],
    eliminations: crossedOut(
      [10, 19, 28, 46, 55, 64, 73, 16, 25, 34, 52, 61, 70, 79],
      [5],
    ),
  });
});

it('działa też po zamianie rzędów z kolumnami', () => {
  const step = xWing(confine(5, COLUMNS[4]!, [13, 67], confine(5, COLUMNS[0]!, [9, 63])));
  expect(step?.cells).toEqual([9, 63, 13, 67]);
  expect(step?.eliminations).toEqual(
    crossedOut([10, 11, 12, 14, 15, 16, 17, 64, 65, 66, 68, 69, 70, 71], [5]),
  );
});

it('nie działa, gdy miejsca leżą w trzech kolumnach', () => {
  expect(xWing(confine(5, ROWS[4]!, [37, 42], confine(5, ROWS[0]!, [1, 7])))).toBeNull();
});
