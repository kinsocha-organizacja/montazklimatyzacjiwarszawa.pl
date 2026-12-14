import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import sitemap from "@astrojs/sitemap";
import { defineConfig } from "astro/config";
import fs from "fs";
import path from "path";

// Tylko serwer deweloperski: adres bez rozszerzenia (np. /gree/klimatyzatory-gree)
// serwuje public/gree/klimatyzatory-gree.html, tak jak robi to .htaccess na produkcji.
const publicHtmlWithoutExtension = {
  name: "public-html-without-extension",
  configureServer(server) {
    server.middlewares.use((req, _res, next) => {
      const url = (req.url || "").split("?")[0];
      if (url && !url.endsWith(".html") && !fs.existsSync(path.join("public", url)) && fs.existsSync(path.join("public", url + ".html"))) {
        req.url = url + ".html";
      }
      next();
    });
  },
};

const SITE = "https://montazklimatyzacjiwarszawa.pl";

// Strony .html z public/ nie przechodzą przez Astro, więc @astrojs/sitemap ich nie widzi.
// Do mapy trafia tylko strona, której canonical wskazuje na nią samą.
function publicHtmlPages(dir = "public") {
  const pages = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      pages.push(...publicHtmlPages(full));
    } else if (entry.name.endsWith(".html")) {
      const own = SITE + "/" + path.relative("public", full).split(path.sep).join("/").replace(/\.html$/, "");
      const html = fs.readFileSync(full, "utf8");
      const canonical = (html.match(/<link rel="canonical" href="([^"]+)"/) || [])[1];
      if (canonical === own && !/<meta name="robots"[^>]*noindex/i.test(html)) pages.push(own);
    }
  }
  return pages.sort();
}

export default defineConfig({
  site: SITE + "/",
  build: {
    format: "file",
  },
  integrations: [
    mdx(),
    react(),
    sitemap({ customPages: publicHtmlPages() }),
  ],
  vite: {
    plugins: [publicHtmlWithoutExtension],
    resolve: {
      alias: {
        "@data": path.resolve("./src/data"),
      },
    },
  },
});