import type { Config, Evento, Projeto } from "../../data/types";
import { useJSON } from "../../lib/data";
import { eventoRealizado } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { ArchitectureCanvas } from "./ArchitectureCanvas";
import logoUrl from "../../assets/logo-laes-192.png";

/**
 * Hero enxuto: uma mensagem, uma ação principal ("Conhecer a Liga", a ação que a
 * LAES escolheu no questionário) e três números lidos dos JSON.
 * O diagrama ao fundo faz o papel de "para quem é": cada nó leva a uma página.
 */
export function Hero() {
  const { data: eventos } = useJSON<Evento[]>("eventos.json");
  const { data: projetos } = useJSON<Projeto[]>("projetos.json");
  const { data: config } = useJSON<Config>("config.json");

  const ano = config?.liga.fundacao.match(/\d{4}/)?.[0];
  const realizados = eventos?.filter(eventoRealizado).length;

  const stats = [
    { value: ano ?? "…", label: "ano de fundação", href: "sobre.html" },
    { value: projetos ? String(projetos.length) : "…", label: "projetos", href: "projetos.html" },
    { value: realizados !== undefined ? String(realizados) : "…", label: "eventos realizados", href: "eventos.html?periodo=realizados" },
  ];

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      {/* fundo: grade + brilho + diagrama da Liga */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_80%_60%_at_60%_20%,#000_30%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_80%_60%_at_60%_20%,#000_30%,transparent_75%)]" />
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] max-w-[200vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl lg:left-[70%]" />
      <ArchitectureCanvas className="absolute inset-0 -z-10 size-full" />

      <Container className="relative pt-[270px] pb-14 sm:pb-20 lg:pt-28 lg:pb-24">
        <div className="min-w-0 lg:max-w-[46%]">
          <p className="mb-7 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3.5 text-xs text-muted backdrop-blur">
            <img src={logoUrl} alt="" width={24} height={24} className="size-6 rounded-full" />
            Liga Acadêmica · UniCatólica, Palmas (TO)
          </p>

          <h1 id="hero-title" className="text-[clamp(2.1rem,7.5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-fg">
            Engenharia de software se aprende construindo.
          </h1>
          <p className="mt-5 max-w-lg text-lg leading-relaxed text-muted">
            Estudantes e professores da UniCatólica unindo ensino, pesquisa e extensão em projetos e eventos reais.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Button href="sobre.html" size="lg" arrow>Conhecer a Liga</Button>
            <Button href="processo-seletivo.html" size="lg" variant="secondary">Quero participar</Button>
          </div>

          <dl className="mt-12 flex flex-wrap gap-x-10 gap-y-5 border-t border-line pt-6 lg:mt-14">
            {stats.map((s) => (
              <div key={s.label} className="relative">
                <dt className="sr-only">{s.label}</dt>
                <dd>
                  <a href={s.href} className="group outline-none after:absolute after:-inset-2 after:rounded-lg focus-visible:after:ring-2 focus-visible:after:ring-accent">
                    <span className="block text-3xl font-semibold tracking-tight text-fg transition-colors group-hover:text-accent">{s.value}</span>
                    <span aria-hidden className="mt-1 block text-sm text-muted">{s.label}</span>
                  </a>
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Container>
    </section>
  );
}
