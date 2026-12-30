import { defineConfig } from '@playwright/test';

const url = 'http://localhost:4173/mojesudoku/';

/** Testuje zbudowaną aplikację w zainstalowanym Edge, bez pobierania osobnej przeglądarki. */
export default defineConfig({
  testDir: 'e2e',
  // Jedna przeglądarka naraz: kilka nie mieści się w pamięci komputera z 4 GB.
  workers: 1,
  use: {
    baseURL: url,
    channel: 'msedge',
    // Bez tego Edge na części komputerów nie robi zrzutów ekranu.
    launchOptions: { args: ['--disable-gpu'] },
    viewport: { width: 360, height: 640 },
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4173 --strictPort',
    url,
    // Zawsze świeże zbudowanie, żeby nie testować starej wersji.
    reuseExistingServer: false,
  },
});
