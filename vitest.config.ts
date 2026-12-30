import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

/** Osobny projekt na moduł, żeby po zmianie uruchamiać tylko jego testy. */
function moduleProject(name: string, environment: 'node' | 'jsdom', folders = [`src/${name}`]) {
  return {
    extends: true as const,
    test: {
      name,
      environment,
      include: folders.map((folder) => `${folder}/**/*.test.{ts,tsx}`),
    },
  };
}

export default defineConfig({
  plugins: [react()],
  test: {
    // Style są w testach puste, chyba że test czyta ich tekst.
    css: { include: /\.css\?raw$/ },
    projects: [
      moduleProject('engine', 'node'),
      moduleProject('puzzles', 'node'),
      moduleProject('game', 'node'),
      moduleProject('progress', 'node'),
      moduleProject('storage', 'jsdom'),
      moduleProject('platform', 'jsdom'),
      moduleProject('ui', 'jsdom', ['src/ui', 'src/app']),
      moduleProject('config', 'node', ['config']),
    ],
  },
});
