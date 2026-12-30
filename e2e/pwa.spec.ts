import { createServer } from 'node:http';
import type { AddressInfo } from 'node:net';
import { expect, test, type Page } from '@playwright/test';
import { button, cells, enter, missingDigits, startGame, waitForOffline } from './helpers.ts';

test('da się zainstalować', async ({ page }) => {
  await page.goto('');
  await waitForOffline(page);
  const devtools = await page.context().newCDPSession(page);
  const manifest = await devtools.send('Page.getAppManifest');
  expect(manifest.errors).toEqual([]);
  expect(manifest.url).toContain('/mojesudoku/');
  const { installabilityErrors } = await devtools.send('Page.getInstallabilityErrors');
  // Okno testowe działa w trybie prywatnym, w którym przeglądarka nie instaluje aplikacji.
  expect(installabilityErrors.filter(({ errorId }) => errorId !== 'in-incognito')).toEqual([]);
});

test('bez internetu działa od razu, a po zamknięciu wraca do tej samej gry', async ({
  page,
  context,
}) => {
  await page.goto('');
  await waitForOffline(page);
  await context.setOffline(true);
  await page.reload();
  await startGame(page);
  const [first, second] = await missingDigits(page);
  await enter(page, first!);
  await enter(page, second!);
  const before = await cells(page).allTextContents();
  await page.close();

  const reopened = await context.newPage();
  await reopened.goto('');
  await button(reopened, /^Kontynuuj grę/).click();
  expect(await cells(reopened).allTextContents()).toEqual(before);
  await button(reopened, 'Cofnij').click();
  await expect(cells(reopened).nth(second!.cell)).toHaveText('');
});

test.describe('nowa wersja', () => {
  /** Serwer pośredni, który na żądanie „publikuje” nową wersję aplikacji. */
  async function openPublished(page: Page, baseURL: string) {
    let version = 1;
    const server = createServer(async (request, response) => {
      const source = await fetch(new URL(request.url!, baseURL));
      const body = Buffer.from(await source.arrayBuffer());
      response.writeHead(source.status, {
        'content-type': source.headers.get('content-type') ?? 'text/plain',
        'cache-control': 'no-cache',
      });
      response.end(request.url!.endsWith('/sw.js') ? `${body}\n// ${version}` : body);
    });
    await new Promise<void>((done) => server.listen(0, 'localhost', done));
    const { port } = server.address() as AddressInfo;
    await page.goto(`http://localhost:${port}/mojesudoku/`);
    await waitForOffline(page);
    // Znacznik znika przy ponownym wczytaniu strony.
    await page.evaluate(() => Object.assign(window, { oldPage: true }));
    return {
      publish: async () => {
        version++;
        await page.evaluate(async () => {
          await (await navigator.serviceWorker.ready).update();
        });
      },
      close: () => {
        server.closeAllConnections();
        server.close();
      },
    };
  }
  const isOldPage = (page: Page) => page.evaluate(() => 'oldPage' in window);

  test('wczytuje się sama na ekranie głównym', async ({ page, baseURL }) => {
    const site = await openPublished(page, baseURL!);
    const reloaded = page.waitForEvent('load');
    await site.publish().catch(() => {
      // Strona może wczytać się ponownie, zanim skończy się wywołanie.
    });
    await reloaded;
    expect(await isOldPage(page)).toBe(false);
    site.close();
  });

  test('w trakcie gry czeka na powrót na ekran główny', async ({ page, baseURL }) => {
    const site = await openPublished(page, baseURL!);
    await startGame(page);
    const [move] = await missingDigits(page);
    await enter(page, move!);
    await site.publish();
    await page.waitForFunction(
      async () => (await navigator.serviceWorker.ready).waiting !== null,
    );
    // Czas na ewentualne niepożądane wczytanie.
    await page.waitForTimeout(1000);
    expect(await isOldPage(page)).toBe(true);

    const reloaded = page.waitForEvent('load');
    await button(page, 'Ekran główny').click();
    await reloaded;
    await button(page, /^Kontynuuj grę/).click();
    await expect(cells(page).nth(move!.cell)).toHaveText(String(move!.digit));
    site.close();
  });
});
