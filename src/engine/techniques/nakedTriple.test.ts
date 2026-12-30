import { expect, it } from 'vitest';
import { crossedOut, gridWith } from '../candidates.test-data.ts';
import { nakedTriple } from './nakedTriple.ts';

it('skreśla trzy cyfry, także gdy żadne pole nie ma ich wszystkich', () => {
  expect(nakedTriple(gridWith({ 0: [1, 2], 36: [2, 3], 72: [1, 3] }))).toEqual({
    technique: 'nakedTriple',
    cells: [0, 36, 72],
    digits: [1, 2, 3],
    units: [{ kind: 'column', index: 0 }],
    placements: [],
    eliminations: crossedOut([9, 18, 27, 45, 54, 63], [1, 2, 3]),
  });
});

it('nie działa, gdy pola mają razem cztery cyfry', () => {
  expect(nakedTriple(gridWith({ 0: [1, 2], 36: [2, 3], 72: [1, 4] }))).toBeNull();
});
