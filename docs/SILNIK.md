# Silnik sudoku

Moduł `src/engine`: czysty TypeScript bez DOM, Reacta i `localStorage`. Działa tak samo w przeglądarce, w Web Workerze i w skrypcie CLI.

## Dwa niezależne solvery

| Solver | Do czego | Jak działa |
|---|---|---|
| `bruteforce` | Liczy rozwiązania i przerywa po znalezieniu drugiego | Nawroty na maskach bitowych, zaczyna od pola z najmniejszą liczbą kandydatów |
| `logic` | Rozwiązuje jak człowiek, wyznacza poziom, daje wskazówki | Techniki od najłatwiejszej, bez zgadywania |

Nie dzielą kodu rozwiązującego, więc jeden sprawdza drugi.

## Poziomy trudności

Poziom planszy to **najniższy poziom, którego techniki (razem z niższymi) wystarczają do jej pełnego rozwiązania**. Liczba cyfr startowych nie wpływa na klasyfikację.

| Poziom | Dochodzące techniki | Cyfry startowe |
|---|---|---|
| Łatwy | Hidden Single | co najmniej 38 |
| Średni | Naked Single | co najmniej 32 |
| Trudny | Locked Candidates, Naked Pair, Hidden Pair | bez progu |
| Ekspert | Naked Triple, Hidden Triple | bez progu |
| Mistrzowski | X-Wing | bez progu |
| Ekstremalny | Swordfish, XY-Wing | bez progu |

- Progi cyfr startowych to wygoda dla gracza, a nie kryterium trudności. Są wartościami początkowymi do skorygowania po próbach.
- Plansza, której nie rozwiązują wszystkie wymienione techniki, jest odrzucana. Dzięki temu żadna nie wymaga zgadywania.
- Solver nie używa technik zakładających jedno rozwiązanie (np. Unique Rectangle).

## Krok solvera

Każda technika to osobny plik w `src/engine/techniques` i funkcja o tym samym kształcie:

```ts
type Technique = (grid: CandidateGrid) => Step | null;

interface Step {
  technique: TechniqueId;
  cells: CellIndex[];           // pola tworzące wzorzec
  digits: Digit[];              // cyfry, których dotyczy
  units: UnitId[];              // rzędy, kolumny, bloki
  placements: Placement[];      // cyfry do wpisania, bez wynikających z nich skreśleń
  eliminations: Elimination[];  // kandydaci do skreślenia
}
```

Kolejność pól, cyfr i obszarów ma znaczenie dla objaśnień (np. w XY-Wing pierwsze jest pole środkowe) i jest opisana przy każdej technice.

`solveLogically` zawsze wybiera najłatwiejszą technikę, która coś daje. Po wyższy poziom sięga więc dopiero wtedy, gdy niższe nie wystarczają, i najtrudniejszy użyty krok wyznacza poziom planszy (`classify`).

Silnik zwraca same dane. Polskie objaśnienia powstają w UI, więc zmiana tekstu nie dotyka silnika.

**Wskazówka** to ciąg kroków od obecnej planszy do najbliższej cyfry, którą da się wpisać. Solver wylicza kandydatów z samych cyfr, a nie z notatek gracza, bo te mogą być błędne. `stepsToNextDigit` usuwa z ciągu kroki, bez których rozumowanie nadal się zgadza, żeby objaśnienie nie zawierało zbędnych skreśleń.

## Generator

1. Wylosuj pełną, poprawną planszę.
2. Usuwaj cyfry w losowej kolejności. Usunięcie zostaje tylko wtedy, gdy techniki do poziomu docelowego włącznie nadal rozwiązują planszę i nie przekroczono progu cyfr startowych.
3. Sklasyfikuj wynik. Jeśli poziom jest niższy od docelowego, zacznij od nowa.
4. Potwierdź jedyność rozwiązania solverem `bruteforce`.

Losowość pochodzi z generatora z ziarnem (`seed`), więc każdą planszę da się odtworzyć.

**Czas generowania** jednej planszy na komputerze (`npm run verify`, 50 plansz na poziom, 3 wątki):

| Poziom | Mediana | Maksimum |
|---|---|---|
| Łatwy | 4 ms | 38 ms |
| Średni | 58 ms | 0,5 s |
| Trudny | 42 ms | 0,3 s |
| Ekspert | 1,6 s | 10,5 s |
| Mistrzowski | 2,3 s | 13 s |
| Ekstremalny | 0,2 s | 0,9 s |

Najrzadsze są poziomy Ekspert i Mistrzowski, a nie Ekstremalny, bo XY-Wing występuje często. Na telefonie potrwają kilka razy dłużej, ale gracz na to nie czeka: plansza pochodzi z zapasu, a gdy go brakuje, z banku.

## Przekształcenia planszy

Zamiana cyfr miejscami, przestawianie rzędów i kolumn w obrębie pasów, przestawianie pasów oraz transpozycja nie zmieniają ani liczby rozwiązań, ani poziomu. Z jednej planszy powstaje więc bardzo wiele wyglądających inaczej.

## Skąd gra bierze planszę (`src/puzzles`)

1. **Zapas w telefonie:** 3 nowe plansze na poziom, uzupełniane w tle przez Web Worker.
2. **Bank w aplikacji:** około 200 sprawdzonych plansz na poziom. Użyta plansza jest losowo przekształcana, więc bank praktycznie się nie kończy.

**Codzienne wyzwanie** bierze planszę z banku i przekształca ją według daty i poziomu. Nie korzysta z generatora, bo jego poprawka zmieniałaby plansze z przeszłości. Z tego samego powodu bank wyzwań ma numer wersji i nie jest edytowany po publikacji. Nie zmieniamy też wtedy działania `random.ts` ani kolejności losowań w `transform.ts`, czego pilnują testy z wartościami zapisanymi na stałe.

Bank tworzy `npm run build:bank -- --version <numer>` (kilka minut). Skrypt sprawdza każdą planszę i nie nadpisuje istniejącej wersji.

## Skrypt weryfikujący

```
npm run verify -- --count 50 --seed 2026
```

Domyślnie 50 plansz na poziom, czyli 300. Dla każdej sprawdza, że:

- ma dokładnie 1 rozwiązanie według `bruteforce`,
- solver logiczny rozwiązuje ją do końca i otrzymuje to samo rozwiązanie,
- jej poziom jest zgodny z docelowym, a techniki niższych poziomów nie wystarczają,
- spełnia próg cyfr startowych,
- nie powtarza się w serii.

Wypisuje tabelę z wynikiem, czasem generowania (mediana i maksimum), liczbą cyfr startowych i udziałem technik. Przy błędzie podaje planszę i ziarno oraz kończy się kodem różnym od 0. Opcja `--level` ogranicza sprawdzanie do jednego poziomu.

## Testy modułu

- Każda technika: przykład, w którym działa, oraz podobny, w którym nie może zadziałać.
- Poprawność: na wygenerowanych planszach żaden krok nie skreśla cyfry należącej do rozwiązania.
- `bruteforce`: plansze z 0, 1 i wieloma rozwiązaniami.
- Przekształcenia zachowują poziom i jedyność rozwiązania.
- To samo ziarno daje tę samą planszę.
