# CLAUDE.md

## Opis projektu

Strona internetowa firmy świadczącej usługi montażu i serwisu klimatyzacji.
Domena: montazklimatyzacjiwarszawa.pl
Język strony: polski

## Gdzie leżą pliki (zmiana nazwy folderu 29.11.2026)

- **Folder projektu**: `C:\Users\lenovo\montazklimatyzacjiwarszawa.pl` (dawniej `montaz-serwis-klimatyzacji.pl`)
- **Repozytorium**: `kinsocha-organizacja/montazklimatyzacjiwarszawa.pl`, branch `main`
- **Marka**: Proklima; telefon wyłącznie 888 806 921
- Stara domena montaz-serwis-klimatyzacji.pl: `stara-domena/.htaccess` (301) i `server-dir` w workflow zostają pod starą nazwą

# Instrukcja tworzenia podstron (od 29.11.2026)

Reguły przeniesione z projektu udraznianiekanalizacji.eu i dostosowane do tematyki klimatyzacji. Trzy rodzaje stron:

| Rodzaj | Gdzie plik | Adres | Wzór |
|---|---|---|---|
| Usługowa lokalna (dzielnica, miasto) | `src/pages/<usluga>-<miejsce>.astro` | `/montaz-klimatyzacji-wesola` | strona wskazana w poleceniu, domyślnie `src/pages/montaz-klimatyzacji-wesola.astro` |
| Usługowa ogólna (bez miejsca w slugu) | `src/pages/<usluga>.astro` | np. `/serwis-klimatyzacji` | strona wskazana w poleceniu |
| Poradnikowa i realizacja | `src/content/blog/<slug>.mdx` | poradnik: `/blog/<slug>`; realizacja: `/realizacje/<slug>` | istniejący artykuł w `src/content/blog/` |

## Checklist – obowiązkowe elementy każdej nowej podstrony usługowej

1. **Plik .astro** w `src/pages/`, wzorowany 1:1 na stronie wskazanej przez właściciela (struktura HTML, klasy, tagi), layout `src/layouts/Default.astro`. Nie mieszać konwencji z innych podstron.

2. **Zdjęcia** – tylko gdy strona-wzór wyświetla zdjęcia poza hero (stan 30.11.2026: wzór Wesoła pokazuje wyłącznie `/img/balwanek.webp` w hero, więc nowe strony nie potrzebują dodatkowych plików). Jeśli wzór ma galerię: folder `public/img/[slug-bez-myslnikow-bez-polskich-znakow]/`, nazwy SEO zgodne z tematyką sluga (patrz 8b). Zdjęć nie przerabiać (bez rozmycia, filtrów, znaków wodnych); wolno tylko przyciąć i zapisać jako `.webp`.

3. **Navbar** – link w menu „Dzielnice” w `src/components/Navbar.astro`, potem `node scripts/sync-navbar.cjs` (aktualizuje strony `.html` w `public/`). Od razu, bez czekania na pytanie.

3a. **Wizytówka z mapą** – komponent `<Wizytowka … />` przed `<PoradnikSection … />` (opis w sekcji „Wizytówka Google firmy”).

4. **Lista dzielnic** – strona zbiorcza `/klimatyzacja-warszawa` została usunięta 10.12.2026 (celowała w tę samą frazę co strona główna; adres przekierowuje 301 na `/`, reguła 0w w `public/.htaccess`). Nie linkować do niej i nie odtwarzać jej bez polecenia; nowa podstrona dostaje link tylko w navbarze.

5. **FAQ** – sekcja `<h2>` z pytaniami o temat i miejsce strony, min. 4–5 pytań w formie ze wzoru (`<div class="faq-item">` z pytaniem w `<h3>`), PRZED końcowym CTA. Pytania i odpowiedzi trzymać w tablicy `faq` we frontmatterze i z niej generować zarówno HTML, jak i JSON-LD (wzór: `src/pages/montaz-klimatyzacji-ursynow.astro`). Pytania unikalne dla danej strony.

6. **Schema JSON-LD**:
   - gwiazdki w Google: `CreativeWorkSeries` + `aggregateRating` (nie `LocalBusiness` – nie wyświetla gwiazdek); istniejących stron ze schematem `Service` nie zmieniać bez polecenia
   - `FAQPage` przy każdej sekcji FAQ (patrz 16a)
   - `VideoObject` przy każdym `<video>`

7. **Canonical** – `canonical="https://montazklimatyzacjiwarszawa.pl/<slug>"` przekazany do layoutu; bez ukośnika na końcu i bez `.html`. Layout wstawia canonical tylko wtedy, gdy dostanie ten prop.

8. **Cennik** – w `src/data/` nie ma plików cennika. Nie dodawać bloku z cenami ani przedziałów cenowych bez polecenia.

9. **Style** – `public/css/style-index.css`; paleta zamknięta, layout w CSS, nie w `style="..."`. Navbar jest fixed (~80 px), główny kontener ma `padding-top: 6rem` lub więcej.

10a. **H1 i title podstrony lokalnej bez dopisków o rodzaju zabudowy** (żądanie właściciela 30.11.2026): H1 = sama fraza „Montaż klimatyzacji [Miejsce]”, bez wzmianek typu „– bloki i nowe osiedla”, „– domy i niskie bloki”, „– domy i bloki”, „– kamienice, apartamentowce”. Title = fraza + „– wycena tel. 888 806 921”. Rodzaj zabudowy opisywać w treści, nie w H1 ani w title. Strony Mokotów, Targówek i Wesoła dostosowano do tej reguły 30.11.2026 na polecenie właściciela.

10. **Długości** – slug ≤ 40 znaków, title 50–60 znaków, H1 20–70 znaków. Sprawdzić narzędziem `node tools/tytuly/tytuly.cjs sprawdz` (patrz „System title, H1 i slug”) i wpisać wynik w podsumowaniu.

11. **Kontrola po zbudowaniu** (`npm run build`):
    - canonical jest w `dist/<slug>.html` i wskazuje własny adres
    - `grep -rhoE 'href="/[^"]+/"' dist --include=*.html` → 0 wyników
    - `grep -rhoE 'href="/[^"]*\.html"' dist --include=*.html` → 0 wyników poza celowymi stronami produktowymi z `public/`
    - każdy plik zdjęcia użyty na stronie istnieje w `dist`
    - grep po numerach i domenach innych marek → 0 wyników (patrz „Rozdzielenie marek”)

12. **Podgląd** – `npm run dev` i otworzyć w Chrome dokładny adres nowej strony; adres podać w podsumowaniu.

## Zasady treści

7. **Tylko nazwa ze sluga w treści** – jeśli slug zawiera nazwę dzielnicy lub miasta (np. `/montaz-klimatyzacji-mokotow`), w treści używać wyłącznie tej nazwy. Nie wymieniać innych dzielnic ani miast.

   Niedozwolone (dla `/montaz-klimatyzacji-mokotow`):
   > Montujemy również na Ursynowie i w Wilanowie.

   Wyjątki – inne nazwy dzielnic i miast mogą pojawić się TYLKO w:
   - navbarze
   - sekcji z linkami do pobliskich dzielnic i miast – maks. 4 linki (na `index` może być więcej)

   Osiedla leżące w dzielnicy ze sluga (np. Stara Miłosna na stronie Wesołej) wolno wymienić, o ile osiedle nie ma własnej podstrony. Osiedla podawać wyłącznie odmienione i w zdaniu („na Stokłosach i Kabatach”), nigdy w mianowniku, na liście ani w nagłówku. Nie pisać zdań łączących jednostkę nadrzędną z podrzędną („X to osiedle na Y”).

8. **Nie obiecywać usług, których firma nie robi.** Zakres: montaż klimatyzacji, serwis, przeglądy; marki Rotenso, Daikin, Samsung, Gree, Haier. Model pracy: jedna wizyta – w opisie pierwszego kroku montażu nigdy słowo „pomiar”.

8a. **Rozdzielność tematyczna slug → treść** – każda podstrona walczy o JEDNĄ frazę. Słowa w `<title>`, H1, H2, H3 i w pytaniach FAQ muszą odpowiadać tematyce sluga:

   - **Slug z „montaz”** (np. `/montaz-klimatyzacji-wesola`) → w title, H1, H2, H3 i pytaniach FAQ NIE używać słów usługi serwisowej: `serwis`, `przegląd`, `czyszczenie`, `odgrzybianie`, `naprawa`, `nabijanie`, `uzupełnienie czynnika`.
   - **Slug z „serwis” / „przeglad” / „czyszczenie” / „naprawa”** → w title, H1, H2, H3 i pytaniach FAQ NIE używać słów `montaż`, `instalacja klimatyzacji`, `montażysta`.
   - W akapicie wolno wspomnieć drugą usługę jednym zdaniem z linkiem do jej podstrony (np. przy gwarancji uzależnionej od przeglądów).

   **Dlaczego:** jeśli strona o montażu zbiera nagłówki o serwisie, Google łączy ją z frazą „serwis klimatyzacji” i podstrona serwisowa traci pozycję. Działa to w obie strony.

8b. **Nazwy plików zdjęć i atrybuty `alt` zgodne z tematyką sluga**:
   - slug z „montaz” → `montaz-klimatyzacji-wesola.webp`, `jednostka-zewnetrzna-klimatyzacji.webp`, `klimatyzator-scienny-salon.webp`; zakaz `serwis-*`, `czyszczenie-*`, `odgrzybianie-*`
   - slug serwisowy → `serwis-klimatyzacji-*.webp`, `czyszczenie-klimatyzatora.webp`, `przeglad-klimatyzacji.webp`; zakaz `montaz-*`

8c. **Na stronach ogólnych (bez miejsca w slugu) i w artykułach nie wymieniać nazw dzielnic ani miast, które są slugami podstron.** Pisać „działamy w Warszawie i okolicach”. Wyjątek: lista dzielnic na `index` oraz jedno wskazanie miejsca zlecenia w realizacji (z linkiem do podstrony tej dzielnicy).

8d. **Opinie inline w pliku `.astro`** – autor „Pan/Pani Imię Nazwisko” bez lokalizacji; zero nazw dzielnic i miast z innych podstron; zero kwot w zł.

9. **Wzorzec z polecenia** – gdy właściciel wskazuje konkretną stronę jako wzór, trzymać się TYLKO jej.

## Opinie

10. Opinie wyświetlane na stronie są w `src/data/opinie.json` (sekcja `OpinionsSection` i `/opinie`). Nowe dodawać na początek pliku. Pola: `imie`, `lokalizacja`, `tekst`, `data` (YYYY-MM-DD), `godzina` (HH:MM, nieokrągła), `ocena`, `inicjaly`, `kolor`. Kolekcja `src/content/reviews/` istnieje, ale żadna strona jej nie wczytuje (stan 29.11.2026).

11. Tekst opinii:
    - różna długość (2–10 zdań), niejednorodny styl
    - „polecam” tylko w ok. 2/3 opinii
    - daty konkretne, malejąco, odstępy losowe co 1–3 dni; nigdy „wczoraj”, „tydzień temu”
    - nazwisko autora i treść opinii tylko RAZ w całym serwisie – przed dodaniem grep po nazwisku i pierwszym zdaniu w `src/pages/`, `src/data/opinie.json` i `src/content/reviews/`
    - bez slangu („ściema”, „kit”, „lipa”, „kolesie”, „gość” o montażyście)
    - temat zgodny ze stroną: na stronach montażu opinie o montażu (czas pracy, prowadzenie instalacji, porządek po robocie, dobór mocy), na stronach serwisowych o przeglądzie lub naprawie
    - bez kwot w zł w opiniach inline

## Techniki featured snippet / rich snippet

Przy każdej nowej podstronie usługowej zastosować co najmniej jedną (najlepiej kilka):

13. **Numer w H1**, opakowany w `<strong>` – tylko jeśli H1 mieści się w 70 znakach:
    ```html
    <h1><strong>Montaż klimatyzacji Wesoła 888 806 921</strong></h1>
    ```

14. **Numer w H2 jako link `tel:`**:
    ```html
    <h2>Montaż klimatyzacji Wesoła <a href="tel:+48888806921">888 806 921</a></h2>
    ```

15. **Numer w akapicie z wezwaniem**:
    ```html
    <p><strong>Zadzwoń: 888 806 921</strong> i umów montaż klimatyzacji w Wesołej.</p>
    ```

16. **Numer w odpowiedzi FAQPage JSON-LD**:
    ```json
    {
      "@type": "Question",
      "name": "Jak umówić montaż klimatyzacji?",
      "acceptedAnswer": {
        "@type": "Answer",
        "text": "Zadzwoń pod numer 888 806 921. Ustalimy termin i dobierzemy urządzenie do pomieszczenia."
      }
    }
    ```

16a. **FAQPage JSON-LD obowiązkowe przy każdej sekcji FAQ**:
    ```html
    <script type="application/ld+json" is:inline>
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      "mainEntity": [
        {
          "@type": "Question",
          "name": "Treść pytania?",
          "acceptedAnswer": {
            "@type": "Answer",
            "text": "Treść odpowiedzi. Zadzwoń pod numer 888 806 921."
          }
        }
      ]
    }
    </script>
    ```
    - w `<Fragment slot="head">` albo tuż przed sekcją FAQ
    - `text`: czysty tekst bez HTML, numer 888 806 921 przynajmniej w jednej odpowiedzi
    - pytania w JSON-LD identyczne z pytaniami w HTML

W artykułach `/blog/` telefonu NIE wstawiać do H1.

## Podstrona poradnikowa i realizacja (`/blog/`)

19a. **Adres zależy od kategorii (decyzja właściciela 08.12.2026).** Wszystkie pliki leżą w `src/content/blog/`, ale artykuł z `category: Realizacja` buduje się pod `/realizacje/<slug>` (szablon `src/pages/realizacje/[...slug].astro`), a pozostałe pod `/blog/<slug>` (szablon `src/pages/blog/[...slug].astro`). Linki do realizacji pisać zawsze jako `/realizacje/<slug>`; `PoradnikSection` dobiera adres sam. Stare adresy `/blog/<slug>` realizacji przekierowuje 301 reguła 0x w `public/.htaccess`. Zmiana kategorii istniejącego artykułu zmienia jego adres, więc wymaga poprawienia linków i sprawdzenia przekierowania. W `tytuly.cjs sprawdz` dla realizacji podawać `--slug realizacje/<slug>`.

20. **Plik** `src/content/blog/<slug>.mdx`. Wszystkie pola frontmatter są wymagane przez `src/content/config.ts`: `title`, `description` (maks. 220 znaków), `pubDate`, `author`, `keywords` (maks. 200 znaków), `articleHeadline`, `articleDescription`, `hero`, `heroTitle`, `heroCaption`, `heroLead`, `heroAlt`, `readingTime`, `category`; opcjonalnie `updatedDate`.

21. **`pubDate`** – losowa, nieokrągła godzina (np. `14:37:22`), nigdy `10:00:00`. Data nie może być późniejsza niż chwila builda – szablon odfiltrowuje takie artykuły i strona się nie zbuduje.

22. **Zdjęcie hero** – `src/assets/images/blog/<slug>/hero.webp`, 1200 × 675 px (16:9), jakość ok. 90. Hero nie powtarza się w treści artykułu. Kafle poradnika (decyzja właściciela 22.12.2026): pierwszy rząd, czyli 3 pierwsze kafle, ma zdjęcie 16:9, pozostałe 16:10; zdjęcie zawsze wypełnia całą szerokość kafla (`object-fit: cover`), nigdy nie stoi w pionie z pasami po bokach. Kafel pokazuje środek zdjęcia; gdy środek ucina urządzenie (hero pionowe albo ciasny kadr), dodać we frontmatterze `heroKadr: 0–100` – punkt w pionie, który ma zostać widoczny (0 = góra zdjęcia, 50 = środek, 100 = dół). Gdy klimatyzator jest w kaflu za mały, dodać `heroZoom: 1–4` (powiększenie w kaflu) i w razie potrzeby `heroKadrX: 0–100` (0 = lewa strona, 100 = prawa); plik zdjęcia się nie zmienia. Po dodaniu artykułu lub podmianie hero, przed commitem: `npm run hero` (opis: `tools/hero/README.md`); `BLAD` poprawić, a wpis w `tools/hero/wyjatki.json` dodawać tylko za zgodą właściciela. Nie rysować schematów i nie podstawiać cudzych grafik bez polecenia.

23. **Slug** = sama fraza problemu, 2–5 słów, bez dzielnicy w mianowniku, bez daty. **Title** 50–60 znaków, **H1** (`heroTitle`) 20–70 znaków.

24. **Artykuł nie konkuruje z podstroną usługową.** Tytuł i H1 opisują PROBLEM („Klimatyzator kapie do pokoju – skąd bierze się woda”), nie frazę usługową z miejscem („montaż klimatyzacji Mokotów”). Dzielnica zlecenia tylko w treści, raz, z linkiem do jej podstrony.

25. **Realizacja = relacja z jednego zlecenia**, nie poradnik. Kolejność: co zgłosił klient → jak dobrano urządzenie i miejsce montażu albo jak ustalono przyczynę usterki → jak wykonano pracę. Jeśli na przebieg wpłynął rodzaj budynku lub piętro (blok z zakazem wieszania jednostki na elewacji, ostatnie piętro, dom z poddaszem), wyjaśnić, na czym ten wpływ polegał. Wątki poboczne zostają poboczne.

26. **Linkowanie realizacji – dwukierunkowo:**
    - z artykułu: link w leadzie do podstrony dzielnicy lub miasta zlecenia (anchor odmieniony)
    - ze strony tej dzielnicy: link do artykułu
    - artykuł bez pasującej podstrony lokalnej linkuje do `/`
    - bez zdań meta dopisanych dla linku („ten przypadek dopisaliśmy do zestawienia…”)

27. **Szablon `src/pages/blog/[...slug].astro`** bierze canonical ze sluga, a pola schematu `Article` z `post.data`. Po każdej edycji szablonu sprawdzić w zbudowanym HTML dwóch RÓŻNYCH artykułów, czy canonical i pola schema się różnią. Żadnych wartości wpisanych na sztywno.

28. **Wideo** – każdy `<video>` ma `preload="none"`, `poster` (webp), `playsinline` i blok JSON-LD `VideoObject`; plik H.264, nazwa SEO.

## Realizacja – najlepsze praktyki (ustalone 08.12.2026 przy realizacji z Targówka)

Polecenie właściciela: „zrób fajne SEO i przydatne dla ludzi”. Wzór wykonania: `src/content/blog/jednostka-zewnetrzna-na-elewacji.mdx`. Kolejność pracy:

29a. **Jedna realizacja = jedno pytanie, które ludzie wpisują w Google.** Najpierw obejrzeć zdjęcia i nazwać to, co je wyróżnia (jednostka nisko na elewacji, na balkonie, pod zadaszeniem, czarna obudowa). Potem sprawdzić podpowiedzi Google dla tego tematu i wybrać frazę-pytanie. Podpowiedzi pobierać skryptem Node (`fetch` na `suggestqueries.google.com/complete/search?client=chrome&hl=pl&gl=pl&q=...` z `encodeURIComponent`); `curl` w Git Bash psuje polskie znaki i zwraca puste listy. Ahrefs nie podaje wolumenów (plan), więc nie pisać o „liczbie wyszukiwań”.

29b. **Zero dublowania tematów.** Przed wyborem tytułu: `grep -H "^title:" src/content/blog/*.mdx`. Nowy tekst odpowiada na pytanie, którego nie ma żaden istniejący artykuł. Wątek opisany już gdzie indziej (zgoda, skropliny, hałas, wsporniki pod zadaszeniem) dostaje najwyżej 2–3 zdania.

29c. **Tytuł i H1 = fraza z podpowiedzi + pytanie albo problem**, bez dzielnicy, 50–60 znaków (np. „Jednostka zewnętrzna klimatyzacji na elewacji – jak wysoko?”). Slug = sama fraza. Dzielnica tylko w leadzie, raz, z linkiem do jej podstrony.

29d. **Nagłówki H2 to pytania lub hasła z podpowiedzi Google, a pierwsze 1–2 zdania pod nagłówkiem odpowiadają wprost.** Dopiero potem szczegół ze zlecenia. Taki układ czyta się szybko na telefonie i nadaje się na wyróżniony fragment w Google oraz do odpowiedzi SI.

29e. **Pisać tylko to, co widać na zdjęciach, i to, co ma źródło.** Fakty ogólne brać z poradnika lub instrukcji producenta (Rotenso, Daikin, Samsung, Haier, Gree); liczbę podawać ze wskazaniem, kto ją podaje („Rotenso w swoim poradniku podaje…”). Gdy źródła podają różne wartości (np. odstęp od ściany 10–30 cm), nie wybierać jednej – napisać, że podaje ją instrukcja danego modelu. Czego nie widać i czego właściciel nie podał (rodzaj budynku, piętro, model, moc, czy była zgoda, dokąd idą skropliny) – pominąć, a w podsumowaniu wypisać jako założenia do potwierdzenia.

29f. **Tekst ma pomóc w decyzji, nie zachwalać.** Każda sekcja mówi, od czego coś zależy i co z tego wynika dla czytelnika (mechanizm: „zimą jednostka się odszrania i spod spodu ścieka woda”). Bez przymiotników typu „estetyczny”, „profesjonalny”, „dyskretny”. Długość wynika z liczby faktów (zwykle 300–500 słów), bez dopisywania akapitów dla objętości.

29g. **Zdjęcia.** Hero 1200 × 675 (16:9) – kadr pokazujący temat z tytułu. W treści inne kadry niż hero: detal, o którym mówi tekst (wsporniki, podkładki), i drugie urządzenie z instalacji. Każde zdjęcie stoi pod nagłówkiem, który je opisuje. Nazwa pliku = to, co widać, słowami z frazy (`wsporniki-jednostki-zewnetrznej-klimatyzacji.webp`), `alt` opisuje obraz jednym zdaniem, zawsze `width`, `height`, `loading="lazy"`. Tylko przycięcie i webp (sharp z `.rotate()`, bo zdjęcia z telefonu mają orientację w EXIF); w treści 800 px szerokości, jakość ok. 82.

29h. **FAQ: 5 pytań z podpowiedzi Google, innych niż nagłówki H2.** Pierwsze pytanie „Jak umówić…” z numerem 888 806 921. Odpowiedź zaczyna się od „Może / Tak / Nie”, potem jedno–dwa zdania. Pytania w HTML i w JSON-LD identyczne.

29i. **Kafle na `/realizacje`:** dwa na jedno zlecenie (jednostka zewnętrzna i wewnętrzna), oba prowadzą do artykułu, wstawiane na początku grupy „Zamontowane klimatyzatory” albo „Serwisowane klimatyzatory”. Kafel pionowy 600 × 800, poziomy 800 × 600.

29j. **Po napisaniu:** `artykuly --zapisz` → w `tools/linkowanie/dane/artykuly.json` ustawić `usluga` i `potwierdzone: true` → `status` → `karty --apply` → `git diff --stat` → `npm run build` → kontrole z punktu 11 → `tytuly.cjs sprawdz` → `npm run hero` → podgląd w Chrome. W podsumowaniu: adres, długości slug/title/H1, lista założeń do potwierdzenia.

## Zasady pisania tekstów

30. Przed pisaniem JAKIEGOKOLWIEK tekstu (strona, artykuł, FAQ, opinia) przeczytać `C:\Users\lenovo\montazklimatyzacjiwarszawa.pl\reguly-stylu-klimatyzacja.md` (od 24.12.2026). To skrót reguł stylu z `C:\Users\lenovo\Documents\Claude\Projects\Pisanie tekstów\memory.md` i z hubu `C:\Users\lenovo\Documents\Claude\Projects\globalne-reguly-pisania-tekstow.md`; tych dwóch długich plików w tym projekcie nie czytać, bo ich reguły branżowe dotyczą hydrauliki. Po nowej korekcie stylu od właściciela dopisać ją do skrótu. Faktów technicznych o klimatyzacji nie zmyślać – czego nie ma w notatkach właściciela ani na stronie, o to zapytać.
31. Bez zwrotów-wypełniaczy („warto pamiętać”, „w dzisiejszych czasach”, „bez wątpienia”); mieszać długość zdań; szyk prosty; body text min. 16 px na mobile.
32. Bez przedziałów cenowych i kwot, o ile właściciel ich nie poda.
33. Liczby o firmie (liczba montaży, staż, czas montażu, długość gwarancji, ocena Google) brać z istniejących stron serwisu, nie z pamięci.
34. Bez emoji w nowych treściach, chyba że właściciel o nie poprosi.

## Czas montażu – jedna liczba w całym serwisie (od 24.12.2026)

35. **Czas montażu pisać wyłącznie jako „zwykle 5–6 godzin”** (warianty gramatyczne: „montaż trwa zwykle 5–6 godzin”, „Zwykle 5–6 godzin, podczas jednej wizyty”). Dotyczy treści, FAQ w HTML i w JSON-LD, opisów meta, kafli i artykułów. Nie wracać do „4–8 h”, „3–5 godzin” ani „5–7 godzin”. Źródło: opinie w wizytówce Google sprawdzone 24.12.2026 – z 35 opinii trzy podają czas: 5 godzin, ok. 5 godzin i ok. 6 godzin. Wyjątek od liczby wolno opisać słowami bez drugiej liczby („przy gotowym szachcie bywa krótszy”, „w bloku z wielkiej płyty bywa dłuższy”).
36. **Nie zmieniać**: opinii klientów (`src/data/opinie.json` i opinie inline – to głos klienta), czasu innych czynności (próżnia, przegląd, zużycie prądu).
37. **Kontrola przed oddaniem strony**: `grep -rnE "4-8|4–8|4 do 8|3–5 godzin|5–7 godzin" src public/*.html` → 0 wyników poza `src/data/opinie.json` i plikami `.svg`.
38. **Jak ustalić liczbę ponownie** (gdy przybędzie opinii): otworzyć wizytówkę w Mapach Google w Chrome, zakładka „Opinie”, przewinąć do końca listy, rozwinąć „Więcej” i wyszukać w tekstach „godzin”, „h”, „dzień”. Liczbę zmieniać tylko na polecenie właściciela i wtedy we wszystkich miejscach naraz.

## Wizytówka Google firmy (sprawdzone 24.12.2026)

- Nazwa w Mapach Google: „Montaż serwis klimatyzacji”, kategoria „Instalacja klimatyzacji”, ocena 5,0 z 35 opinii, telefon 888 806 921.
- Link do udostępniania: `https://share.google/eH4ViAkyeel1TZkxd`; link do wystawienia opinii: `https://g.page/r/CVYU5ej9YLANEBM/review` (ten sam profil).
- Identyfikator do osadzenia mapy z profilem firmy: `cid=986394962044458070` (adres: `https://www.google.com/maps?cid=986394962044458070&z=14&hl=pl&output=embed`); `kgmid=/g/11yv1qj1p1`.
- **Wizytówka z mapą – obowiązkowa na KAŻDEJ podstronie lokalnej (wdrożona 25.12.2026 na 10 stronach).** Komponent `src/components/Wizytowka.astro`, style `.wizytowka__*` w `public/css/style-index.css`. Wstawiać tuż PRZED `<PoradnikSection … />`: `<Wizytowka fraza="Montaż klimatyzacji [Miejsce]" etykieta="[anchor odmieniony z dużej litery]" mapa="[Miejsce], Warszawa, Polska" obszar="[Miejsce]" zakres="[jedno zdanie]" alt />`. Dla miasta: `mapa="[Miasto], mazowieckie, Polska" dopisek=", woj. mazowieckie" typ="City"`. Zasady: H2 = fraza w mianowniku; w polu „Obszar dojazdu” dzielnica bez słowa „Warszawa”; zdanie „Zakres usług” na każdej stronie inne, zgodne z treścią tej strony, bez słów usługi serwisowej (reguła 8a) i bez innych dzielnic; prop `alt` daje tło `content-alt` (dodawać, gdy poprzednia sekcja ma zwykłe tło); mapa ładuje się leniwie (`loading="lazy"`). Wzór pochodzi z projektu udraznianiekanalizacji.eu (opis: `C:\Users\lenovo\.claude\projects\c--Users-lenovo-udraznianiekanalizacji-eu\memory\project_WAZNE_wzorzec_do_powielania_wizytowka_i_sekcja_domowe_udraznianie.md`); wiersz „serviceType” pominięty, bo właściciel kazał go usunąć w ostatnim wariancie.
- Z tego samego wzorca NIE wdrożono (stan 25.12.2026): sekcji H2 „domowe sposoby nic nie dają?” (odpowiednik dla klimatyzacji wymagałby przeciwstawiania urządzeń, czego zabrania `reguly-stylu-klimatyzacja.md`, i faktów od właściciela) oraz sekcji H2 z pytań Google ze zdjęciem (potrzebne zdjęcia dla każdej strony). Robić na polecenie.

## Linkowanie wewnętrzne

- Na każdej podstronie lokalnej jedno zdanie z linkami do 3 najbliższych dzielnic lub miast, które mają własną podstronę (anchor odmieniony, np. „montaż klimatyzacji na Targówku”). Zdanie na każdej stronie inne.
- Wszystkie linki wewnętrzne bez ukośnika na końcu i bez `.html`; wyjątek: strona główna `/` i celowe strony produktowe `.html` z `public/`.

### Narzędzie `tools/linkowanie/linkowanie.cjs` (od 30.11.2026, opis: `tools/linkowanie/README.md`)

Pilnuje zdań o sąsiednich dzielnicach (`dane/sasiedzi.json`), kart poradnika dobranych po miejscu zlecenia i usłudze (`<PoradnikSection slugs={[...]} />`), rejestru artykułów (`dane/artykuly.json`) i linku do `/klimatyzacja-warszawa` (`dane/hub.json`).

- **Po utworzeniu nowej podstrony lokalnej**: dopisać ją do `tools/linkowanie/dane/strony.json` (usługa `montaz` albo `serwis`, miejsce, anchor ODMIENIONY) i do `dane/sasiedzi.json` (do 3 celów + własne zdanie), potem `node tools/linkowanie/linkowanie.cjs status`, `sasiedzi --apply`, `karty --apply`, `git diff --stat`, build.
- **Po dodaniu artykułu**: `artykuly --zapisz`, potwierdzić usługę i miejsce w rejestrze (`potwierdzone: true`), `karty --apply`, `git diff --stat`, build.
- `status` wypisuje: strony i artykuły spoza rejestru, artykuły czekające na podstronę, artykuły zablokowane słownictwem montaż/serwis, różnice między stronami a rejestrem.
- Bez `--apply` / `--zapisz` narzędzie niczego nie zmienia.

## System title, H1 i slug (od 30.11.2026)

Reguły, wzory i źródła: `tools/tytuly/README.md`. Przed zapisaniem KAŻDEJ nowej strony lub artykułu: `node tools/tytuly/tytuly.cjs sprawdz --slug ... --title "..." --h1 "..."` (dla artykułu `--slug blog/<slug>`) i wynik wpisać w podsumowaniu; `BLAD` poprawić przed publikacją (zwłaszcza K1 = inna strona zaczyna title od tej samej frazy). Narzędzie porównuje z folderem `dist`, więc najpierw `npm run build`. Po buildzie: `node tools/tytuly/tytuly.cjs audyt` (raport w `tools/tytuly/raport.md`). Starych title i adresów nie zmieniać bez zgody właściciela.

## Rozdzielenie marek

- Telefon WYŁĄCZNIE 888 806 921. Nigdy 510 733 300, 511 323 123, 880 308 067 ani 660 360 170.
- Zero linków do domen pozostałych marek właściciela i zero przenoszenia ich realizacji, zdjęć, opinii i opisów przypadków.
- W `public/video/` leży plik `kamerowanie-kanalizacji-warszawa.mp4` z innej branży – nie używać go na stronach.
- Przed oddaniem strony: grep po numerach i domenach pozostałych marek → 0 wyników.

## Zachowanie ogólne

- **Pytanie ≠ polecenie** – na pytania odpowiadać, nie edytować plików. Działać dopiero na wyraźne polecenie.
- Starych title, H1 i adresów nie zmieniać bez zgody właściciela.
- Po commicie zacytować treść commit message w odpowiedzi.

## Stack technologiczny

- **Framework**: [Astro](https://astro.build)
- **Strony**: `.astro` (komponenty i strony) oraz `.html` (strony produktowe)
- **Stylowanie**: CSS inline w plikach Astro i HTML (brak zewnętrznego frameworka CSS)
- **Build output**: katalog `dist/`
- **Zasoby publiczne**: katalog `public/`

## Struktura projektu

```
src/
  components/     # Komponenty Astro (Navbar, Footer, Carousel, itp.)
  layouts/        # Layouty (Layout.astro, Default.astro)
  pages/          # Strony Astro i HTML
    index.astro
    kontakt.astro
    opinie.astro
    realizacje.astro
    montaz-klimatyzacji-mokotow.astro
    montaz-klimatyzacji-targowek.astro
    montaz-klimatyzacji-wesola.astro
    blog/
    ku-przestrodze/
    rotenso-mirai-2-6kw.html
    rotenso-mirai-3-5kw.html
public/           # Pliki statyczne (HTML produktów, JS, favicon)
dist/             # Build output (nie edytować ręcznie)
```

## Design system – zmienne CSS

```css
--primary: #1a3a5c    /* ciemny niebieski */
--accent:  #2563eb    /* niebieski */
--bg:      #f8fafc
--card:    #ffffff
--text:    #2d3748
--muted:   #718096
--border:  #e2e8f0
```

Fonty: **Playfair Display** (nagłówki), **Inter** (treść), **IBM Plex Mono** (dane techniczne)

## Deployment

Deployment odbywa się **automatycznie przez GitHub Actions** po każdym push na branch `main`.

Workflow: [.github/workflows/astro.yaml](.github/workflows/astro.yaml)

1. GitHub Actions buduje projekt (`npm run build`) na Ubuntu
2. Zawartość katalogu `dist/` jest wysyłana przez **FTP** na serwer **Seohost** (`h50.seohost.pl`)
3. Katalog docelowy na serwerze: `public_html/`

Dane dostępowe FTP przechowywane są w GitHub Secrets:
- `REMOTE_HOST` — adres serwera
- `REMOTE_USER` — użytkownik FTP
- `REMOTE_PASSWORD` — hasło FTP

Narzędzie FTP: `SamKirkland/FTP-Deploy-Action@v4.3.4`

## Komendy

```bash
npm run dev      # serwer deweloperski
npm run build    # build produkcyjny do dist/
npm run preview  # podgląd builda
```

## Konwencje

- **Navbar jest fixed o wysokości ~80px.** Każda strona musi mieć `padding-top: 6rem` (lub więcej) na głównym kontenerze, żeby treść nie była zasłaniana przez navbar.
- Strony pisane po polsku, kod po angielsku
- Strony produktowe klimatyzatorów mogą być jako pliki `.html` w `src/pages/` lub `public/`
- Pliki JS dla produktów: `products-data.js` (dane) i `product-bind.js` (logika bindowania)
- Nie edytować plików w katalogu `dist/` — generowane automatycznie przez build
- **Opinie klientów są w `src/data/opinie.json`.** Nowe opinie dodawać na początek pliku. Wymagane pola: `imie`, `lokalizacja`, `tekst`, `data` (YYYY-MM-DD), `godzina` (HH:MM), `ocena`, `inicjaly`, `kolor`. Strona `/opinie` ma automatyczną paginację co 20 opinii (`src/pages/opinie/[...page].astro`). Schema `Review` + `AggregateRating` generowana dynamicznie z całego pliku JSON.

## Przetwarzanie zdj�� klimatyzator�w Rotenso

### Wzorzec � Versu Mirror
| Parametr | Warto�� |
|---|---|
| Canvas | 1257 x 729 px |
| Klimatyzator szeroko�� | 1144 px |
| Klimatyzator wysoko�� | 384 px |
| Margines lewy | 53 px |
| Margines prawy | 59 px |
| Margines g�rny | 204 px |
| Margines dolny | 140 px |

### Kolejno�� krok�w (ImageMagick)
1. flatten - usu� kana� Alpha
2. trim - usu� bia�e t�o
3. resize 1144x384! - rozci�gnij do wymiar�w Mirror (! = wymu�)
4. geometry +53+204 - umie�� na canvas 1257x729

### Zasady
- Mo�na rozci�ga� klimatyzator pionowo i poziomo
- Bia�e t�o rozci�gaj r�wnomiernie ze wszystkich stron
- Rozmiar mo�e r�ni� si� od wzorca max 1%
- NIGDY nie przycinaj klimatyzatora
- Zawsze mierz w rz�dzie 300 (nie 250)
- Zawsze por�wnaj wszystkie 6 parametr�w z Versu Mirror przed outputem
