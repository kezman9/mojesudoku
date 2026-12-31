# Opis działania

Główna odbiorczyni to seniorka grająca na telefonie i tablecie z Androidem. Gdy wygoda i liczba funkcji się wykluczają, wygrywa wygoda.

## Ekrany

- **Główny:** „Kontynuuj grę” (jeśli jest rozpoczęta), „Nowa gra”, codzienne wyzwanie, seria dni oraz przejścia do kalendarza, statystyk i ustawień.
- **Wybór poziomu:** Łatwy, Średni, Trudny, Ekspert, Mistrzowski, Ekstremalny. Wszystkie dostępne od razu.
- **Gra:** plansza, klawiatura cyfr oraz przyciski Cofnij, Wymaż, Notatki i Wskazówka. W prawym górnym rogu bordowy „Zakończ”.
- **Podsumowanie:** gratulacje, czas i punkty (zależnie od ustawienia).
- **Kalendarz wyzwań, Statystyki, Ustawienia.**

## Gra

### Wpisywanie
- Domyślnie: dotknij pola, potem cyfry. W ustawieniach można włączyć kolejność odwrotną, czyli najpierw cyfra, potem kolejne pola. W tej kolejności dotknięcie poprawnie wypełnionego pola tylko je wybiera.
- Cyfry z planszy startowej są zablokowane i wyglądają inaczej niż wpisane.
- Cyfra poprawnie wpisana 9 razy znika z klawiatury (można to wyłączyć).
- Cofnij działa bez limitu kroków, również po ponownym otwarciu aplikacji.

### Kończenie gry
- Strzałka w lewym górnym rogu wychodzi na ekran główny i zachowuje grę.
- Domek na ekranie głównym prowadzi do Polany (https://kezman9.github.io/), wspólnej strony z grami. Nie ma go w trakcie gry.
- „Zakończ” po potwierdzeniu usuwa grę bez żadnych skutków dla statystyk i serii dni, np. po wybraniu złego poziomu. Zakończone tak wyzwanie wraca do stanu nierozpoczętego.

### Notatki
- Przycisk Notatki przełącza tryb i wyraźnie pokazuje, że jest włączony.
- Po wpisaniu poprawnej cyfry znika ona z notatek w tym samym rzędzie, kolumnie i bloku (można to wyłączyć).
- Na telefonie pole ma około 8 mm szerokości, czyli niecałe 3 mm na jedną notatkę, więc notatki muszą być małe. Dlatego notatki wybranego pola są powtórzone dużą czcionką nad klawiaturą.

### Podświetlenia
- Rząd, kolumna i blok wybranego pola.
- Wszystkie cyfry takie same jak wybrana.
- Duplikaty w rzędzie, kolumnie lub bloku.

### Błędy
- Cyfra niezgodna z rozwiązaniem jest od razu oznaczona kolorem **i** znakiem, żeby nie polegać na samym kolorze.
- Domyślnie nie ma limitu błędów. W ustawieniach można włączyć limit 3. Trzeci błąd zatrzymuje grę i czas: można wtedy grać dalej bez limitu albo zacząć tę samą planszę od nowa.

### Wskazówka
1. **Pierwsze dotknięcie** podświetla pole i ogólnie podpowiada, czego w nim szukać, bez zdradzania cyfry.
2. **Drugie dotknięcie** podaje cyfrę i wyjaśnia prostym językiem, skąd wynika.
3. **Trzecie dotknięcie** wpisuje tę cyfrę.

W ustawieniach można wybrać „Od razu cyfra”, co pomija pierwszy krok. Po zamknięciu wskazówki wskazane pole zostaje wybrane, żeby można było od razu samemu wpisać cyfrę. Cyfra wpisana samodzielnie daje punkty.

Wyjaśnienie zastępuje na chwilę klawiaturę cyfr. Gdy do cyfry prowadzi kilka kroków, przycisk „Dalej” (lub kolejne dotknięcia Wskazówki) pokazuje je po kolei: pola wzorca są zaznaczone, a pola, w których cyfra odpada, przekreślone.

Jeśli na planszy jest błąd, wskazówka w obu trybach najpierw go pokazuje, a drugie dotknięcie wymazuje błędną cyfrę. Liczba wskazówek nie jest ograniczona.

### Czas i punkty
Jedno ustawienie z trzema opcjami:

| Opcja | Podczas gry | Podsumowanie |
|---|---|---|
| Na końcu (domyślna) | ukryte | widoczne |
| Zawsze widoczne | widoczne | widoczne |
| Zawsze ukryte | ukryte | ukryte |

Czas jest mierzony zawsze i trafia do statystyk. Zatrzymuje się, gdy aplikacja jest w tle lub gra jest wstrzymana.

**Punktacja:** każde samodzielnie i bezbłędnie wypełnione pole daje punkty bazowe, a każdy ukończony rząd, kolumna i blok dodatkowo dwukrotność bazy. Pole wypełnione wskazówką lub po błędzie daje 0. Punktów nie odejmujemy i nie karzemy za wolną grę.

| Łatwy | Średni | Trudny | Ekspert | Mistrzowski | Ekstremalny |
|---|---|---|---|---|---|
| 10 | 15 | 20 | 30 | 40 | 50 |

## Codzienne wyzwanie
- Jedna plansza na dzień i poziom, wyznaczana z daty, więc działa offline i jest taka sama na telefonie i tablecie.
- Poziom ustawia się w ustawieniach, domyślnie Średni. Rozpoczęte wyzwanie zachowuje swój poziom.
- Opuszczone dni można nadrobić z kalendarza. Przyszłe dni są zablokowane.
- Ukończonego wyzwania nie można zagrać ponownie. Kalendarz pokazuje jego poziom, czas i punkty (czas i punkty zależnie od ustawienia).

## Seria dni
Dzień zalicza się po ukończeniu dowolnej planszy. Wyzwanie nadrobione z kalendarza liczy się do dnia, w którym zostało ukończone.

## Statystyki
Dla każdego poziomu: liczba ukończonych gier oraz najlepszy i średni czas. Do czasów liczą się wszystkie ukończone gry, także te ze wskazówkami.

## Zapis
- Gra zapisuje się po każdym ruchu. Po zamknięciu aplikacji wraca się dokładnie w to samo miejsce.
- Zapisana może być jedna zwykła gra oraz rozpoczęte wyzwania z różnych dni. Rozpoczęcie nowej gry przy niedokończonej wymaga potwierdzenia.
- **Dane są osobne na każdym urządzeniu.** Gry rozpoczętej na telefonie nie da się dokończyć na tablecie, a statystyki się nie sumują.

## Ustawienia

| Ustawienie | Domyślnie |
|---|---|
| Motyw: jasny / ciemny | jasny |
| Rozmiar cyfr: normalny / większy / największy | większy |
| Wskazówka: najpierw miejsce / od razu cyfra | najpierw miejsce |
| Czas i punkty: na końcu / zawsze / nigdy | na końcu |
| Poziom codziennego wyzwania | Średni |
| Dźwięki | włączone |
| Animacje | włączone |
| Limit 3 błędów | wyłączony |
| Najpierw cyfra, potem pole | wyłączone |
| Ukrywanie wykorzystanych cyfr | włączone |
| Automatyczne usuwanie notatek | włączone |
| Podświetlanie obszaru i takich samych cyfr | włączone |
| Nie wygaszaj ekranu podczas gry | włączone |

Zmiany działają od razu. Dźwięki towarzyszą wpisaniu cyfry, błędowi, ukończeniu rzędu, kolumny lub bloku oraz całej planszy. Animacje podświetlają ukończony obszar i ożywiają gratulacje. Aplikacja ich nie pokazuje także wtedy, gdy ograniczono je w systemie.

## Telefon, tablet i komputer
To jedna aplikacja pod jednym adresem. Układ dobiera się sam do rozmiaru okna:

- **Pionowo:** plansza na całą szerokość, pod nią klawiatura cyfr w dwóch rzędach, dzięki czemu przyciski są większe.
- **Poziomo i na komputerze:** plansza po lewej, klawiatura i przyciski po prawej.
- **Klawiatura na komputerze:** strzałki, cyfry 1–9, `Delete` wymazuje, `N` włącza notatki, `H` daje wskazówkę, `Ctrl+Z` cofa.

## Poza pierwszą wersją
Synchronizacja między urządzeniami, konta, rankingi, inne języki, sudoku w innych rozmiarach.
