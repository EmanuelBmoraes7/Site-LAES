import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { PERSONAS, type PersonaId } from "../../data/nav";
import type { Config, Evento, Projeto } from "../../data/types";
import { useJSON } from "../../lib/data";
import { eventoRealizado, formatDate } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { Txt } from "../ui/Txt";
import { ArchitectureCanvas } from "./ArchitectureCanvas";
import { PersonaSwitcher } from "./PersonaSwitcher";
import logoUrl from "../../assets/logo-laes-192.png";

/**
 * Hero no estilo "tech minimalista": diagrama vivo ao fundo, abas por público
 * e quatro números lidos dos JSON (nada inventado).
 */
export function Hero() {
  const [persona, setPersona] = useState<PersonaId>("estudante");
  const p = PERSONAS.find((x) => x.id === persona)!;

  const { data: eventos } = useJSON<Evento[]>("eventos.json");
  const { data: projetos } = useJSON<Projeto[]>("projetos.json");
  const { data: config } = useJSON<Config>("config.json");
  const futuros = eventos?.filter((e) => !eventoRealizado(e));
  const proximo = futuros?.filter((e) => e.data).sort((a, b) => a.data!.localeCompare(b.data!))[0];
  const ps = config?.processoSeletivo;

  const stats = [
    {
      value: proximo ? formatDate(proximo.data!, { day: "2-digit", month: "short" }) : eventos ? "—" : "…",
      label: proximo ? `próximo evento: ${proximo.titulo}` : "próximo evento: data a divulgar",
      href: "eventos.html",
    },
    { value: futuros ? String(futuros.length) : "…", label: "eventos na agenda", href: "eventos.html" },
    { value: projetos ? String(projetos.length) : "…", label: "projetos da Liga", href: "projetos.html" },
    {
      value: ps ? (ps.aberto ? "Aberto" : "Fechado") : "…",
      label: "processo seletivo",
      sub: ps?.periodo,
      href: "processo-seletivo.html",
    },
  ];

  return (
    <section className="relative isolate overflow-hidden" aria-labelledby="hero-title">
      {/* fundo: grade + brilho + diagrama da Liga */}
      <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_80%_60%_at_60%_20%,#000_30%,transparent_75%)] [-webkit-mask-image:radial-gradient(ellipse_80%_60%_at_60%_20%,#000_30%,transparent_75%)]" />
      <div aria-hidden className="absolute -top-40 left-1/2 -z-10 h-[520px] w-[900px] max-w-[200vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl lg:left-[70%]" />
      <ArchitectureCanvas className="absolute inset-0 -z-10 size-full" />

      <Container className="relative pt-[270px] pb-14 sm:pb-20 lg:pt-24 lg:pb-24">
        <div className="min-w-0 lg:max-w-[48%]">
          <p
            className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-line bg-surface py-1 pl-1 pr-3.5 text-xs text-muted backdrop-blur"
          >
            <img src={logoUrl} alt="" width={24} height={24} className="size-6 rounded-full" />
            Liga Acadêmica · UniCatólica, Palmas (TO)
          </p>

          <PersonaSwitcher value={persona} onChange={setPersona} />

          <div id="hero-panel" role="tabpanel" aria-labelledby={`tab-${persona}`} className="mt-8 min-h-[330px] sm:min-h-[290px]">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={persona}
                initial={{ opacity: 0, y: 10, filter: "blur(6px)" }}
                animate={{ opacity: 1, y: 0, filter: "blur(0px)" }}
                exit={{ opacity: 0, y: -6, filter: "blur(4px)" }}
                transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
              >
                <h1 id="hero-title" className="text-[clamp(2.1rem,7.5vw,3.6rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-gradient">
                  {p.headline}
                </h1>
                <p className="mt-5 max-w-xl text-lg leading-relaxed text-muted">{p.sub}</p>
                <div className="mt-8 flex flex-wrap gap-3">
                  <Button href={p.primary.href} size="lg" arrow>{p.primary.label}</Button>
                  <Button href={p.secondary.href} size="lg" variant="secondary">{p.secondary.label}</Button>
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>

        <ul className="mt-12 grid grid-cols-2 gap-3 lg:mt-16 lg:grid-cols-4">
          {stats.map((s, i) => (
            <li
              key={i}
              className="glass group relative min-w-0 rounded-2xl p-4 transition-colors hover:border-line-strong sm:p-5"
            >
              <a href={s.href} className="after:absolute after:inset-0 after:rounded-2xl focus-visible:outline-none">
                <span className="block text-[clamp(1.6rem,6vw,2.25rem)] font-semibold leading-tight tracking-tight text-fg">{s.value}</span>
                <span className="mt-1.5 line-clamp-2 text-sm leading-snug text-muted [overflow-wrap:anywhere]" title={s.label}>{s.label}</span>
              </a>
              {s.sub && <span className="mt-1 block text-xs"><Txt value={s.sub} /></span>}
            </li>
          ))}
        </ul>
      </Container>
    </section>
  );
}
