import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { Layout } from "./components/layout/Layout";
import type { PageId } from "./data/nav";
import { loadJSON } from "./lib/data";
import { LOADERS } from "./pages/registry";
import "./index.css";

/*
 * Cada .html define <body data-page="..."> e já vem com o HTML da página
 * pré-renderizado no build (scripts/prerender.mjs). Aqui o React só "hidrata":
 * liga os eventos ao HTML que já está na tela, sem redesenhar.
 */
const page = (document.body.dataset.page as PageId) || "inicio";
const root = document.getElementById("root")!;

// Começa a baixar os JSON da página já, em paralelo com o código da página (sem "cascata").
const DATA: Partial<Record<PageId, string[]>> = {
  inicio: ["eventos.json", "projetos.json", "diretoria.json", "noticias.json"],
  diretoria: ["diretoria.json"],
  projetos: ["projetos.json"],
  eventos: ["eventos.json"],
  noticias: ["noticias.json"],
  parceiros: ["parceiros.json"],
};
for (const f of ["config.json", ...(DATA[page] ?? [])]) loadJSON(f).catch(() => {});

LOADERS[page in LOADERS ? page : "404"]().then(({ default: Page }) => {
  const app = (
    <StrictMode>
      <Layout page={page}>
        <Page />
      </Layout>
    </StrictMode>
  );
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
