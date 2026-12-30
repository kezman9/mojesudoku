# MojeSudoku

Sudoku na telefon, tablet i komputer, zaprojektowane z myślą o seniorach: duże cyfry, wysoki kontrast, spokojny ekran, zero reklam. Działa offline jako PWA i nie wysyła żadnych danych.

**Zagraj:** https://kezman9.github.io/mojesudoku/. W Chrome na Androidzie wybierz z menu „Dodaj do ekranu głównego”, a potem „Zainstaluj”.

**Stan:** działa pełna gra, także bez internetu. Brakuje jeszcze części ekranów. Postęp prac pokazuje [docs/PLAN.md](docs/PLAN.md).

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

| Polecenie | Działanie |
|---|---|
| `npm run dev` | Uruchamia aplikację lokalnie pod adresem http://localhost:5173/mojesudoku/ |
| `npm run test:<moduł>` | Testuje jeden moduł, np. `test:engine` |
| `npm run check` | Typy, lint i wszystkie testy jednostkowe |
| `npm run verify` | Generuje i weryfikuje po 50 plansz na poziom |
| `npm run build:bank -- --version <numer>` | Tworzy zapas plansz dołączany do aplikacji |
| `npm run build` | Buduje wersję do publikacji |
| `npm run e2e` | Buduje aplikację i sprawdza główne ścieżki w Edge, który musi być zainstalowany |

W Claude Code polecenie `/krok 3` uruchamia etap 3 z planu, a samo `/krok` pierwszy nieukończony.
