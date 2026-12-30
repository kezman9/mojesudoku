import { findHiddenSubset } from './hiddenSubset.ts';
import type { Technique } from './technique.ts';

/** Trzy cyfry mieszczą się w obszarze tylko w tych samych trzech polach. */
export const hiddenTriple: Technique = (grid) => findHiddenSubset(grid, 'hiddenTriple', 3);
