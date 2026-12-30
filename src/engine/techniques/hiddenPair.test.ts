import { expect, it } from 'vitest';
import { COLUMNS } from '../board.ts';
import { confine, crossedOut } from '../candidates.test-data.ts';
import { hiddenPair } from './hiddenPair.ts';

it('skreśla inne cyfry w dwóch polach pary', () => {
  const grid = confine(2, COLUMNS[0]!, [0, 36], confine(1, COLUMNS[0]!, [0, 36]));
  expect(hiddenPair(grid)).toEqual({
    technique: 'hiddenPair',
    cells: [0, 36],
    digits: [1, 2],
    units: [{ kind: 'column', index: 0 }],
    placements: [],
    eliminations: crossedOut([0, 36], [3, 4, 5, 6, 7, 8, 9]),
  });
});

it('nie działa, gdy cyfry mają razem trzy miejsca', () => {
  const grid = confine(2, COLUMNS[0]!, [0, 45], confine(1, COLUMNS[0]!, [0, 36]));
  expect(hiddenPair(grid)).toBeNull();
});
