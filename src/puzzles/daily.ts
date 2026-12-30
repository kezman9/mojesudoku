import { createRandom, type GeneratedPuzzle, type Level } from '#engine';
import { puzzleFromBank } from './bank.ts';

/**
 * Plansza na dany dzień (`RRRR-MM-DD`), zawsze taka sama dla tej samej daty i poziomu.
 *
 * Po publikacji nie wolno zmieniać ziarna, wersji banku ani sposobu losowania.
 */
export function dailyPuzzle(date: string, level: Level): GeneratedPuzzle {
  return puzzleFromBank(level, createRandom(`daily/1/${date}/${level}`));
}
