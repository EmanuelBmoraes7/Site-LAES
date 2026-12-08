import type { ReactNode } from "react";
import { Container } from "../ui/Container";

/** Abertura das páginas internas: trilha, título e texto de apoio sobre a grade de fundo. */
export function PageHero({ crumb, title, children }: { crumb: string; title: ReactNode; children?: ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-line">
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_70%_80%_at_20%_0%,#000_30%,transparent_75%)]" />
      <div aria-hidden className="absolute -top-32 left-0 -z-10 h-80 w-[640px] rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />
      <Container className="py-16 sm:py-20">
        <nav aria-label="Trilha" className="mb-5 text-sm text-faint">
          <a href="index.html" className="hover:text-fg">Início</a> <span aria-hidden>/</span> <span className="text-muted">{crumb}</span>
        </nav>
        <h1
          className="max-w-3xl text-4xl font-semibold leading-[1.05] tracking-[-0.03em] text-gradient sm:text-5xl"
        >
          {title}
        </h1>
        {children && (
          <p className="mt-5 max-w-2xl text-lg leading-relaxed text-muted">{children}</p>
        )}
      </Container>
    </section>
  );
}
