import type { CellIndex, Digit } from './board.ts';

export type TechniqueId =
  | 'hiddenSingle'
  | 'nakedSingle'
  | 'lockedCandidates'
  | 'nakedPair'
  | 'hiddenPair'
  | 'nakedTriple'
  | 'hiddenTriple'
  | 'xWing'
  | 'swordfish'
  | 'xyWing';

/** Rząd, kolumna albo blok o numerze 0–8. */
export interface UnitId {
  kind: 'row' | 'column' | 'box';
  index: number;
}

export interface Placement {
  cell: CellIndex;
  digit: Digit;
}

export interface Elimination {
  cell: CellIndex;
  digit: Digit;
}

/** Jeden krok rozumowania. Zawiera same dane, a polskie objaśnienia powstają w UI. */
export interface Step {
  technique: TechniqueId;
  /** Pola tworzące wzorzec. */
  cells: CellIndex[];
  /** Cyfry, których dotyczy wzorzec. */
  digits: Digit[];
  /** Rzędy, kolumny i bloki, z których wynika wzorzec. */
  units: UnitId[];
  /** Cyfry do wpisania. Skreślenia, które z nich wynikają, nie są tu wymieniane. */
  placements: Placement[];
  /** Kandydaci do skreślenia. */
  eliminations: Elimination[];
}
