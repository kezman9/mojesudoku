# Plan wdrożenia

Każdy etap kończy się działającym fragmentem i testami **tylko zmienianego modułu**. Pełny zestaw testów uruchamiamy w punktach kontrolnych (PK).

| Etap | Wynik | Testy na koniec | Stan |
|---|---|---|---|
| 0. Szkielet | Pusta aplikacja, granice modułów, polecenia | `check`, `build` | gotowe |
| 1. Podstawy silnika | Plansza, `bruteforce`, losowość, przekształcenia | `test:engine` | do zrobienia |
| 2. Solver logiczny | Wszystkie techniki i klasyfikator | `test:engine` | do zrobienia |
| 3. Generator i CLI | Po 50 poprawnych plansz na poziom (**PK1**) | `test:engine`, `verify` | do zrobienia |
| 4. Źródła plansz | Bank, wyzwanie, zapas, Web Worker | `test:puzzles` | do zrobienia |
| 5. Logika gry | Ruchy, notatki, cofanie, błędy, punkty, wskazówki | `test:game` | do zrobienia |
| 6. Zapis i postępy | Autosave, statystyki, seria dni | `test:storage`, `test:progress` | do zrobienia |
| 7. Ekran gry | Pełna rozgrywka na telefonie, tablecie i PC | `test:ui` | do zrobienia |
| 8. PWA i publikacja | Wczesna wersja na prawdziwym telefonie (**PK2**) | `check`, `e2e` | do zrobienia |
| 9. Pozostałe ekrany | Wyzwania, statystyki, ustawienia, dźwięki | `test:ui`, `test:platform` | do zrobienia |
| 10. Poprawki po próbach | Wersja 1.0 (**PK3**) | `check`, `verify`, `e2e` | do zrobienia |

Etapy 1–4 oraz 5–6 są w dużej mierze niezależne: logika gry potrzebuje z silnika tylko planszy, typów i kroków solvera.

## Warunki ukończenia

### 0. Szkielet
- Wymaga zainstalowanego Node.js w wersji LTS.
- Każdy moduł z [ARCHITEKTURA.md](ARCHITEKTURA.md) ma folder, `index.ts` i polecenie testowe.
- Niedozwolony import i użycie DOM w silniku kończą się błędem, co sprawdzamy celowym naruszeniem.

### 1. Podstawy silnika
- `bruteforce` rozróżnia plansze z 0, 1 i wieloma rozwiązaniami.
- To samo ziarno daje ten sam wynik.

### 2. Solver logiczny
- Techniki dochodzą pojedynczo, każda z własnym testem: Hidden Single, Naked Single, Locked Candidates, pary, trójki, X-Wing, Swordfish, XY-Wing.
- Żaden krok nie skreśla cyfry z rozwiązania.

### 3. Generator i CLI (PK1)
- `npm run verify` przechodzi dla 6 × 50 plansz.
- Znamy medianę i maksimum czasu generowania na każdym poziomie. Jeśli najwyższe poziomy są zbyt wolne na telefon, ich zapas pochodzi z banku.

### 4. Źródła plansz
- Bank ma około 200 plansz na poziom i przechodzi tę samą weryfikację co `verify`.
- Wyzwanie dla danej daty i poziomu jest zawsze takie samo.
- Nowa gra startuje bez czekania, także przy pustym zapasie.

### 5. Logika gry
- Testy obejmują cofanie z przywracaniem notatek, wskazówkę przy błędnej planszy i brak możliwości nabijania punktów cofaniem.

### 6. Zapis i postępy
- Uszkodzony lub starszy zapis nie przerywa startu.
- Seria dni działa poprawnie przy zmianie miesiąca, roku i czasu letniego.

### 7. Ekran gry
- Od szerokości 360 px nic nie wymaga przewijania ani powiększania.
- Przyciski mają co najmniej 48 px. Wyjątkiem są pola planszy, których rozmiar ogranicza szerokość telefonu.
- Tekst i cyfry mają kontrast co najmniej 7:1 w obu motywach.

### 8. PWA i publikacja (PK2)
- Aplikacja instaluje się na telefonie i tablecie z Androidem i działa w trybie samolotowym.
- Po zamknięciu w trakcie gry wraca w to samo miejsce.
- Pierwsza próba z docelową użytkowniczką, zanim powstaną dodatki.

### 9. Pozostałe ekrany
- Działają wszystkie ustawienia z [FUNKCJE.md](FUNKCJE.md).

### 10. Poprawki po próbach (PK3)
- Uwagi z używania na prawdziwych urządzeniach są wprowadzone lub świadomie odłożone.

## Potrzebne od właściciela

| Kiedy | Co |
|---|---|
| Etap 0 | Zgoda na instalację Node.js LTS |
| Etap 8 | Publiczne repozytorium na GitHubie i włączone GitHub Pages |
| Etapy 8 i 10 | Próba na telefonie i tablecie |
