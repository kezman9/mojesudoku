import type { CandidateGrid } from '../candidates.ts';
import type { Step } from '../step.ts';

/** Szuka jednego kroku, który coś zmienia na planszy. Bez takiego kroku zwraca `null`. */
export type Technique = (grid: CandidateGrid) => Step | null;
