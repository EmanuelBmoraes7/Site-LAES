/*
 * Pré-renderização: depois do build, coloca o HTML de cada página dentro do
 * <div id="root"> de cada arquivo em dist/. O título, o menu e os textos ficam
 * visíveis antes do JavaScript carregar (mais rápido e melhor para buscadores).
 */
import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { pathToFileURL } from "node:url";

const dist = "dist";
const ssrDir = "dist-ssr";
const { render } = await import(pathToFileURL(join(ssrDir, "entry-server.js")).href);

// Só o config.json entra no HTML: o conteúdo dele não depende da data de hoje
// (eventos e notícias dependem de "hoje", por isso continuam vindo do fetch).
const seed = { "config.json": JSON.parse(readFileSync(join(dist, "data", "config.json"), "utf8")) };
const seedScript = `<script>window.__LAES_SEED__=${JSON.stringify(seed).replace(/</g, "\\u003c")}</script>`;

let count = 0;
for (const file of readdirSync(dist).filter((f) => f.endsWith(".html"))) {
  const path = join(dist, file);
  const html = readFileSync(path, "utf8");
  const page = html.match(/<body[^>]*data-page="([^"]+)"/)?.[1];
  if (!page) continue;
  const markup = render(page, seed);
  writeFileSync(path, html.replace('<div id="root"></div>', `${seedScript}<div id="root">${markup}</div>`));
  count++;
}
rmSync(ssrDir, { recursive: true, force: true });
console.log(`pré-renderizadas ${count} páginas`);
