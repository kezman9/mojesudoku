import {
  LEVELS,
  parseBoard,
  type GeneratedPuzzle,
  type Level,
  type Random,
} from '#engine';
import { puzzleFromBank, withSolution } from './bank.ts';

/** Zapisane plansze jako 81 znaków, od najstarszej. */
export type StockContent = Partial<Record<Level, readonly string[]>>;

/** Magazyn zapasu. Moduł nie zna `localStorage`, łączy je dopiero `app`. */
export interface StockStorage {
  load(): StockContent;
  save(content: StockContent): void;
}

export interface GeneratorRequest {
  level: Level;
  seed: string;
}

export interface GeneratorResponse {
  level: Level;
  puzzle: string;
}

/** Część interfejsu `Worker`, której używa zapas. */
export interface GeneratorWorker {
  postMessage(request: GeneratorRequest): void;
  onmessage: ((event: MessageEvent<GeneratorResponse>) => void) | null;
  onerror: ((event: ErrorEvent) => void) | null;
  terminate(): void;
}

export interface StockOptions {
  storage: StockStorage;
  random: Random;
  startWorker: () => GeneratorWorker;
  /** Ile plansz trzymać na każdym poziomie. */
  size?: number;
}

export interface PuzzleStock {
  /** Zwraca planszę od razu: z zapasu, a gdy go brakuje, z banku. */
  take(level: Level): GeneratedPuzzle;
  /** Uzupełnia zapas w tle, po jednej planszy. Kolejne wywołania nic nie zmieniają. */
  refill(): void;
  stop(): void;
}

export function createStock({ storage, random, startWorker, size = 3 }: StockOptions): PuzzleStock {
  let worker: GeneratorWorker | null = null;

  const stop = (): void => {
    worker?.terminate();
    worker = null;
  };

  const requestNext = (): void => {
    const content = storage.load();
    const count = (level: Level): number => content[level]?.length ?? 0;
    // Najpierw poziom z najmniejszym zapasem, a przy równych łatwiejszy, bo powstaje szybciej.
    const level = LEVELS.reduce((best, next) => (count(next) < count(best) ? next : best));
    if (count(level) >= size) stop();
    else worker?.postMessage({ level, seed: `stock/${random()}/${random()}` });
  };

  return {
    take(level) {
      const content = storage.load();
      const waiting = [...(content[level] ?? [])];
      while (waiting.length > 0) {
        const puzzle = readPuzzle(level, waiting.shift()!);
        storage.save({ ...content, [level]: waiting });
        if (puzzle !== null) return puzzle;
      }
      return puzzleFromBank(level, random);
    },

    refill() {
      if (worker !== null) return;
      try {
        worker = startWorker();
      } catch {
        return; // bez Web Workera wystarcza bank
      }
      worker.onmessage = ({ data }) => {
        const content = storage.load();
        storage.save({ ...content, [data.level]: [...(content[data.level] ?? []), data.puzzle] });
        requestNext();
      };
      worker.onerror = stop;
      requestNext();
    },

    stop,
  };
}

/** Uszkodzony wpis zapasu daje `null`. */
function readPuzzle(level: Level, text: string): GeneratedPuzzle | null {
  try {
    return withSolution(level, parseBoard(text));
  } catch {
    return null;
  }
}

/** Prawdziwy Web Worker z generatorem. */
export const startGeneratorWorker = (): GeneratorWorker =>
  new Worker(new URL('./generator.worker.ts', import.meta.url), { type: 'module' });
