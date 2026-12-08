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

/* Abas "Eu sou" do hero: o público que a Liga quer alcançar (enunciado do exame). */
export type PersonaId = "estudante" | "professor" | "empresa" | "comunidade";
export const PERSONAS: {
  id: PersonaId; label: string; headline: string; sub: string;
  primary: { label: string; href: string }; secondary: { label: string; href: string };
}[] = [
  {
    id: "estudante",
    label: "Estudante",
    headline: "Engenharia de software se aprende construindo.",
    sub: "A LAES reúne estudantes da UniCatólica para estudar em grupo, tirar projetos do papel e trazer o mercado para dentro da faculdade.",
    primary: { label: "Quero participar", href: "processo-seletivo.html" },
    secondary: { label: "Ver próximos eventos", href: "eventos.html" },
  },
  {
    id: "professor",
    label: "Professor",
    headline: "Oriente projetos que saem da sala de aula.",
    sub: "Proponha temas, oriente equipes e apoie os workshops, oficinas e palestras organizados pela Liga.",
    primary: { label: "Falar com a Liga", href: "contato.html?assunto=Projetos" },
    secondary: { label: "Ver projetos", href: "projetos.html" },
  },
  {
    id: "empresa",
    label: "Empresa",
    headline: "Leve desafios reais para quem vai resolvê-los.",
    sub: "Apoie eventos, proponha problemas para os projetos da Liga e conheça estudantes de engenharia de software antes de todo mundo.",
    primary: { label: "Propor uma parceria", href: "contato.html?assunto=Parceria" },
    secondary: { label: "Ver parceiros", href: "parceiros.html" },
  },
  {
    id: "comunidade",
    label: "Comunidade",
    headline: "Conhecimento aberto, eventos para todos.",
    sub: "Workshops, oficinas, palestras e eventos como o DEMODAY e o Hackarun, que aproximam a Liga da comunidade.",
    primary: { label: "Ver a agenda", href: "eventos.html" },
    secondary: { label: "Ler as notícias", href: "noticias.html" },
  },
];
