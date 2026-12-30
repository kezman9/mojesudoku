import { expect, type Locator, type Page } from '@playwright/test';

export const cells = (page: Page): Locator =>
  page.getByRole('group', { name: 'Plansza' }).getByRole('button');

export const button = (page: Page, name: string | RegExp): Locator =>
  page.getByRole('button', { name, exact: true });

export async function startGame(page: Page): Promise<void> {
  await button(page, 'Nowa gra').click();
  await button(page, 'Łatwy').click();
  await expect(cells(page)).toHaveCount(81);
}

/** Puste pola i ich cyfry, odczytane z zapisu gry. */
export async function missingDigits(page: Page): Promise<{ cell: number; digit: number }[]> {
  const solution = await page.evaluate(() => {
    const find = (value: unknown): unknown => {
      if (typeof value !== 'object' || value === null) return undefined;
      if ('solution' in value) return value.solution;
      return Object.values(value).map(find).find(Boolean);
    };
    return find(JSON.parse(localStorage.getItem('mojesudoku:game')!));
  });
  const digits = Array.from(solution as string | number[], Number);
  expect(digits).toHaveLength(81);
  const texts = await cells(page).allTextContents();
  return digits.flatMap((digit, cell) => (texts[cell] === '' ? [{ cell, digit }] : []));
}

export async function enter(page: Page, move: { cell: number; digit: number }): Promise<void> {
  await cells(page).nth(move.cell).click();
  await button(page, String(move.digit)).last().click();
}

/** Czeka, aż aplikacja jest w całości zapisana na urządzeniu. */
export async function waitForOffline(page: Page): Promise<void> {
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
}
