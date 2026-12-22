# Kontrola zdjęć hero (od 20.12.2026)

Kafle poradnika (`src/components/PoradnikSection.astro`): 3 pierwsze mają zdjęcie w proporcji 16:9, pozostałe 16:10. Zdjęcie zawsze wypełnia całą szerokość kafla, a kafel przycina je z góry i z dołu albo z boków. Hero 1200 × 675 px mieści się w pierwszym rzędzie w całości.

## Kadr w kaflu

Kafel pokazuje środek zdjęcia. Gdy środek ucina urządzenie (zdjęcie pionowe, ciasny kadr), dopisać we frontmatterze artykułu `heroKadr: 0–100`: 0 = widoczna góra zdjęcia, 50 = środek, 100 = dół. Gdy urządzenie jest w kaflu za małe: `heroZoom: 1–4` powiększa zdjęcie w kaflu, a `heroKadrX: 0–100` przesuwa kadr w poziomie (0 = lewa strona, 100 = prawa). Plik zdjęcia zostaje bez zmian. Przykład: `heroKadr: 44` w `jak-wyglada-montaz-klimatyzacji.mdx`.

## Komenda (z katalogu projektu)

```
npm run hero
```

albo `node tools/hero/hero.cjs`. Narzędzie niczego nie zmienia. Sprawdza hero każdego artykułu z `src/content/blog/` i kończy się błędem, gdy zdjęcie nie ma 1200 × 675 px albo pliku brakuje.

Uruchamiać po dodaniu artykułu lub podmianie hero, przed commitem.

## Wyjątki

`wyjatki.json` – artykuły, których hero świadomie ma inny format, z powodem. Narzędzie wypisuje je jako „ZNANE WYJĄTKI” i nie zgłasza błędu. Nowy wpis tylko za zgodą właściciela. Po podmianie zdjęcia na 1200 × 675 wpis usunąć (narzędzie o tym przypomni).

## Skąd brać dobre hero

Zdjęcie poziome, z zapasem wokół urządzenia: jednostka zajmuje najwyżej ok. 60% wysokości kadru. Z pionowego, ciasnego zdjęcia nie da się wyciąć kadru 16:9 z całą jednostką.
