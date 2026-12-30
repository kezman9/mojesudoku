import { findFish } from './fish.ts';
import type { Technique } from './technique.ts';

/** Wzorzec na dwóch rzędach i dwóch kolumnach. */
export const xWing: Technique = (grid) => findFish(grid, 'xWing', 2);
