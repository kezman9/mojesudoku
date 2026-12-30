# MojeSudoku

Sudoku na telefon, tablet i komputer, zaprojektowane z myślą o seniorach: duże cyfry, wysoki kontrast, spokojny ekran, zero reklam. Działa offline jako PWA i nie wysyła żadnych danych.

**Stan:** gotowy jest szkielet projektu, samej gry jeszcze nie ma. Postęp prac pokazuje [docs/PLAN.md](docs/PLAN.md).

## Dokumentacja

| Plik | Co zawiera |
|---|---|
| [docs/FUNKCJE.md](docs/FUNKCJE.md) | Jak aplikacja działa z punktu widzenia gracza |
| [docs/ARCHITEKTURA.md](docs/ARCHITEKTURA.md) | Moduły, zależności, zapis danych, technologie |
| [docs/SILNIK.md](docs/SILNIK.md) | Solver, klasyfikator trudności, generator, skrypt CLI |
| [docs/PLAN.md](docs/PLAN.md) | Etapy wdrożenia i warunki ich ukończenia |
| [CLAUDE.md](CLAUDE.md) | Zasady pracy dla agenta, w tym które testy uruchamiać |

## Polecenia

Wymagany jest Node.js 24 lub nowszy. Przed pierwszym użyciem uruchom `npm install`.

`verify` powstanie w etapie 3, `build:bank` w etapie 4, a `e2e` w etapie 8.

| Polecenie | Działanie |
|---|---|
| `npm run dev` | Uruchamia aplikację lokalnie |
| `npm run test:<moduł>` | Testuje jeden moduł, np. `test:engine` |
| `npm run check` | Typy, lint i wszystkie testy jednostkowe |
| `npm run verify` | Generuje i weryfikuje po 50 plansz na poziom |
| `npm run build:bank` | Tworzy zapas plansz dołączany do aplikacji |
| `npm run build` | Buduje wersję do publikacji |

W Claude Code polecenie `/krok 3` uruchamia etap 3 z planu, a samo `/krok` pierwszy nieukończony.
