import { availableParallelism } from 'node:os';
import { Worker } from 'node:worker_threads';
import type { Job, JobResult } from './generate-worker.ts';

/** Rozdziela plansze między wątki i zwraca wyniki w kolejności zadań. */
export async function runJobs(jobs: readonly Job[]): Promise<JobResult[]> {
  const results: JobResult[] = [];
  let next = 0;
  let done = 0;

  const runWorker = (): Promise<void> =>
    new Promise((resolve, reject) => {
      const worker = new Worker(new URL('./generate-worker.ts', import.meta.url));
      let current = -1;
      const assign = (): void => {
        if (next >= jobs.length) {
          void worker.terminate();
          resolve();
          return;
        }
        current = next++;
        worker.postMessage(jobs[current]);
      };
      worker.on('message', (result: JobResult) => {
        results[current] = result;
        done++;
        if (process.stderr.isTTY) process.stderr.write(`\r${done}/${jobs.length} `);
        assign();
      });
      worker.on('error', reject);
      assign();
    });

  // Jeden rdzeń zostaje wolny, żeby komputer reagował podczas długiej pracy.
  const workers = Math.min(jobs.length, Math.max(1, availableParallelism() - 1));
  await Promise.all(Array.from({ length: workers }, runWorker));
  if (process.stderr.isTTY) process.stderr.write('\r');
  return results;
}
