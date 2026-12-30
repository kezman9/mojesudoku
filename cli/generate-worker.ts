import { parentPort } from 'node:worker_threads';
import {
  createRandom,
  formatBoard,
  generatePuzzle,
  solveLogically,
  verifyPuzzle,
  type Level,
  type PuzzleProblem,
  type TechniqueId,
} from '#engine';

export interface Job {
  level: Level;
  /** Ziarno jednej planszy, więc wynik nie zależy od podziału pracy między wątki. */
  seed: string;
}

export interface JobResult extends Job {
  puzzle: string;
  solution: string;
  givens: number;
  milliseconds: number;
  techniques: TechniqueId[];
  problems: PuzzleProblem[];
}

parentPort?.on('message', ({ level, seed }: Job) => {
  const start = performance.now();
  const generated = generatePuzzle(createRandom(seed), level);
  const milliseconds = performance.now() - start;
  const result: JobResult = {
    level,
    seed,
    puzzle: formatBoard(generated.puzzle),
    solution: formatBoard(generated.solution),
    givens: generated.puzzle.filter((value) => value !== 0).length,
    milliseconds,
    techniques: [
      ...new Set(solveLogically(generated.puzzle).steps.map((step) => step.technique)),
    ],
    problems: verifyPuzzle(generated),
  };
  parentPort!.postMessage(result);
});
