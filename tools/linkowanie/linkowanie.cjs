#!/usr/bin/env node
// System linkowania wewnetrznego montazklimatyzacjiwarszawa.pl
// Uzycie (z katalogu projektu):
//   node tools/linkowanie/linkowanie.cjs status            – raport: co niezagospodarowane, co zmienic przy nowej stronie/artykule
//   node tools/linkowanie/linkowanie.cjs artykuly --zapisz – dopisuje nowe artykuly do rejestru (dane/artykuly.json) z rozpoznanym miejscem DO POTWIERDZENIA
//   node tools/linkowanie/linkowanie.cjs sasiedzi --apply  – wstawia/odswieza zdanie z linkami do sasiednich dzielnic na podstronach (dane/sasiedzi.json)
//   node tools/linkowanie/linkowanie.cjs karty --apply     – wstawia/odswieza <PoradnikSection slugs /> na podstronach (dobor po miejscu i usludze)
//   node tools/linkowanie/linkowanie.cjs hub --apply       – wstawia/odswieza zdanie z linkiem do strony zbiorczej /klimatyzacja-warszawa (dane/hub.json)
// Bez --apply / --zapisz nic nie jest zmieniane.
const fs = require("fs");
const path = require("path");
const ROOT = path.resolve(__dirname, "../..");
const DANE = (f) => path.join(__dirname, "dane", f);
const J = (f) => JSON.parse(fs.readFileSync(DANE(f), "utf8"));
const PAGES = path.join(ROOT, "src/pages"), ART = path.join(ROOT, "src/content/blog");
const cmd = process.argv[2] || "status", APPLY = process.argv.includes("--apply") || process.argv.includes("--zapisz");

const miejsca = J("miejsca.json"), strony = J("strony.json"), sasiedzi = J("sasiedzi.json");
const artykuly = fs.existsSync(DANE("artykuly.json")) ? J("artykuly.json") : {};

// ---------- slowa zakazane (regula 8a CLAUDE.md) ----------
const FS = /serwis|przegląd|czyszczeni|odgrzybi|napraw|nabijan|uzupełni\p{L}* czynnik/iu; // nie na montaz-*
const FM = /montaż|montow|montażyst|instalacj\p{L}* klimatyz/iu;                          // nie na serwis-*/przeglad-*/czyszczenie-*/naprawa-*

// ---------- rozpoznawanie miejsc w tekscie ----------
const WZORCE = {
  "Anin": "Anin\\p{L}*", "Bemowo": "Bemow\\p{L}*", "Białołęka": "Białoł\\p{L}*", "Bielany": "Bielan\\p{L}*", "Bródno": "Bródn\\p{L}*", "Mokotów": "Mokot\\p{L}*",
  "Ochota": "Ochot\\p{L}*", "Praga Północ": "Pra(ga|dze|gi|gę) Półn\\p{L}*", "Praga Południe": "Pra(ga|dze|gi|gę) Połud\\p{L}*", "Rembertów": "Rembert\\p{L}*",
  "Targówek": "Targ[óo]w\\p{L}*", "Ursynów": "Ursyn\\p{L}*", "Stara Miłosna": "Star\\p{L}* Miłos\\p{L}*", "Wawer": "Waw(er|r)\\p{L}*", "Wola": "Wol[aiąę](?! Grzyb)", "Zacisze": "Zacisz\\p{L}*",
  "Annopol": "Annopol\\p{L}*", "Gocław": "Gocław\\p{L}*", "Grochów": "Groch[óo]w\\p{L}*", "Kobiałka": "Kobiałk\\p{L}*", "Nowodwory": "Nowodwor\\p{L}*", "Tarchomin": "Tarchomin\\p{L}*",
  "Ursus": "Ursus\\p{L}*", "Wesoła": "Wesoł\\p{L}*", "Wilanów": "Wilan[óo]w\\p{L}*", "Włochy": "Włoch\\p{L}*", "Żerań": "Żera\\p{L}*", "Żoliborz": "Żolibor\\p{L}*",
  "Śródmieście": "Śródmie\\p{L}*", "Falenica": "Falenic\\p{L}*", "Saska Kępa": "Sask\\p{L}* Kęp\\p{L}*",
  "Legionowo": "Legionow\\p{L}*", "Marki": "(w|we|do|z|koło|pod) Mark(ach|ami)|(do|z|koło) Marek", "Ząbki": "Ząbk\\p{L}*", "Wołomin": "Wołomin\\p{L}*", "Otwock": "Otwock\\p{L}*", "Piaseczno": "Piaseczn\\p{L}*",
  "Radzymin": "Radzymin\\p{L}*", "Józefów": "Józef[óo]w\\p{L}*", "Sulejówek": "Sulej[óo]w\\p{L}*", "Kobyłka": "Kobyłk\\p{L}*",
};
const RE = Object.fromEntries(Object.entries(WZORCE).map(([k, v]) => [k, new RegExp("(?<!\\p{L})(" + v + ")(?!\\p{L})", "iu")]));
const SCOPE = /dojeżdża|obsługuj|działam|jeździmy|wykonujemy|pracujemy|montujemy w|w całej warszawie|okolic|m\.in\.|między innymi|oprócz|poza warszaw|regularnie/iu;
const znajdzMiejsca = (txt) => Object.keys(RE).filter((m) => RE[m].test(txt));

const fmField = (fm, k) => {
  const m = fm.match(new RegExp("^" + k + ":[ \\t]*>-[ \\t]*\\r?\\n((?:[ \\t]+.*\\r?\\n?)+)", "m"));
  if (m) return m[1].replace(/\s+/g, " ").trim();
  const s = fm.match(new RegExp("^" + k + ":[ \\t]*(.*)$", "m"));
  return s ? s[1].replace(/\r$/, "").replace(/^["']|["']$/g, "").trim() : "";
};
function czytajArtykul(slug) {
  const s = fs.readFileSync(path.join(ART, slug + ".mdx"), "utf8");
  const fm = s.slice(0, s.indexOf("\n---", 4));
  const body = s.slice(fm.length);
  const title = fmField(fm, "title"), desc = fmField(fm, "description");
  const head = [title, fmField(fm, "heroTitle"), fmField(fm, "articleHeadline"), fmField(fm, "heroLead"), desc].join(" ");
  const paras = body.split(/\r?\n\r?\n/).map((p) => p.replace(/\s+/g, " ").trim()).filter((p) => p && !/^<script|^import|^<div class="cta|^<details|^<img/.test(p));
  return { slug, title, desc, head, paras, okM: !FS.test(title + " " + desc), okS: !FM.test(title + " " + desc) };
}
function rozpoznajMiejsce(a) {
  const wHead = znajdzMiejsca(a.head);
  if (wHead.length) return { miejsce: wHead[0], zrodlo: "tytuł/nagłówek/opis" };
  // kontekst: pierwsza polowa tresci, akapity NIE bedace zdaniem o zasiegu
  for (const p of a.paras.slice(0, Math.ceil(a.paras.length / 2))) {
    if (SCOPE.test(p)) continue;
    const m = znajdzMiejsca(p);
    if (m.length) return { miejsce: m[0], zrodlo: "kontekst treści: „" + p.slice(0, 90) + "…”" };
  }
  return { miejsce: null, zrodlo: "brak miejsca (poradnik ogólny)" };
}
const zgadnijUsluge = (a) => { const s = FS.test(a.title), m = FM.test(a.title); return s && !m ? "serwis" : m && !s ? "montaz" : "oba"; };
const uslugi = (u) => (u === "oba" ? ["montaz", "serwis"] : [u]);

const listaArtykulow = () => fs.readdirSync(ART).filter((f) => f.endsWith(".mdx")).map((f) => f.replace(".mdx", ""));
const lokalnaStrona = (slug) => /^(montaz-klimatyzacji-|serwis-klimatyzacji|przeglad-klimatyzacji|czyszczenie-klimatyzacji|naprawa-klimatyzacji|odgrzybianie-klimatyzacji)/.test(slug);
const uslugaZeSluga = (slug) => (/^montaz-/.test(slug) ? "montaz" : "serwis");
const listaStron = () => fs.readdirSync(PAGES).filter((f) => f.endsWith(".astro")).map((f) => f.replace(".astro", "")).filter(lokalnaStrona);
const km = (a, b) => { const r = Math.PI / 180, dl = (b.lon - a.lon) * r * Math.cos(((a.lat + b.lat) / 2) * r), dp = (b.lat - a.lat) * r; return 6371 * Math.sqrt(dl * dl + dp * dp); };
const grupa = (u) => (u === "montaz" ? "M" : "S");
function najblizsze(slug, n = 3) {
  const s = strony[slug]; if (!s || !s.miejsce || !miejsca[s.miejsce]) return [];
  const typ = miejsca[s.miejsce].typ;
  return Object.entries(strony)
    .filter(([k, o]) => k !== slug && !o.pomijac && o.miejsce && miejsca[o.miejsce] && o.usluga === s.usluga && miejsca[o.miejsce].typ === typ && o.miejsce !== s.miejsce)
    .map(([k, o]) => [k, km(miejsca[s.miejsce], miejsca[o.miejsce])]).sort((a, b) => a[1] - b[1]).slice(0, n).map(([k, d]) => k + " (" + d.toFixed(1) + " km)");
}
const zdanieBlok = (slug) => { const src = fs.readFileSync(path.join(PAGES, slug + ".astro"), "utf8"); const i = src.indexOf("<!-- nearby-links -->"); if (i < 0) return null; const j = src.indexOf("</p>", i); return { src, i, j, linki: [...src.slice(i, j).matchAll(/href="\/([^"#]+)"/g)].map((m) => m[1]) }; };
const kartyNaStronie = (slug) => { const src = fs.readFileSync(path.join(PAGES, slug + ".astro"), "utf8"); const m = src.match(/<PoradnikSection[^>]*slugs=\{(\[[^\]]*\])\}/); return { src, ma: src.includes("<PoradnikSection"), slugs: m ? JSON.parse(m[1]) : null }; };

// Miejsce wstawienia zdan: sekcja z H2 o okolicy/osiedlach/dojezdzie, po jej ostatnim akapicie.
const H2_OKOLICA = /<h2[^>]*>[^<]*(okolic|Osiedla|Dojazd|Obszar działania)[^<]*<\/h2>/i;
function koniecSekcjiOkolica(src) {
  const hm = src.match(H2_OKOLICA); if (!hm) return -1;
  const end = src.indexOf("</section>", hm.index); if (end < 0) return -1;
  const p = src.lastIndexOf("</p>", end);
  return p > hm.index ? p + 4 : hm.index + hm[0].length;
}
const wciecie = (src, at) => (src.slice(src.lastIndexOf("\n", at - 1) + 1).match(/^\s*/) || [""])[0];

// ---------- dobor kart (artykuly na podstronach) ----------
function doborKart() {
  const arts = {};
  for (const slug of listaArtykulow()) {
    const a = czytajArtykul(slug); const r = artykuly[slug] || {};
    const usluga = r.usluga || zgadnijUsluge(a);
    const miejsce = r.potwierdzone ? r.miejsce : null; // niepotwierdzone miejsce nie liczy sie do dopasowania
    arts[slug] = { slug, usluga, miejsce, okM: a.okM && usluga !== "serwis", okS: a.okS && usluga !== "montaz", links: 0, tytul: a.title };
  }
  const ok = (a, g) => (g === "M" ? a.okM : a.okS);
  const pool = (g) => Object.values(arts).filter((a) => ok(a, g));
  const list = Object.entries(strony).filter(([, s]) => !s.pomijac).map(([slug, s]) => ({ slug, g: grupa(s.usluga), miejsce: s.miejsce, prefer: s.preferencje_kart || [], chosen: [] }));
  const use = (pg, a) => { pg.chosen.push(a.slug); a.links++; };
  const problemy = [];
  for (const pg of list) {
    for (const s of pg.prefer) { const a = arts[s]; if (!a) { problemy.push(pg.slug + ": preferencja " + s + " nie istnieje"); continue; } if (!ok(a, pg.g)) { problemy.push(pg.slug + ": preferencja " + s + " zakazana słownictwem"); continue; } use(pg, a); }
    if (pg.miejsce) { const c = pool(pg.g).filter((a) => a.miejsce === pg.miejsce && !pg.chosen.includes(a.slug)).sort((x, y) => x.links - y.links); for (const a of c) { if (pg.chosen.length >= 2) break; use(pg, a); } }
  }
  for (const pg of list) while (pg.chosen.length < 2) { const c = pool(pg.g).filter((a) => !pg.chosen.includes(a.slug)).sort((x, y) => x.links - y.links)[0]; if (!c) break; use(pg, c); }
  for (const a of Object.values(arts)) while (a.links < 2) { const c = list.filter((pg) => ok(a, pg.g) && !pg.chosen.includes(a.slug) && pg.chosen.length < 3).sort((x, y) => x.chosen.length - y.chosen.length)[0]; if (!c) break; use(c, a); }
  return { arts, list, problemy };
}

// ---------- komendy ----------
if (cmd === "artykuly") {
  let nowe = 0;
  for (const slug of listaArtykulow()) {
    if (artykuly[slug]) continue;
    const a = czytajArtykul(slug); const r = rozpoznajMiejsce(a);
    artykuly[slug] = { tytul: a.title, usluga: zgadnijUsluge(a), miejsce: r.miejsce, zrodlo: r.zrodlo, potwierdzone: false };
    nowe++; console.log("NOWY: " + slug + " | usługa: " + artykuly[slug].usluga + " | miejsce: " + (r.miejsce || "—") + " | " + r.zrodlo);
  }
  if (APPLY) { fs.writeFileSync(DANE("artykuly.json"), JSON.stringify(artykuly, null, 2) + "\n"); console.log("zapisano " + nowe + " nowych wpisów do dane/artykuly.json (potwierdzone: false – sprawdź i ustaw true)"); }
  else console.log(nowe + " nowych artykułów; użyj --zapisz, żeby dopisać do rejestru");
  process.exit(0);
}

if (cmd === "sasiedzi") {
  let n = 0;
  for (const [slug, e] of Object.entries(sasiedzi)) {
    if (!e.zdanie || !e.cele || !e.cele.length) continue;
    const file = path.join(PAGES, slug + ".astro"); if (!fs.existsSync(file)) { console.log("BRAK PLIKU " + slug); continue; }
    for (const t of e.cele) { if (!strony[t] || !strony[t].anchor) throw new Error(slug + ": cel " + t + " bez anchora w strony.json"); if (!fs.existsSync(path.join(PAGES, t + ".astro"))) throw new Error(slug + ": cel " + t + " nie istnieje"); }
    const links = e.cele.map((t) => `<a href="/${t}">${strony[t].anchor}</a>`);
    if (["{a}", "{b}", "{c}"].filter((x) => e.zdanie.includes(x)).length !== links.length) throw new Error(slug + ": liczba miejsc {a}{b}{c} w zdaniu różni się od liczby celów");
    const zd = e.zdanie.replace("{a}", links[0]).replace("{b}", links[1] || "").replace("{c}", links[2] || "");
    const src = fs.readFileSync(file, "utf8"); const i = src.indexOf("<!-- nearby-links -->");
    let out;
    if (i >= 0) { const j = src.indexOf("</p>", i); const indent = wciecie(src, i); out = src.slice(0, i) + `<!-- nearby-links -->\n${indent}<p>\n${indent}  ${zd}\n${indent}</p>` + src.slice(j + 4); }
    else { const at = koniecSekcjiOkolica(src); if (at < 0) { console.log("BRAK SEKCJI O OKOLICY " + slug); continue; } const indent = wciecie(src, at); out = src.slice(0, at) + `\n\n${indent}<!-- nearby-links -->\n${indent}<p>\n${indent}  ${zd}\n${indent}</p>` + src.slice(at); }
    if (out !== src) { n++; console.log((APPLY ? "ZAPISUJĘ " : "ZMIENIŁBYM ") + slug + " -> " + e.cele.join(", ")); if (APPLY) fs.writeFileSync(file, out); }
  }
  console.log(APPLY ? "zapisano " + n + " stron" : n + " stron do zmiany; użyj --apply");
  process.exit(0);
}

if (cmd === "hub") {
  // Link z podstron do strony zbiorczej (dane/hub.json → cel). Miejsce: zaraz po zdaniu o sąsiadach (<!-- nearby-links -->),
  // a gdy go nie ma – po ostatnim akapicie sekcji o okolicy.
  const hub = J("hub.json"); let n = 0;
  if (!fs.existsSync(path.join(PAGES, hub.cel + ".astro"))) throw new Error("cel " + hub.cel + " nie istnieje");
  for (const [slug, e] of Object.entries(hub.strony)) {
    const file = path.join(PAGES, slug + ".astro"); if (!fs.existsSync(file)) { console.log("BRAK PLIKU " + slug); continue; }
    if (!e.zdanie.includes("{link}")) throw new Error(slug + ": zdanie bez {link}");
    const zd = e.zdanie.replace("{link}", `<a href="/${hub.cel}">${e.anchor}</a>`);
    const src = fs.readFileSync(file, "utf8");
    let base = src; const old = base.indexOf("<!-- hub-link -->");
    if (old >= 0) { const s = base.lastIndexOf("\n", old); const j = base.indexOf("</p>", old) + 4; base = base.slice(0, s) + base.slice(j); }
    let at; const nb = base.indexOf("<!-- nearby-links -->");
    if (nb >= 0) at = base.indexOf("</p>", nb) + 4;
    else { at = koniecSekcjiOkolica(base); if (at < 0) { console.log("BRAK SEKCJI O OKOLICY " + slug); continue; } }
    const indent = wciecie(base, at);
    const out = base.slice(0, at) + `\n${indent}<!-- hub-link -->\n${indent}<p>\n${indent}  ${zd}\n${indent}</p>` + base.slice(at);
    if (out !== src) { n++; console.log((APPLY ? "ZAPISUJĘ " : "ZMIENIŁBYM ") + slug + " -> /" + hub.cel + " („" + e.anchor + "”)"); if (APPLY) fs.writeFileSync(file, out); }
  }
  console.log(APPLY ? "zapisano " + n + " stron" : n + " stron do zmiany; użyj --apply");
  process.exit(0);
}

if (cmd === "karty") {
  const { list, problemy, arts } = doborKart(); problemy.forEach((p) => console.log("UWAGA: " + p));
  let n = 0;
  for (const pg of list) {
    const file = path.join(PAGES, pg.slug + ".astro"); if (!fs.existsSync(file)) { console.log("BRAK PLIKU " + pg.slug); continue; }
    if (!pg.chosen.length) { console.log("BEZ KART (brak pasującego artykułu) " + pg.slug); continue; }
    const before = fs.readFileSync(file, "utf8"); let src = before;
    const tag = `<PoradnikSection slugs={${JSON.stringify(pg.chosen)}} />`;
    if (!src.includes('import PoradnikSection from "@components/PoradnikSection.astro";')) src = src.replace(/^(import Default from [^\n]*\n)/m, `$1import PoradnikSection from "@components/PoradnikSection.astro";\n`);
    if (src.includes("<PoradnikSection")) src = src.replace(/<PoradnikSection[^>]*\/>/, tag);
    else if (src.includes("  <!-- FAQ -->")) src = src.replace("  <!-- FAQ -->", `  ${tag}\n\n  <!-- FAQ -->`);
    else src = src.replace(/\n<\/Default>\s*$/, `\n  ${tag}\n\n</Default>\n`);
    if (src !== before) { n++; console.log((APPLY ? "ZAPISUJĘ " : "ZMIENIŁBYM ") + pg.slug + " -> " + pg.chosen.join(", ")); if (APPLY) fs.writeFileSync(file, src); }
  }
  const rozklad = {}; Object.values(arts).forEach((a) => (rozklad[a.links] = (rozklad[a.links] || 0) + 1));
  console.log("rozkład linków na artykuł: " + Object.entries(rozklad).map(([k, v]) => k + " linków: " + v + " art.").join(" | "));
  console.log(APPLY ? "zapisano " + n + " stron" : n + " stron do zmiany; użyj --apply");
  process.exit(0);
}

// ---------- status ----------
const H = (t) => console.log("\n=== " + t);
const stronyNaDysku = listaStron();

H("NOWE PODSTRONY LOKALNE NIEZAREJESTROWANE (dopisz do dane/strony.json: usluga, miejsce, anchor)");
let nowych = 0;
for (const slug of stronyNaDysku) {
  if (strony[slug]) continue; nowych++;
  const ascii = (s) => s.toLowerCase().replace(/[ąćęłńóśźż]/g, (c) => ({ ą: "a", ć: "c", ę: "e", ł: "l", ń: "n", ó: "o", ś: "s", ź: "z", ż: "z" }[c])).replace(/ /g, "-");
  const kand = Object.keys(miejsca).filter((m) => slug.includes(ascii(m)));
  const usl = uslugaZeSluga(slug);
  console.log("  " + slug + " | usługa: " + usl + " | miejsce (domysł ze sluga): " + (kand.join("/") || "? (brak w dane/miejsca.json – dopisz ze współrzędnymi)"));
  if (kand[0]) { strony[slug] = { usluga: usl, miejsce: kand[0] }; console.log("    najbliżsi sąsiedzi tej samej usługi: " + najblizsze(slug).join(", "));
    const wplyw = Object.keys(strony).filter((k) => k !== slug && strony[k].miejsce && strony[k].usluga === usl && najblizsze(k).some((x) => x.startsWith(slug + " ")));
    console.log("    strony, dla których ta nowa jest teraz wśród 3 najbliższych (rozważ podmianę w dane/sasiedzi.json): " + (wplyw.join(", ") || "żadna")); delete strony[slug]; }
}
if (!nowych) console.log("  brak");
H("PODSTRONY Z REJESTRU, KTÓRYCH NIE MA NA DYSKU (usunięte? wykreśl z dane/*.json)");
const brakujace = Object.keys(strony).filter((s) => !fs.existsSync(path.join(PAGES, s + ".astro"))); console.log("  " + (brakujace.join(", ") || "brak"));

H("NOWE ARTYKUŁY SPOZA REJESTRU (uruchom: artykuly --zapisz, potem potwierdź miejsce)");
const noweArt = listaArtykulow().filter((s) => !artykuly[s]);
noweArt.forEach((s) => { const a = czytajArtykul(s); const r = rozpoznajMiejsce(a); console.log("  " + s + " | " + zgadnijUsluge(a) + " | miejsce: " + (r.miejsce || "—") + " | " + r.zrodlo); });
if (!noweArt.length) console.log("  brak");
H("ARTYKUŁY Z MIEJSCEM DO POTWIERDZENIA (dane/artykuly.json → potwierdzone: true, popraw usługę i miejsce, jeśli błędne)");
const doPotw = Object.entries(artykuly).filter(([, a]) => !a.potwierdzone); doPotw.forEach(([s, a]) => console.log("  " + s + " | " + a.usluga + " | " + (a.miejsce || "—") + " | " + a.zrodlo)); if (!doPotw.length) console.log("  brak");

H("ARTYKUŁY CZEKAJĄCE NA PODSTRONĘ (jest miejsce zlecenia, nie ma podstrony tej usługi dla tego miejsca)");
const czeka = {};
for (const [s, a] of Object.entries(artykuly)) { if (!a.potwierdzone || !a.miejsce) continue; for (const u of uslugi(a.usluga)) { const jest = Object.values(strony).some((p) => !p.pomijac && p.miejsce === a.miejsce && p.usluga === u); if (!jest) (czeka[u + " " + a.miejsce] = czeka[u + " " + a.miejsce] || []).push(s); } }
Object.entries(czeka).forEach(([k, v]) => console.log("  gdy powstanie strona „" + k + "”: podlinkować " + v.join(", "))); if (!Object.keys(czeka).length) console.log("  brak");

H("ARTYKUŁY, KTÓRE NIE MOGĄ BYĆ W KARTACH NA ŻADNEJ PODSTRONIE (tytuł/opis miesza słownictwo montaż + serwis; naprawa = zmiana tytułu/opisu)");
const zab = listaArtykulow().map(czytajArtykul).filter((a) => { const u = (artykuly[a.slug] || {}).usluga || zgadnijUsluge(a); return !(a.okM && u !== "serwis") && !(a.okS && u !== "montaz"); });
zab.forEach((a) => { const s = fs.readFileSync(path.join(ART, a.slug + ".mdx"), "utf8"); const ma = /href="\/"|\]\(\/\)/.test(s); console.log("  " + (ma ? "ok  " : "BRAK") + " link do „/” z anchorem tematycznym | " + a.slug + " | " + a.title.slice(0, 60)); }); if (!zab.length) console.log("  brak");
console.log("  (taki artykuł linkuje do strony głównej anchorem w skali miasta, np. „montaż klimatyzacji w Warszawie”)");

H("PODSTRONY BEZ ZDANIA O SĄSIADACH (<!-- nearby-links -->) mimo miejsca w rejestrze");
const bezSas = Object.entries(strony).filter(([s, o]) => !o.pomijac && o.miejsce && fs.existsSync(path.join(PAGES, s + ".astro")) && !zdanieBlok(s) && !(sasiedzi[s] && (sasiedzi[s].recznie || sasiedzi[s].uwaga)));
bezSas.forEach(([s]) => console.log("  " + s + (sasiedzi[s] ? "" : " (brak też wpisu w dane/sasiedzi.json; propozycja: " + (najblizsze(s).join(", ") || "brak innych stron tej usługi") + ")"))); if (!bezSas.length) console.log("  brak");
H("PODSTRONY, NA KTÓRYCH LINKI SĄSIADÓW RÓŻNIĄ SIĘ OD dane/sasiedzi.json (uruchom: sasiedzi --apply)");
let roz = 0; for (const [s, e] of Object.entries(sasiedzi)) { if (!e.zdanie) continue; const b = zdanieBlok(s); if (b && b.linki.join() !== e.cele.join()) { roz++; console.log("  " + s + ": na stronie " + b.linki.join(", ") + " | w rejestrze " + e.cele.join(", ")); } } if (!roz) console.log("  brak");

H("PODSTRONY BEZ SEKCJI PORADNIKA / Z INNYM DOBOREM NIŻ WYLICZONY (uruchom: karty --apply)");
const { list, problemy } = doborKart(); problemy.forEach((p) => console.log("  UWAGA: " + p));
let dk = 0; for (const pg of list) { if (!fs.existsSync(path.join(PAGES, pg.slug + ".astro"))) continue; const k = kartyNaStronie(pg.slug); if (!k.ma) { dk++; console.log("  " + pg.slug + ": brak sekcji | wyliczone " + (pg.chosen.join(", ") || "nic – brak pasującego artykułu")); } else if (k.slugs && k.slugs.join() !== pg.chosen.join()) { dk++; console.log("  " + pg.slug + ": na stronie " + k.slugs.join(", ") + " | wyliczone " + pg.chosen.join(", ")); } } if (!dk) console.log("  brak");

H("PODSTRONY BEZ ŻADNEGO ARTYKUŁU ZE SWOJEGO MIEJSCA (informacyjnie: temat na następną realizację)");
const pokryte = new Set(Object.values(artykuly).filter((a) => a.potwierdzone && a.miejsce).map((a) => uslugi(a.usluga).map((u) => u + " " + a.miejsce)).flat());
const bezArt = Object.entries(strony).filter(([, o]) => !o.pomijac && o.miejsce && !pokryte.has(o.usluga + " " + o.miejsce)).map(([s]) => s);
console.log("  " + (bezArt.length ? bezArt.length + " stron: " + bezArt.join(", ") : "brak"));
