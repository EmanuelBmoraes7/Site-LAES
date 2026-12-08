import type { ComponentType } from "react";
import type { PageId } from "../data/nav";

/* Carregamento de cada página sob demanda (o navegador baixa só a página aberta). */
export const LOADERS: Record<PageId, () => Promise<{ default: ComponentType }>> = {
  inicio: () => import("./Inicio"),
  sobre: () => import("./Sobre"),
  diretoria: () => import("./Diretoria"),
  projetos: () => import("./Projetos"),
  eventos: () => import("./Eventos"),
  noticias: () => import("./Noticias"),
  processo: () => import("./Processo"),
  parceiros: () => import("./Parceiros"),
  contato: () => import("./Contato"),
  "404": () => import("./NotFound"),
};
