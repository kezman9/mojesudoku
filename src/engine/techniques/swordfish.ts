import { findFish } from './fish.ts';
import type { Technique } from './technique.ts';

/** Wzorzec na trzech rzędach i trzech kolumnach. */
export const swordfish: Technique = (grid) => findFish(grid, 'swordfish', 3);
