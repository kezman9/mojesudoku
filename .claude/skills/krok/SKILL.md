---
name: krok
description: Realizuje jeden etap z planu wdrożenia MojeSudoku, np. /krok 3
argument-hint: "[numer etapu]"
disable-model-invocation: true
---

# Realizacja etapu z planu

Podany numer etapu: „$ARGUMENTS”

## 1. Ustal etap
- Przeczytaj `docs/PLAN.md`. Bez podanego numeru weź pierwszy etap, który nie ma stanu „gotowe”.
- Jeśli takiego numeru nie ma w planie, pokaż listę etapów ze stanem i zapytaj, który wybrać.
- Jeśli etap jest już gotowy, powiedz to i zapytaj, co ma być zrobione.
- Jeśli wcześniejszy etap, od którego ten zależy, nie jest gotowy, powiedz którego brakuje i zapytaj, czy zacząć od niego.

## 2. Przygotuj się
- Sprawdź `git status`. Niezapisane zmiany mogą pochodzić z poprzedniej sesji, więc ich nie usuwaj ani nie cofaj.
- Przeczytaj z dokumentacji tylko to, co dotyczy tego etapu (wskazuje to `CLAUDE.md`), oraz kod modułów, których użyjesz.
- Jeśli etap wymaga czegoś od właściciela (tabela na końcu planu), poproś o to na początku.
- W kilku zdaniach napisz, co powstanie. Pytaj tylko o decyzje, których nie rozstrzyga dokumentacja.

## 3. Zrób tylko ten etap
- Trzymaj się zasad i granic modułów z `CLAUDE.md`.
- Pisz testy razem z kodem. Przy pierwszych testach modułu usuń `--passWithNoTests` z jego polecenia w `package.json`.
- Zauważone sprawy spoza etapu wypisz na końcu, zamiast je wdrażać.

## 4. Sprawdź
- Uruchom testy z wiersza tego etapu w tabeli planu oraz `npm run typecheck` i `npm run lint`.
- Przejdź po kolei warunki ukończenia etapu i każdy potwierdź testem lub uruchomieniem.
- Zmiany widoczne na ekranie obejrzyj w przeglądarce w rozmiarze telefonu, tabletu i komputera.

## 5. Zakończ
- Ustaw stan etapu na „gotowe” tylko wtedy, gdy spełnione są wszystkie warunki. W przeciwnym razie wpisz „w toku” i napisz, czego brakuje.
- Popraw dokumenty, jeśli zmieniło się zachowanie lub architektura.
- Podsumuj krótko: co działa, wyniki testów, co właściciel może sam wypróbować i jaki jest następny krok.
- Zaproponuj commit z gotowym opisem. Commit i wypchnięcie wykonaj dopiero po zgodzie.
