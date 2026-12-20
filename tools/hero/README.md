# Kontrola zdjęć hero (od 20.12.2026)

Kafle poradnika (`src/components/PoradnikSection.astro`) mają proporcje 16:9 i pokazują zdjęcie hero zawsze w całości (`object-fit: contain`). Hero w formacie 1200 × 675 px wypełnia kafel. Każdy inny format dostaje po bokach jasnoszare pasy.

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
