import { DIGITS } from '../board.ts';
import {
  cellsWith,
  closedGroups,
  COLUMN_UNITS,
  eliminate,
  maskOf,
  placesIn,
  ROW_UNITS,
  type CandidateGrid,
} from '../candidates.ts';
import type { Step, TechniqueId } from '../step.ts';

/**
 * W `size` rzędach cyfra mieści się tylko w tych samych `size` kolumnach, więc zajmie w nich
 * te rzędy i nie ma jej w pozostałych polach tych kolumn. Tak samo po zamianie rzędów z kolumnami.
 * W `units` najpierw są linie, z których wynika wzorzec, a potem te, w których skreślamy.
 */
export function findFish(grid: CandidateGrid, technique: TechniqueId, size: number): Step | null {
  for (const digit of DIGITS) {
    const mask = maskOf(digit);
    for (const [lines, crossLines] of [
      [ROW_UNITS, COLUMN_UNITS],
      [COLUMN_UNITS, ROW_UNITS],
    ] as const) {
      const places = lines.map((line) => placesIn(grid, line.cells, digit));
      for (const { members, union } of closedGroups(places, size)) {
        const base = members.map((i) => lines[i]!);
        const cover = crossLines.filter((_, i) => (union & (1 << i)) !== 0);
        const cells = base.flatMap((line) => cellsWith(grid, line.cells, mask));
        const others = cover.flatMap((line) => line.cells).filter((cell) => !cells.includes(cell));
        const eliminations = eliminate(grid, others, mask);
        if (eliminations.length === 0) continue;
        return {
          technique,
          cells,
          digits: [digit],
          units: [...base, ...cover].map((line) => line.id),
          placements: [],
          eliminations,
        };
      }
    }
  }
  return null;
}
