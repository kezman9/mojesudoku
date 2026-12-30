import { findNakedSubset } from './nakedSubset.ts';
import type { Technique } from './technique.ts';

/** Dwa pola jednego obszaru mają tylko te same dwie cyfry. */
export const nakedPair: Technique = (grid) => findNakedSubset(grid, 'nakedPair', 2);
