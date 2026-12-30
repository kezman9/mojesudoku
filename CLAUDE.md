# MojeSudoku: zasady dla agenta

PWA z sudoku dla seniorów. React + Vite + TypeScript, bez serwera.

## Zanim zaczniesz
- Sprawdź bieżący etap w [docs/PLAN.md](docs/PLAN.md) i pracuj tylko nad nim.
- Przeczytaj dokument dotyczący zmienianego obszaru, nie wszystkie:
  - solver, generator, bank plansz: [docs/SILNIK.md](docs/SILNIK.md)
  - zachowanie aplikacji i ekrany: [docs/FUNKCJE.md](docs/FUNKCJE.md)
  - moduły, zapis, PWA: [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md)

## Które testy uruchomić
Uruchamiaj testy zmienionego modułu, a nie całej aplikacji.

| Zmiana w | Uruchom |
|---|---|
| `src/engine` | `npm run test:engine` |
| technikach, klasyfikatorze lub generatorze | dodatkowo `npm run verify -- --count 5` |
| `src/puzzles` | `npm run test:puzzles` |
| `src/game` | `npm run test:game` |
| `src/progress` | `npm run test:progress` |
| `src/storage` | `npm run test:storage` |
| `src/platform` | `npm run test:platform` |
| `src/ui`, `src/app` | `npm run test:ui` |
| `config/`, `eslint.config.ts` | `npm run test:config` |
| `vite.config.ts`, `public/`, `e2e/` | `npm run e2e` |
| publicznym `index.ts` modułu | dodatkowo testy modułów, które go importują |

Po każdej zmianie uruchom też `npm run typecheck` i `npm run lint`. Pełne `npm run check`, `npm run verify` i `npm run e2e` są przeznaczone na punkty kontrolne z planu i przed publikacją.

## Zasady kodu
- Importuj z innego modułu tylko skrótem `#nazwa` (prowadzi do jego `index.ts`) i zgodnie z tabelą zależności w ARCHITEKTURA.md.
- `engine`, `game` i `progress` nie używają DOM, `Date.now()` ani `Math.random()`. Czas i losowość przychodzą jako parametry.
- Importy względne mają rozszerzenie `.ts` lub `.tsx`, bo CLI uruchamia Node bez kompilacji.
- Jedna technika solvera to jeden plik i jeden plik testów.
- Teksty dla gracza są po polsku i tylko w `src/ui`. Nazwy w kodzie są po angielsku.
- Zmiana kształtu zapisanych danych wymaga podniesienia wersji i migracji z testem.
- Nie edytuj opublikowanego banku codziennych wyzwań.
- Nie dodawaj zależności, analityki ani zapytań sieciowych bez zgody właściciela.
- Repozytorium jest publiczne: żadnych danych osobowych w kodzie, dokumentach ani commitach.

## Po zakończeniu etapu
- Zaktualizuj kolumnę „Stan” w PLAN.md.
- Jeśli zmieniło się zachowanie lub architektura, popraw odpowiedni dokument w tej samej zmianie.
