import { createRandom, formatBoard, generatePuzzle } from '#engine';
import type { GeneratorRequest, GeneratorResponse } from './stock.ts';

self.onmessage = ({ data: { level, seed } }: MessageEvent<GeneratorRequest>) => {
  const { puzzle } = generatePuzzle(createRandom(seed), level);
  const response: GeneratorResponse = { level, puzzle: formatBoard(puzzle) };
  self.postMessage(response);
};
