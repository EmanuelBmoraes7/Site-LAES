/* Navegação e textos de interface (o conteúdo da Liga fica em public/data). */

export type PageId =
  | "inicio" | "sobre" | "diretoria" | "projetos" | "eventos"
  | "noticias" | "processo" | "parceiros" | "contato" | "404";

export const NAV: { id: PageId; label: string; href: string }[] = [
  { id: "inicio", label: "Início", href: "index.html" },
  { id: "sobre", label: "Sobre", href: "sobre.html" },
  { id: "diretoria", label: "Diretoria", href: "diretoria.html" },
  { id: "projetos", label: "Projetos", href: "projetos.html" },
  { id: "eventos", label: "Eventos", href: "eventos.html" },
  { id: "noticias", label: "Notícias", href: "noticias.html" },
  { id: "processo", label: "Processo seletivo", href: "processo-seletivo.html" },
  { id: "parceiros", label: "Parceiros", href: "parceiros.html" },
  { id: "contato", label: "Contato", href: "contato.html" },
];

export const CTA_PARTICIPAR = "processo-seletivo.html";
