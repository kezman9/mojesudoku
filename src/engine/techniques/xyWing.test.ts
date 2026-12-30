import { expect, it } from 'vitest';
import { crossedOut, gridWith } from '../candidates.test-data.ts';
import { xyWing } from './xyWing.ts';

it('skreśla Z w polu, które widzi oba skrzydła', () => {
  expect(xyWing(gridWith({ 0: [1, 2], 4: [1, 3], 36: [2, 3] }))).toEqual({
    technique: 'xyWing',
    cells: [0, 4, 36],
    digits: [1, 2, 3],
    units: [
      { kind: 'row', index: 0 },
      { kind: 'column', index: 0 },
    ],
    placements: [],
    eliminations: crossedOut([40], [3]),
  });
});

it('skreśla Z w kilku polach, gdy jedno skrzydło leży w bloku środka', () => {
  const step = xyWing(gridWith({ 0: [1, 2], 6: [2, 3], 10: [1, 3] }));
  expect(step?.eliminations).toEqual(crossedOut([1, 2, 15, 16, 17], [3]));
});

it('nie działa, gdy skrzydła nie mają wspólnej cyfry', () => {
  expect(xyWing(gridWith({ 0: [1, 2], 4: [1, 3], 36: [2, 4] }))).toBeNull();
});

it('nie działa, gdy środek nie widzi jednego ze skrzydeł', () => {
  expect(xyWing(gridWith({ 0: [1, 2], 4: [1, 3], 37: [2, 3] }))).toBeNull();
});

it('nie działa, gdy oba skrzydła dzielą ze środkiem tę samą cyfrę', () => {
  expect(xyWing(gridWith({ 0: [1, 2], 4: [1, 3], 36: [1, 3] }))).toBeNull();
});
