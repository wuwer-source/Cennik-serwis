# WUWER.pl — Karta Cennika Usług Serwisowych

Edytowalny formularz karty cennika usług serwisowych firmy **WUWER.pl** z podglądem A4 do druku **PDF**, eksportem do pliku **Word (.docx)** oraz zapisem i odczytem konfiguracji w formacie **JSON**.

## Funkcje aplikacji

- **Szybka edycja stawek i waluty** — bezpośrednia edycja w panelu bocznym lub kliknięcie dowolnej stawki na karcie A4, przełączanie waluty (`EUR`, `PLN`, `USD`) oraz waloryzacja procentowa (`-10%`, `-5%`, `+5%`, `+10%`, własny `%`).
- **Szata graficzna A4 gotowa do wydruku** — wierny układ karty serwisowej z lewym panelem logo `WUWER.pl`, sekcją `HOTLINE 24h`, czerwoną linią podziału, tabelami stawek godzinowych ze scaloną kolumną niedzielno-świąteczną, warunkami dodatkowymi, podpisem oraz stopką rejestrową.
- **Drukowanie / zapis PDF** — przycisk `Drukuj / Zapisz PDF` formatuje czysty arkusz A4 (`@media print`) z pominięciem panelu edycyjnego.
- **Eksport Word (.docx)** — generator pliku `.docx` odwzorowujący dwukolumnową strukturę, tabele, logo oraz stopkę.
- **Zapis i odczyt JSON** — automatyczny zapis w przeglądarce (`localStorage`) oraz eksport i import pełnej konfiguracji cennika do pliku `.json`.

## Uruchomienie lokalne

```bash
npm install
npm run dev
```

## Weryfikacja i kompilacja

```bash
npm run lint
npm run build
```

Projekt zawiera automatyczny workflow GitHub Actions (`.github/workflows/deploy.yml`), który kompiluje i publikuje aplikację po każdym wypchnięciu zmian na gałąź `main` lub `master`.
