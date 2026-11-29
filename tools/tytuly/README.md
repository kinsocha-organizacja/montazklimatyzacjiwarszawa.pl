# System title, H1 i slug

Trzy kroki przy każdej nowej stronie i jeden audyt po każdym buildzie. Zasady pochodzą z dokumentacji Google i z badań na dużych próbach (źródła na końcu).

## Krok 1. Jedna fraza = jedna strona

Zanim powstanie tytuł, ustalić frazę główną strony: słowa, które klient wpisuje w Google. Fraza stoi na początku title, przed pierwszym separatorem (`–`, `:`, `|`, `?`).

Dwie strony nie mogą zaczynać title od tej samej frazy. „Klimatyzator kapie: …” i „Klimatyzator kapie do pokoju po zimie …” to dla narzędzia konflikt (kod K1), bo jedna fraza jest początkiem drugiej.

Jak rozdzielać:

| Typ strony | Fraza główna | Przykład |
|---|---|---|
| Podstrona usługi w miejscu | usługa + miejsce w mianowniku | Montaż klimatyzacji Wesoła |
| Podstrona usługi (rodzaj) | usługa + rodzaj | Serwis klimatyzacji |
| Poradnik | problem albo pytanie słowami klienta | Klimatyzator kapie do pokoju |
| Realizacja | to, co w tej robocie było inne niż zwykle | Jednostka zewnętrzna na dachu garażu |

Realizacja nie zaczyna title od frazy, którą ma już poradnik lub podstrona usługi. Dzielnicy w tytule realizacji nie ma (reguła anty-kanibalizacji).

## Krok 2. Wzory

**Title: 50–60 znaków, nigdy poniżej 30 i nigdy powyżej 60.**

- fraza główna na początku, potem jeden dopisek;
- najwyżej jeden separator; myślnik `–` albo dwukropek zamiast kreski `|`;
- żadne słowo nie pada dwa razy;
- bez nawiasów kwadratowych;
- telefon tylko, gdy cały title mieści się w 60 znakach.

Wzory:

- podstrona lokalna: `[Usługa] [Miejsce] – [dopisek] tel. 888 806 921`
- poradnik: `[Problem]: [co czytelnik dostanie]` albo samo pytanie
- realizacja: `[Co było nietypowe] – [urządzenie/efekt]`

**H1: jeden na stronę, 20–70 znaków, ta sama fraza co w title.**

W poradniku i realizacji H1 = title słowo w słowo. Na podstronie lokalnej H1 = fraza z title + krótki dopisek o usłudze, bez telefonu.

**Slug: fraza główna, 2–5 słów, do 40 znaków.**

Małe litery, myślniki, bez polskich znaków, bez „i/w/na/do”, bez dat. Słowa ze sluga muszą być w title albo H1. Istniejących adresów nie zmieniać: słowa w adresie to bardzo słaby sygnał, a zmiana adresu to dla Google przenosiny strony.

## Krok 3. Sprawdzenie przed zapisaniem

```
node tools/tytuly/tytuly.cjs sprawdz --slug blog/moj-slug --title "Mój tytuł" --h1 "Mój H1"
```

Narzędzie liczy znaki i porównuje kandydata ze wszystkimi stronami w `dist`. `BLAD` = poprawić przed publikacją. `UWAGA` = decyzja właściciela.

## Audyt całego serwisu

```
npm run build
node tools/tytuly/tytuly.cjs audyt
```

Wynik trafia do `tools/tytuly/raport.md`. Strony z `noindex` są pomijane. Audyt obejmuje też statyczne strony produktowe `.html` z `public/`, bo trafiają do `dist`.

| Kod | Poziom | Znaczenie |
|---|---|---|
| T1 | BLAD / UWAGA | title dłuższy niż 60 lub krótszy niż 30 znaków; UWAGA przy 30–49 |
| T2 | UWAGA | dwie lub więcej kresek `|` w title |
| T3 | UWAGA | nawias kwadratowy w title |
| T4 | UWAGA | to samo słowo dwa razy w title |
| H0 | BLAD | na stronie nie ma dokładnie jednego H1 |
| H1 | UWAGA | H1 poza zakresem 20–70 znaków |
| Z1 | UWAGA | fraza z title nie powtarza się w H1 |
| S1 | UWAGA | slug dłuższy niż 40 znaków |
| S2–S5 | UWAGA / BLAD | tylko dla nowych stron: liczba słów, „i/w/na/do”, niedozwolone znaki, slug bez pokrycia w title |
| D1, D2 | BLAD | identyczny title lub H1 na dwóch stronach |
| K1 | BLAD | dwie strony zaczynają title od tej samej frazy |

Starych title nie zmienia się bez zgody właściciela. Raport służy do decyzji, nie do automatycznych poprawek.

## Stan na 30.11.2026

Narzędzie przeniesione z projektu udraznianiekanalizacji.eu. 162 strony w indeksie (większość to strony produktowe z `public/`). Z błędem: 38, tylko z uwagą: 104. Title poza zakresem (T1): 113. H1 poza zakresem: 103. Konflikt frazy (K1): 12. Identyczny H1 na dwóch stronach (D2): 3.

## Źródła

- Google Search Central, „Influencing your title links in search results”: title opisowy i zwięzły, bez limitu znaków, ale ucinany do szerokości ekranu; bez powtarzania słów; bez tekstu powtarzanego na wielu stronach; główny tytuł ma być wyraźnie jeden, najlepiej w pierwszym widocznym H1; Google składa tytuł w wynikach z title, H1, dużego tekstu i anchorów linków. https://developers.google.com/search/docs/appearance/title-link
- Zyppy, badanie 80 959 tytułów (2022): Google zmienił 61,6%; najmniej przy 51–60 znakach (39–42%), powyżej 60 znaków ponad 76%, powyżej 70 znaków 99,9%; kreskę `|` usuwał lub zamieniał w 41% przypadków, myślnik w 19,7%; nawiasy kwadratowe: 77,6% zmienionych; zgodność title z H1 wyraźnie zmniejsza liczbę zmian. https://zyppy.com/seo/google-title-rewrite-study/
- Search Engine Journal o tym samym badaniu: przy H1 zgodnym z title odsetek zmian spadał do 20,6%. https://www.searchenginejournal.com/google-changes-more-than-61-percent-of-title-tags/435618/
- Ahrefs, 953 276 stron: Google zmienił 33,4% tytułów; za długie zmienia częściej; zalecenie do 60 znaków. https://ahrefs.com/blog/title-tags-study/
- Backlinko, 11,8 mln wyników: większość tytułów z pierwszej strony zawiera frazę, ale samo jej użycie nie wiąże się z wyższą pozycją w obrębie pierwszej strony. https://backlinko.com/search-engine-ranking
- Google Search Central, „URL structure best practices”: czytelne słowa w języku odbiorcy, myślniki zamiast podkreślników. https://developers.google.com/search/docs/crawling-indexing/url-structure
- John Mueller (Google): słowa w adresie to „bardzo, bardzo lekki” czynnik, jeszcze słabszy po zaindeksowaniu treści; zmiana adresów to przenosiny serwisu. https://www.seroundtable.com/google-words-url-very-light-weight-factor-31081.html
- John Mueller (Google): H1 nie jest krytyczny dla pozycji, pomaga zrozumieć budowę strony. https://www.seroundtable.com/google-h1-tags-rankings-28305.html
