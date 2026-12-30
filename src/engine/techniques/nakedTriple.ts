import { findNakedSubset } from './nakedSubset.ts';
import type { Technique } from './technique.ts';

/** Trzy pola jednego obszaru mają razem tylko trzy cyfry. */
export const nakedTriple: Technique = (grid) => findNakedSubset(grid, 'nakedTriple', 3);
