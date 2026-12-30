import { expect, it } from 'vitest';
import { gridWith } from '../candidates.test-data.ts';
import { nakedSingle } from './nakedSingle.ts';

it('wpisuje jedyną cyfrę pasującą do pola', () => {
  expect(nakedSingle(gridWith({ 40: [7] }))).toEqual({
    technique: 'nakedSingle',
    cells: [40],
    digits: [7],
    units: [],
    placements: [{ cell: 40, digit: 7 }],
    eliminations: [],
  });
});

it('nie działa, gdy do pola pasują dwie cyfry', () => {
  expect(nakedSingle(gridWith({ 40: [7, 8] }))).toBeNull();
});
