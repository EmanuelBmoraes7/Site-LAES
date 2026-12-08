import { AtSign, Code2, Link2, Mail, MapPin } from "lucide-react";
import { NAV } from "../../data/nav";
import type { Config } from "../../data/types";
import { useJSON } from "../../lib/data";
import { Container } from "../ui/Container";
import { Txt } from "../ui/Txt";
import { Logo } from "./Logo";

export function Footer() {
  const { data } = useJSON<Config>("config.json");
  const c = data?.contato;
  const redes = [
    c?.instagram && { href: c.instagram, label: "Instagram", icon: AtSign },
    c?.linkedin && { href: c.linkedin, label: "LinkedIn", icon: Link2 },
    c?.github && { href: c.github, label: "GitHub", icon: Code2 },
  ].filter(Boolean) as { href: string; label: string; icon: typeof AtSign }[];
  const half = Math.ceil(NAV.length / 2);

  return (
    <footer className="mt-auto border-t border-line bg-bg-elevated/50 pt-14 pb-10">
      <Container>
        <div className="grid gap-10 md:grid-cols-[1.3fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-5 max-w-xs text-sm leading-relaxed text-muted">
              Liga Acadêmica de Engenharia de Software da UniCatólica, em Palmas, Tocantins.
            </p>
          </div>

          <nav aria-label="Rodapé">
            <h2 className="text-sm font-medium text-fg">Navegação</h2>
            <ul className="mt-4 grid grid-cols-2 gap-x-6 gap-y-2.5 text-sm">
              {[...NAV.slice(0, half), ...NAV.slice(half)].map((n) => (
                <li key={n.id}><a href={n.href} className="text-muted transition-colors hover:text-fg">{n.label}</a></li>
              ))}
            </ul>
          </nav>

          <div>
            <h2 className="text-sm font-medium text-fg">Acompanhe a Liga</h2>
            <ul className="mt-4 space-y-2.5 text-sm">
              {c?.email && (
                <li className="flex items-center gap-2.5 text-muted">
                  <Mail className="size-4 text-accent" aria-hidden /><a href={`mailto:${c.email}`} className="hover:text-fg">{c.email}</a>
                </li>
              )}
              {redes.map((r) => (
                <li key={r.label} className="flex items-center gap-2.5 text-muted">
                  <r.icon className="size-4 text-accent" aria-hidden />
                  <a href={r.href} target="_blank" rel="noopener noreferrer" className="hover:text-fg">{r.label}</a>
                </li>
              ))}
              {!c?.email && redes.length === 0 && (
                <li className="text-muted"><Txt value="[redes oficiais a confirmar pela LAES]" /></li>
              )}
              <li className="flex items-center gap-2.5 text-muted">
                <MapPin className="size-4 text-accent" aria-hidden /><span>{c?.endereco ?? "UniCatólica, Palmas (TO)"}</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-2 border-t border-line pt-6 text-xs text-faint sm:flex-row sm:justify-between">
          <p>© {new Date().getFullYear()} LAES · Liga Acadêmica de Engenharia de Software</p>
          <a href="#conteudo" className="hover:text-fg">Voltar ao topo</a>
        </div>
      </Container>
    </footer>
  );
}
