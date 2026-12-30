import { expect, it } from 'vitest';
import { BOXES } from '../board.ts';
import { confine, crossedOut } from '../candidates.test-data.ts';
import { hiddenTriple } from './hiddenTriple.ts';

const box = BOXES[4]!;
const twoDigits = confine(2, box, [40, 50], confine(1, box, [30, 40]));

it('skreśla inne cyfry w trzech polach trójki', () => {
  expect(hiddenTriple(confine(3, box, [30, 40, 50], twoDigits))).toEqual({
    technique: 'hiddenTriple',
    cells: [30, 40, 50],
    digits: [1, 2, 3],
    units: [{ kind: 'box', index: 4 }],
    placements: [],
    // Jedynka jest już skreślona w polu 50, a dwójka w polu 30, ale obie należą do trójki.
    eliminations: crossedOut([30, 40, 50], [4, 5, 6, 7, 8, 9]),
  });
});

it('nie działa, gdy cyfry mają razem cztery miejsca', () => {
  expect(hiddenTriple(confine(3, box, [30, 48], twoDigits))).toBeNull();
});
