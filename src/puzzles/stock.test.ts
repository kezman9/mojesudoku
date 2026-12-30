import { describe, expect, it, vi } from 'vitest';
import { createRandom, formatBoard, LEVELS, verifyPuzzle } from '#engine';
import { BANK_V1 } from './bank.v1.ts';
import {
  createStock,
  type GeneratorRequest,
  type GeneratorWorker,
  type StockContent,
} from './stock.ts';

const [FIRST, SECOND, THIRD] = BANK_V1.easy as [string, string, string];

class FakeWorker implements GeneratorWorker {
  onmessage: GeneratorWorker['onmessage'] = null;
  onerror: GeneratorWorker['onerror'] = null;
  requests: GeneratorRequest[] = [];
  terminate = vi.fn();
  postMessage(request: GeneratorRequest): void {
    this.requests.push(request);
  }
  /** Odpowiada na ostatnią prośbę planszą z banku. */
  answer(): void {
    const { level } = this.requests.at(-1)!;
    const data = { level, puzzle: BANK_V1[level][this.requests.length]! };
    this.onmessage?.(new MessageEvent('message', { data }));
  }
}

function setUp(initial: StockContent = {}, size = 2) {
  let content = initial;
  const worker = new FakeWorker();
  const startWorker = vi.fn((): GeneratorWorker => worker);
  const stock = createStock({
    storage: { load: () => content, save: (next) => (content = next) },
    random: createRandom('stock'),
    startWorker,
    size,
  });
  return { stock, worker, startWorker, content: () => content };
}

describe('take', () => {
  it('zwraca najstarszą planszę z zapasu i ją usuwa', () => {
    const { stock, content } = setUp({ easy: [FIRST, SECOND], hard: [THIRD] });
    expect(formatBoard(stock.take('easy').puzzle)).toBe(FIRST);
    expect(content()).toEqual({ easy: [SECOND], hard: [THIRD] });
  });

  it('przy pustym zapasie od razu daje poprawną planszę z banku', () => {
    const { stock, worker } = setUp();
    for (const level of LEVELS) expect(verifyPuzzle(stock.take(level))).toEqual([]);
    expect(worker.requests).toEqual([]);
  });

  it('pomija uszkodzone wpisy', () => {
    const { stock, content } = setUp({ easy: ['xyz', '.'.repeat(81), SECOND, THIRD] });
    expect(formatBoard(stock.take('easy').puzzle)).toBe(SECOND);
    expect(content()).toEqual({ easy: [THIRD] });
  });
});

describe('refill', () => {
  it('wypełnia wszystkie poziomy po równo i kończy pracę', () => {
    const { stock, worker, content } = setUp();
    stock.refill();
    while (worker.terminate.mock.calls.length === 0) worker.answer();
    expect(worker.requests.map((request) => request.level)).toEqual([...LEVELS, ...LEVELS]);
    expect(new Set(worker.requests.map((request) => request.seed)).size).toBe(12);
    for (const level of LEVELS) expect(content()[level]).toHaveLength(2);
  });

  it('nie uruchamia drugiego generatora, gdy jeden pracuje', () => {
    const { stock, startWorker } = setUp();
    stock.refill();
    stock.refill();
    expect(startWorker).toHaveBeenCalledTimes(1);
  });

  it('nie gubi zmian zapasu, które zaszły w trakcie generowania', () => {
    const { stock, worker, content } = setUp({ easy: [FIRST] });
    stock.refill(); // prosi o poziom średni
    stock.take('easy');
    worker.answer();
    expect(content().easy).toEqual([]);
    expect(content().medium).toHaveLength(1);
  });

  it('po błędzie generatora gra nadal ma plansze', () => {
    const { stock, worker, startWorker } = setUp();
    stock.refill();
    worker.onerror?.({ message: 'awaria' } as ErrorEvent);
    expect(worker.terminate).toHaveBeenCalled();
    expect(verifyPuzzle(stock.take('hard'))).toEqual([]);
    stock.refill();
    expect(startWorker).toHaveBeenCalledTimes(2);
  });

  it('działa bez obsługi Web Workerów', () => {
    const { stock, startWorker } = setUp();
    startWorker.mockImplementation(() => {
      throw new Error('brak');
    });
    expect(() => stock.refill()).not.toThrow();
  });
});
