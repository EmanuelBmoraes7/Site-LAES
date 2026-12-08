import { renderToString } from "react-dom/server";
import { Layout } from "./components/layout/Layout";
import type { PageId } from "./data/nav";
import Contato from "./pages/Contato";
import Diretoria from "./pages/Diretoria";
import Eventos from "./pages/Eventos";
import Inicio from "./pages/Inicio";
import NotFound from "./pages/NotFound";
import Noticias from "./pages/Noticias";
import Parceiros from "./pages/Parceiros";
import Processo from "./pages/Processo";
import Projetos from "./pages/Projetos";
import Sobre from "./pages/Sobre";

/* Usado só no build: gera o HTML inicial de cada página. */
const PAGES = { inicio: Inicio, sobre: Sobre, diretoria: Diretoria, projetos: Projetos, eventos: Eventos, noticias: Noticias, processo: Processo, parceiros: Parceiros, contato: Contato, "404": NotFound };

export function render(page: PageId, seed: Record<string, unknown> = {}) {
  (globalThis as { __LAES_SEED__?: Record<string, unknown> }).__LAES_SEED__ = seed;
  const Page = PAGES[page] ?? NotFound;
  return renderToString(
    <Layout page={page}>
      <Page />
    </Layout>
  );
}
