# Architektura

Aplikacja działa w całości w przeglądarce, bez serwera. Logika jest oddzielona od interfejsu, a każdy moduł ma własne testy i jedno wejście publiczne (`index.ts`).

## Technologie

| Obszar | Wybór | Powód |
|---|---|---|
| Język | TypeScript 6 w trybie `strict` | Typy pilnują granic między modułami. Wersja 7 dopiero, gdy obsłuży ją `typescript-eslint` |
| Interfejs | React + Vite | Wiele ekranów i stanów; dojrzałe narzędzia |
| Stan gry | Czysty reducer, bez biblioteki stanu | Da się testować bez przeglądarki |
| PWA | `vite-plugin-pwa` | Instalacja, praca offline, aktualizacje |
| Testy | Vitest, osobny projekt na moduł | Uruchamianie testów jednego modułu |
| Testy w przeglądarce | Playwright, kilka scenariuszy | Tylko główne ścieżki, przed publikacją |
| Style | Zwykły CSS ze zmiennymi | Motywy i rozmiary cyfr bez dodatkowej biblioteki |
| Publikacja | GitHub Actions → GitHub Pages | Automatycznie po wypchnięciu kodu |

## Moduły

```
src/
  engine/     solvery, techniki, klasyfikator, generator, przekształcenia
  puzzles/    bank plansz, codzienne wyzwanie, zapas, Web Worker
  game/       stan rozgrywki: ruchy, notatki, cofanie, błędy, punkty, wskazówki
  progress/   statystyki, seria dni, kalendarz wyzwań
  storage/    zapis w localStorage, wersje danych, migracje
  platform/   dźwięk, blokada wygaszania ekranu, trwały zapis, aktualizacje PWA
  ui/         komponenty i ekrany React, motywy, polskie teksty
  app/        złożenie modułów i nawigacja
cli/          verify.ts, build-bank.ts
config/       granice modułów i ich testy
e2e/          scenariusze Playwright
public/       ikony aplikacji (źródło: icon.svg)
```

### Dozwolone zależności

| Moduł | Może importować |
|---|---|
| `engine` | nic |
| `puzzles` | `engine` |
| `game` | `engine` |
| `progress` | `engine` (tylko typy) |
| `storage` | typy z `engine`, `puzzles`, `game`, `progress` |
| `platform` | nic |
| `ui` | `engine` (tylko typy), `game`, `progress` |
| `app` | wszystko |
| `cli` | `engine`, `puzzles` |

Zasady pilnowane automatycznie:

- Import z innego modułu tylko przez jego `index.ts`, skrótem `#nazwa`, np. `import { solve } from '#engine'` (reguła ESLint). Skróty są w `package.json`, w polu `imports`.
- Tabela powyżej jest zapisana w kodzie w `config/boundaries.ts` i ma własne testy. Oba miejsca zmieniamy razem.
- `engine`, `game` i `progress` kompilują się bez typów DOM (`tsconfig.pure.json`), więc użycie `window` lub `localStorage` jest błędem kompilacji.
- Czas i losowość są przekazywane jako parametry, dzięki czemu testy są powtarzalne.

Typ i domyślne wartości ustawień są w `game`, bo potrzebują ich `ui` i `storage`.

`puzzles` nie zna `localStorage`. Definiuje interfejs magazynu zapasu, który `app` łączy z modułem `storage`.

## Przepływ podczas gry

1. Dotknięcie w `ui` wysyła akcję, np. `placeDigit`.
2. Reducer w `game` zwraca nowy stan.
3. `app` przekazuje stan do `storage`, a skutek ruchu (`effectOf` z `game`) zamienia na dźwięk z `platform`.
4. `ui` rysuje planszę. Podświetlenia i punkty są wyliczane ze stanu, a nie przechowywane osobno.

Otwarta gra ma obok stanu dzień wyzwania albo `null`. Od tego zależy, czy `app` zapisuje ją jako zwykłą grę, czy jako wyzwanie.

Generator pracuje w Web Workerze, więc nie blokuje ekranu.

## Zapis danych

| Klucz | Zawartość |
|---|---|
| `mojesudoku:game` | Bieżąca zwykła gra z historią ruchów |
| `mojesudoku:daily` | Rozpoczęte wyzwania i wyniki ukończonych (bez planszy) według daty |
| `mojesudoku:progress` | Statystyki i seria dni |
| `mojesudoku:settings` | Ustawienia |
| `mojesudoku:stock` | Zapas wygenerowanych plansz |

- Przedrostek jest konieczny: wszystkie strony projektów jednego konta GitHub Pages mają wspólny `localStorage`.
- Zapis następuje po każdym ruchu oraz przy ukryciu aplikacji i wyjściu z ekranu gry, razem z czasem. Pokazana wskazówka nie jest zapisywana.
- Każdy wpis ma numer wersji. Nowsza aplikacja migruje starsze dane.
- Uszkodzony wpis nie blokuje startu: wraca do wartości domyślnych, a pozostałe klucze zostają nietknięte.
- Aplikacja prosi przeglądarkę o trwałe przechowywanie (`navigator.storage.persist`). Wyczyszczenie danych przeglądarki i tak usuwa zapis.

## PWA i publikacja

- Adres to podfolder konta GitHub Pages, więc `base`, `scope` i `start_url` muszą zawierać nazwę repozytorium z zachowaniem wielkości liter.
- Po pierwszym otwarciu wszystkie pliki, łącznie z bankiem plansz, są dostępne offline.
- Nowa wersja jest wczytywana tylko na ekranie głównym, nigdy w trakcie gry. Pilnuje tego `platform/updates.ts`, a aplikacja szuka jej przy starcie i po każdym powrocie z tła.
- Każde wypchnięcie na `main` uruchamia `.github/workflows/publish.yml`. Publikacja wymaga przejścia `npm run check` i `npm run build`.
- `npm run e2e` uruchamiamy lokalnie przed publikacją. Używa zainstalowanego Edge i jednej przeglądarki naraz, żeby zmieścić się w pamięci słabszego komputera.

## Prywatność

Brak reklam, analityki, kont i zapytań do zewnętrznych serwerów. Czcionki są systemowe, a dźwięki aplikacja składa sama z tonów (Web Audio), bez plików. Repozytorium jest publiczne, więc nie umieszczamy w nim danych osobowych.
