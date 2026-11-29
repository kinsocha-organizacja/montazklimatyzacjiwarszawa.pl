const fs = require("fs");
const path = require("path");

const ROOT = path.resolve(__dirname, "..", "..");
const DIST = path.join(ROOT, "dist");
const RAPORT = path.join(__dirname, "raport.md");

const LIM = {
  titleMin: 50,
  titleMax: 60,
  titleTwardeMin: 30,
  h1Min: 20,
  h1Max: 70,
  slugMax: 40,
  slugSlowaMax: 5,
};

const STOP = new Set(
  "i w we na do z ze o od po a oraz dla u za czy to sie jak co nie jest lub albo przy ale gdy ktory ktora ktore tel 24h".split(" ")
);

const MAPA = { ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" };

function norm(s) {
  return s
    .toLowerCase()
    .replace(/[ąćęłńóśźż]/g, (c) => MAPA[c])
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function slowa(s) {
  const n = norm(s);
  return n ? n.split(" ") : [];
}

function tresc(s) {
  return slowa(s).filter((w) => !STOP.has(w) && !/^\d+$/.test(w));
}

function odkoduj(s) {
  return s
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;|&#160;/g, " ")
    .replace(/&amp;|&#38;/g, "&")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&#x([0-9a-f]+);/gi, (_, h) => String.fromCodePoint(parseInt(h, 16)))
    .replace(/&#(\d+);/g, (_, d) => String.fromCodePoint(Number(d)))
    .replace(/\s+/g, " ")
    .trim();
}

function frazaGlowna(title) {
  return title.split(/\s[|–—-]\s|:\s|\?/)[0].trim();
}

function pliki(dir, out = []) {
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name.startsWith("_")) continue;
    const p = path.join(dir, e.name);
    if (e.isDirectory()) pliki(p, out);
    else if (e.name.endsWith(".html")) out.push(p);
  }
  return out;
}

function wczytaj() {
  if (!fs.existsSync(DIST)) {
    console.error("Brak folderu dist. Najpierw uruchom: npm run build");
    process.exit(1);
  }
  const strony = [];
  for (const f of pliki(DIST)) {
    const html = fs.readFileSync(f, "utf8");
    if (/<meta[^>]+name=["']robots["'][^>]+noindex/i.test(html)) continue;
    let adres = "/" + path.relative(DIST, f).replace(/\\/g, "/").replace(/\.html$/, "");
    adres = adres.replace(/\/index$/, "") || "/";
    if (adres === "/404") continue;
    const t = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
    const h1 = [...html.matchAll(/<h1[^>]*>([\s\S]*?)<\/h1>/gi)].map((m) => odkoduj(m[1]));
    strony.push({ adres, title: t ? odkoduj(t[1]) : "", h1 });
  }
  return strony;
}

function pokrycie(a, b) {
  if (!a.length) return 1;
  const zb = new Set(b);
  return a.filter((w) => zb.has(w)).length / a.length;
}

function zaczynaSie(dluzsza, krotsza) {
  return krotsza.length > 0 && krotsza.every((w, i) => dluzsza[i] === w);
}

function ocen(s, wszystkie, nowa) {
  const u = [];
  const dodaj = (poziom, kod, opis) => u.push({ poziom, kod, opis });
  const slug = s.adres === "/" ? "" : s.adres.split("/").pop();
  const tl = [...s.title].length;

  if (!s.title) dodaj("BLAD", "T0", "brak title");
  else if (tl > LIM.titleMax) dodaj("BLAD", "T1", `title ${tl} zn. (max ${LIM.titleMax}) – Google utnie lub przepisze`);
  else if (tl < LIM.titleTwardeMin) dodaj("BLAD", "T1", `title ${tl} zn. (min ${LIM.titleTwardeMin})`);
  else if (tl < LIM.titleMin) dodaj("UWAGA", "T1", `title ${tl} zn. – jest miejsce do ${LIM.titleMax}`);

  if ((s.title.match(/\|/g) || []).length >= 2) dodaj("UWAGA", "T2", "2 lub więcej kresek | w title");
  if (/[\[\]]/.test(s.title)) dodaj("UWAGA", "T3", "nawias kwadratowy w title");

  const licz = {};
  for (const w of tresc(s.title)) if (w.length > 3) licz[w] = (licz[w] || 0) + 1;
  const powt = Object.keys(licz).filter((w) => licz[w] > 1);
  if (powt.length) dodaj("UWAGA", "T4", `słowo powtórzone w title: ${powt.join(", ")}`);

  if (s.h1.length !== 1) dodaj("BLAD", "H0", `liczba H1 na stronie: ${s.h1.length}`);
  const h1 = s.h1[0] || "";
  const hl = [...h1].length;
  if (h1 && (hl < LIM.h1Min || hl > LIM.h1Max)) dodaj("UWAGA", "H1", `H1 ${hl} zn. (zakres ${LIM.h1Min}–${LIM.h1Max})`);

  const fraza = tresc(frazaGlowna(s.title));
  if (h1 && pokrycie(fraza, slowa(h1)) < 0.6)
    dodaj("UWAGA", "Z1", `fraza z title („${frazaGlowna(s.title)}”) nie powtarza się w H1`);

  if (slug) {
    const sw = slug.split("-");
    if (slug.length > LIM.slugMax)
      dodaj("UWAGA", "S1", `slug ${slug.length} zn. (max ${LIM.slugMax})${nowa ? "" : " – istniejącego adresu nie zmieniać"}`);
    if (nowa && sw.length > LIM.slugSlowaMax) dodaj("UWAGA", "S2", `slug ma ${sw.length} słów (max ${LIM.slugSlowaMax})`);
    if (nowa && sw.some((w) => STOP.has(w))) dodaj("UWAGA", "S3", "w slugu słowo typu i/w/na/do");
    if (nowa && /[^a-z0-9-]/.test(slug)) dodaj("BLAD", "S4", "slug: tylko małe litery bez polskich znaków, cyfry i myślniki");
    if (nowa && pokrycie(sw.filter((w) => !STOP.has(w)), slowa(s.title + " " + h1)) < 0.5)
      dodaj("UWAGA", "S5", "słowa ze sluga nie występują w title ani H1");
  }

  const mojaF = slowa(frazaGlowna(s.title));
  for (const o of wszystkie) {
    if (o.adres === s.adres) continue;
    if (o.title && norm(o.title) === norm(s.title)) dodaj("BLAD", "D1", `ten sam title co ${o.adres}`);
    if (h1 && o.h1[0] && norm(o.h1[0]) === norm(h1)) dodaj("BLAD", "D2", `ten sam H1 co ${o.adres}`);
    const jegoF = slowa(frazaGlowna(o.title));
    if (mojaF.length >= 2 && jegoF.length >= 2 && (zaczynaSie(mojaF, jegoF) || zaczynaSie(jegoF, mojaF)))
      dodaj("BLAD", "K1", `ta sama fraza na początku title co ${o.adres} („${frazaGlowna(o.title)}”)`);
  }
  return u;
}

function audyt() {
  const strony = wczytaj();
  const wyniki = strony.map((s) => ({ s, u: ocen(s, strony, false) }));
  const zBledem = wyniki.filter((w) => w.u.some((x) => x.poziom === "BLAD"));
  const zUwaga = wyniki.filter((w) => w.u.length && !w.u.some((x) => x.poziom === "BLAD"));
  const kody = {};
  for (const w of wyniki) for (const x of new Set(w.u.map((y) => y.kod))) kody[x] = (kody[x] || 0) + 1;

  const l = [];
  l.push(`# Audyt title, H1 i slugów`, "");
  l.push(`Data: ${new Date().toISOString().slice(0, 10)}. Stron w indeksie: ${strony.length}. Z błędem: ${zBledem.length}. Tylko z uwagą: ${zUwaga.length}. Czyste: ${strony.length - zBledem.length - zUwaga.length}.`, "");
  l.push("| Kod | Stron |", "|---|---|");
  for (const k of Object.keys(kody).sort()) l.push(`| ${k} | ${kody[k]} |`);
  l.push("");
  for (const w of [...zBledem, ...zUwaga]) {
    l.push(`## ${w.s.adres}`, "");
    l.push(`- title (${[...w.s.title].length}): ${w.s.title}`);
    l.push(`- H1 (${[...(w.s.h1[0] || "")].length}): ${w.s.h1[0] || "—"}`);
    for (const x of w.u) l.push(`- ${x.poziom} ${x.kod}: ${x.opis}`);
    l.push("");
  }
  fs.writeFileSync(RAPORT, l.join("\n"), "utf8");
  console.log(`Stron: ${strony.length} | z błędem: ${zBledem.length} | tylko z uwagą: ${zUwaga.length}`);
  for (const k of Object.keys(kody).sort()) console.log(`  ${k}: ${kody[k]}`);
  console.log(`Raport: ${RAPORT}`);
}

function arg(nazwa) {
  const i = process.argv.indexOf("--" + nazwa);
  return i > -1 ? process.argv[i + 1] : "";
}

function sprawdz() {
  const slug = arg("slug").replace(/^\/+/, "");
  const title = arg("title");
  const h1 = arg("h1") || title;
  if (!slug || !title) {
    console.error('Użycie: node tools/tytuly/tytuly.cjs sprawdz --slug blog/moj-slug --title "..." --h1 "..."');
    process.exit(1);
  }
  const s = { adres: "/" + slug, title, h1: [h1] };
  const u = ocen(s, wczytaj(), true);
  console.log(`slug  (${slug.split("/").pop().length}): ${slug}`);
  console.log(`title (${[...title].length}): ${title}`);
  console.log(`H1    (${[...h1].length}): ${h1}`);
  console.log(`fraza główna: ${frazaGlowna(title)}`);
  if (!u.length) console.log("OK – bez zastrzeżeń");
  for (const x of u) console.log(`${x.poziom} ${x.kod}: ${x.opis}`);
  process.exit(u.some((x) => x.poziom === "BLAD") ? 2 : 0);
}

const cmd = process.argv[2];
if (cmd === "audyt") audyt();
else if (cmd === "sprawdz") sprawdz();
else console.log("Polecenia: audyt | sprawdz --slug ... --title ... --h1 ...");
