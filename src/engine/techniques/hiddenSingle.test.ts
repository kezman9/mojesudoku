import { expect, it } from 'vitest';
import { BOXES, COLUMNS, ROWS } from '../board.ts';
import { confine } from '../candidates.test-data.ts';
import { hiddenSingle } from './hiddenSingle.ts';

it.each([
  ['bloku', 'box', BOXES[4]!, 4],
  ['rzędzie', 'row', ROWS[4]!, 4],
  ['kolumnie', 'column', COLUMNS[4]!, 4],
] as const)('wpisuje cyfrę, która ma jedno miejsce w %s', (_name, kind, unit, index) => {
  expect(hiddenSingle(confine(5, unit, [40]))).toEqual({
    technique: 'hiddenSingle',
    cells: [40],
    digits: [5],
    units: [{ kind, index }],
    placements: [{ cell: 40, digit: 5 }],
    eliminations: [],
  });
});

it('nie działa, gdy cyfra ma dwa miejsca', () => {
  expect(hiddenSingle(confine(5, BOXES[4]!, [40, 50]))).toBeNull();
});
