const fs = require("fs");
const path = require("path");
const sharp = require("sharp");

const ROOT = path.resolve(__dirname, "..", "..");
const BLOG = path.join(ROOT, "src", "content", "blog");
const WYJATKI = path.join(__dirname, "wyjatki.json");

const SZER = 1200;
const WYS = 675;

function sciezkaHero(plik) {
  const tresc = fs.readFileSync(plik, "utf8");
  const fm = tresc.match(/^---\r?\n([\s\S]*?)\r?\n---/);
  if (!fm) return null;
  const m = fm[1].match(/^hero:\s*['"]?([^'"\r\n]+)['"]?\s*$/m);
  if (!m) return null;
  const wpis = m[1].trim();
  if (wpis.startsWith("@assets/")) return path.join(ROOT, "src", "assets", wpis.slice("@assets/".length));
  return path.resolve(path.dirname(plik), wpis);
}

async function main() {
  const wyjatki = fs.existsSync(WYJATKI) ? JSON.parse(fs.readFileSync(WYJATKI, "utf8")) : {};
  const pliki = fs.readdirSync(BLOG).filter((f) => /\.mdx?$/.test(f)).sort();
  const bledy = [];
  const znane = [];
  let ok = 0;

  for (const f of pliki) {
    const slug = f.replace(/\.mdx?$/, "");
    const hero = sciezkaHero(path.join(BLOG, f));
    if (!hero) {
      bledy.push(`${slug}: brak pola hero we frontmatterze`);
      continue;
    }
    if (!fs.existsSync(hero)) {
      bledy.push(`${slug}: brak pliku ${path.relative(ROOT, hero)}`);
      continue;
    }
    const meta = await sharp(hero).metadata();
    if (meta.width === SZER && meta.height === WYS) {
      ok++;
      if (wyjatki[slug]) znane.push(`${slug}: hero ma już ${SZER} × ${WYS} – usuń wpis z tools/hero/wyjatki.json`);
      continue;
    }
    const opis = `${slug}: hero ${meta.width} × ${meta.height}, wymagane ${SZER} × ${WYS} (${path.relative(ROOT, hero)})`;
    if (wyjatki[slug]) znane.push(`${opis} | powód: ${wyjatki[slug]}`);
    else bledy.push(opis);
  }

  console.log(`Hero ${SZER} × ${WYS}: ${ok} z ${pliki.length} artykułów`);
  if (znane.length) {
    console.log("\nZNANE WYJĄTKI (tools/hero/wyjatki.json):");
    znane.forEach((z) => console.log("  " + z));
  }
  if (bledy.length) {
    console.log("\nBLAD:");
    bledy.forEach((b) => console.log("  " + b));
    process.exit(1);
  }
  console.log("\nBrak nowych błędów.");
}

main();
