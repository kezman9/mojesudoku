import { findHiddenSubset } from './hiddenSubset.ts';
import type { Technique } from './technique.ts';

/** Dwie cyfry mieszczą się w obszarze tylko w tych samych dwóch polach. */
export const hiddenPair: Technique = (grid) => findHiddenSubset(grid, 'hiddenPair', 2);
