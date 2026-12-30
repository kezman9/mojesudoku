import { expect, it } from 'vitest';
import { crossedOut, gridWith } from '../candidates.test-data.ts';
import { nakedPair } from './nakedPair.ts';

it('skreśla obie cyfry w pozostałych polach obszaru', () => {
  expect(nakedPair(gridWith({ 0: [1, 2], 4: [1, 2] }))).toEqual({
    technique: 'nakedPair',
    cells: [0, 4],
    digits: [1, 2],
    units: [{ kind: 'row', index: 0 }],
    placements: [],
    eliminations: crossedOut([1, 2, 3, 5, 6, 7, 8], [1, 2]),
  });
});

it('nie działa, gdy pola mają razem trzy cyfry', () => {
  expect(nakedPair(gridWith({ 0: [1, 2], 4: [1, 3] }))).toBeNull();
});

it('nie działa, gdy pola nie leżą w jednym obszarze', () => {
  expect(nakedPair(gridWith({ 0: [1, 2], 40: [1, 2] }))).toBeNull();
});
