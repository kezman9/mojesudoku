import { expect, test } from '@playwright/test';
import { button, enter, missingDigits, startGame } from './helpers.ts';

test('cała gra od wyboru poziomu do gratulacji', async ({ page }) => {
  await page.goto('');
  await startGame(page);
  for (const move of await missingDigits(page)) await enter(page, move);
  await expect(page.getByRole('heading', { name: 'Gratulacje!' })).toBeVisible();
  await button(page, 'Ekran główny').click();
  await expect(page.getByText('1 dzień')).toBeVisible();
});

for (const [name, width, height] of [
  ['telefon', 360, 640],
  ['tablet', 768, 1024],
  ['tablet poziomo', 1024, 768],
  ['komputer', 1280, 800],
] as const) {
  test(`gra mieści się bez przewijania: ${name}`, async ({ page }, info) => {
    await page.setViewportSize({ width, height });
    await page.goto('');
    await page.screenshot({ path: info.outputPath('start.png') });
    await startGame(page);
    await page.screenshot({ path: info.outputPath('gra.png') });
    const overflow = await page.evaluate(() => {
      const { scrollWidth, scrollHeight } = document.documentElement;
      return { x: scrollWidth - innerWidth, y: scrollHeight - innerHeight };
    });
    expect(overflow).toEqual({ x: 0, y: 0 });
    for (const element of await page.getByRole('button').all()) {
      await expect(element).toBeInViewport({ ratio: 1 });
    }
  });
}
