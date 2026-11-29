# Linkowanie wewnętrzne – system (od 30.11.2026)

Narzędzie przeniesione z projektu udraznianiekanalizacji.eu i dostosowane do klimatyzacji. Pilnuje trzech rzeczy na podstronach lokalnych i usługowych:

1. **Zdanie o sąsiadach** – w sekcji o okolicy („Osiedla i okolice”, „… i okolice”) każda podstrona dzielnicowa linkuje do 3 najbliższych dzielnic tej samej usługi, podstrona miejska do 3 najbliższych miast. Anchory odmienione („montaż klimatyzacji na Targówku”), nigdy mianownik obcej dzielnicy. Każde zdanie inne.
2. **Karty poradnika** – sekcja `PoradnikSection` z maks. 2–3 artykułami dobranymi po miejscu zlecenia i usłudze; słownictwo wg reguły 8a z `CLAUDE.md` (montaż ≠ serwis). Strona główna pokazuje wszystkie artykuły, bez zmian.
3. **Rejestr artykułów** – każdy artykuł z `src/content/blog/` ma usługę i miejsce zlecenia do potwierdzenia przez właściciela.

## Pliki

- `dane/miejsca.json` – dzielnice i miasta ze współrzędnymi (do liczenia „najbliższe”).
- `dane/strony.json` – rejestr podstron: usługa (`montaz` / `serwis`), miejsce, anchor (odmieniony), preferencje kart.
- `dane/sasiedzi.json` – ZATWIERDZONA mapa sąsiedztwa (do 3 celów na stronę) + zdanie z `{a} {b} {c}`. Liczba znaczników w zdaniu musi być równa liczbie celów.
- `dane/artykuly.json` – rejestr artykułów: usługa (`montaz` / `serwis` / `oba`), miejsce, skąd rozpoznane, `potwierdzone`.
- `dane/hub.json` – zdania z linkiem do strony zbiorczej `/klimatyzacja-warszawa`.
- `linkowanie.cjs` – narzędzie.

## Komendy (z katalogu projektu)

```
node tools/linkowanie/linkowanie.cjs status              # raport: co niezagospodarowane, co zrobić
node tools/linkowanie/linkowanie.cjs artykuly --zapisz   # dopisz nowe artykuły do rejestru (do potwierdzenia)
node tools/linkowanie/linkowanie.cjs sasiedzi --apply    # wstaw/odśwież zdania o sąsiadach na stronach
node tools/linkowanie/linkowanie.cjs karty --apply       # wstaw/odśwież karty poradnika na stronach
node tools/linkowanie/linkowanie.cjs hub --apply         # wstaw/odśwież link do /klimatyzacja-warszawa
```

Bez `--apply` / `--zapisz` nic nie jest zmieniane. Po każdym `--apply`: `npm run build` i kontrola linków.

## Które strony narzędzie widzi

Pliki `src/pages/*.astro` o nazwie zaczynającej się od `montaz-klimatyzacji-`, `serwis-klimatyzacji`, `przeglad-klimatyzacji`, `czyszczenie-klimatyzacji`, `naprawa-klimatyzacji`, `odgrzybianie-klimatyzacji`. Slug z `montaz-` to usługa `montaz`, pozostałe to `serwis`. Nowy rodzaj sluga dopisać w funkcji `lokalnaStrona` w `linkowanie.cjs`.

## Słownictwo (reguła 8a)

- na stronach `montaz` nie pojawi się karta artykułu, który w tytule lub opisie ma: serwis, przegląd, czyszczenie, odgrzybianie, naprawa, nabijanie, uzupełnienie czynnika;
- na stronach `serwis` nie pojawi się karta artykułu, który w tytule lub opisie ma: montaż, montować, montażysta, instalacja klimatyzacji.

Artykuł, który miesza oba zestawy słów, nie trafi na żadną podstronę. `status` wypisuje takie artykuły; naprawa = zmiana tytułu lub opisu albo link z artykułu do strony głównej.

## Nowa podstrona lokalna – co zrobić

1. Dopisać ją do `dane/strony.json` (usługa, miejsce, anchor odmieniony). Jeśli miejsca nie ma w `dane/miejsca.json`, dopisać je ze współrzędnymi i typem (`dzielnica` / `miasto`). `status` podpowiada miejsce ze sluga, najbliższych sąsiadów wg współrzędnych i strony, dla których nowa strona jest teraz wśród 3 najbliższych – tam rozważyć podmianę celu w `dane/sasiedzi.json`.
2. Dopisać wpis w `dane/sasiedzi.json` z nowym, inaczej sformułowanym zdaniem.
3. `sasiedzi --apply`, `karty --apply`, build, kontrola.
4. `status` pokaże też artykuły, które czekały na tę stronę.

Zdanie o sąsiadach trafia po ostatnim akapicie sekcji, której H2 zawiera „okolic”, „Osiedla”, „Dojazd” albo „Obszar działania”. Strona bez takiej sekcji dostanie komunikat `BRAK SEKCJI O OKOLICY` i nie zostanie zmieniona.

## Nowy artykuł – co zrobić

1. Tytuł i opis bez mieszania słownictwa montaż/serwis, inaczej artykuł nie trafi do żadnej karty.
2. `artykuly --zapisz` → w `dane/artykuly.json` sprawdzić usługę i miejsce (rozpoznane z tytułu/opisu albo z kontekstu treści, NIE ze zdań o zasięgu) i ustawić `potwierdzone: true`.
3. `karty --apply`, build.
4. W treści realizacji: link z miejsca zlecenia do podstrony tej dzielnicy.

## Uwaga: `karty --apply` przelicza WSZYSTKIE strony

Dobór kart wyrównuje liczbę linków na artykuł w całym serwisie, więc jedna nowa strona lub artykuł może zmienić karty na wielu stronach. Po każdym `karty --apply` sprawdzić `git diff --stat`.

Karty wstawiane są jako `<PoradnikSection slugs={[...]} />` przed komentarzem `<!-- FAQ -->`, a gdy go nie ma – przed `</Default>`. Komponent `src/components/PoradnikSection.astro` bez `slugs` pokazuje wszystkie artykuły (tak działa strona główna).

## Stan na 30.11.2026

Zarejestrowane 3 podstrony (`montaz-klimatyzacji-mokotow`, `-targowek`, `-wesola`) i 3 artykuły (niepotwierdzone). `dane/sasiedzi.json` i `dane/hub.json` są puste – żadnej strony narzędzie jeszcze nie zmieniło. Przy 3 podstronach „najbliższe” dzielnice leżą 10–15 km od siebie, więc zdania o sąsiadach mają sens dopiero po dodaniu kolejnych podstron.
