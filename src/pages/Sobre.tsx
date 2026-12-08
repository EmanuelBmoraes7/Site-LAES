import { Compass, Eye, Heart } from "lucide-react";
import { PageHero } from "../components/layout/PageHero";
import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { GlassCard } from "../components/ui/GlassCard";
import { Reveal } from "../components/ui/Reveal";
import { SectionHeading } from "../components/ui/SectionHeading";
import { LoadError, Loading } from "../components/ui/States";
import { Txt } from "../components/ui/Txt";
import type { Config } from "../data/types";
import { useJSON } from "../lib/data";

export default function Sobre() {
  const { data, error } = useJSON<Config>("config.json");
  const liga = data?.liga;

  return (
    <>
      <PageHero crumb="Sobre" title="Uma liga feita por quem quer construir software">
        Quem somos, por que a Liga existe e o que nos guia.
      </PageHero>

      <Container className="py-20 sm:py-24">
        {error ? <LoadError message={error} /> : !liga ? <Loading count={2} h="h-64" /> : (
          <>
            <section aria-labelledby="quem-titulo" className="grid gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
              <div>
                <h2 id="quem-titulo" className="text-3xl font-semibold text-fg sm:text-4xl">Quem somos</h2>
                <p className="mt-5 text-lg leading-relaxed text-muted"><Txt value={liga.resumo} /></p>
                <p className="mt-4 text-lg leading-relaxed text-muted"><Txt value={liga.historia} /></p>
              </div>
              <div>
                <dl className="glass divide-y divide-line rounded-2xl">
                  {[
                    ["Nome", `${liga.nome} (${liga.sigla})`],
                    ["Instituição", liga.instituicao],
                    ["Fundação", liga.fundacao],
                    ["Tutor da Liga", liga.orientador],
                    ["Coordenação do curso", liga.coordenacao ?? ""],
                  ].filter(([, v]) => v).map(([k, v]) => (
                    <div key={k} className="flex flex-col gap-1 px-6 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                      <dt className="text-sm text-faint">{k}</dt>
                      <dd className="font-medium text-fg sm:text-right"><Txt value={v} /></dd>
                    </div>
                  ))}
                </dl>
              </div>
            </section>

            <section aria-labelledby="mvv-titulo" className="mt-24">
              <SectionHeading id="mvv-titulo" kicker="Propósito" title="Missão, visão e valores" />
              <div className="grid gap-4 md:grid-cols-3">
                {[
                  { icon: Compass, t: "Missão", body: <p><Txt value={liga.missao} /></p> },
                  { icon: Eye, t: "Visão", body: <p><Txt value={liga.visao} /></p> },
                  { icon: Heart, t: "Valores", body: <ul className="space-y-2">{liga.valores.map((v, i) => <li key={i} className="flex gap-2"><span aria-hidden className="mt-2.5 size-1.5 shrink-0 rounded-full bg-accent" /><span><Txt value={v} /></span></li>)}</ul> },
                ].map((c, i) => (
                  <Reveal key={c.t} delay={i * 0.06}>
                    <GlassCard className="h-full p-7">
                      <c.icon className="size-6 text-accent" aria-hidden />
                      <h3 className="mt-4 text-xl font-semibold text-fg">{c.t}</h3>
                      <div className="mt-3 leading-relaxed text-muted">{c.body}</div>
                    </GlassCard>
                  </Reveal>
                ))}
              </div>
            </section>

            {!!liga.linhaDoTempo?.length && (
              <section aria-labelledby="hist-titulo" className="mt-24 grid gap-10 lg:grid-cols-[1fr_1.4fr]">
                <SectionHeading id="hist-titulo" kicker="História" title="Nossa trajetória" className="md:block">
                  Os marcos da Liga desde a fundação.
                </SectionHeading>
                <ol className="relative border-l border-line-strong">
                  {liga.linhaDoTempo.map((m, i) => (
                    <Reveal as="li" key={i} delay={i * 0.06} className="relative pb-10 pl-8 last:pb-0">
                      <span aria-hidden className="absolute -left-[7px] top-1.5 size-3 rounded-full bg-accent ring-4 ring-bg" />
                      <p className="text-sm font-medium text-accent"><Txt value={m.ano} /></p>
                      <h3 className="mt-1 text-lg font-semibold text-fg">{m.titulo}</h3>
                      <p className="mt-1 text-muted"><Txt value={m.texto} /></p>
                    </Reveal>
                  ))}
                </ol>
              </section>
            )}

            <div className="mt-24 flex flex-col items-start justify-between gap-4 rounded-2xl border border-line p-7 sm:flex-row sm:items-center">
              <div>
                <h2 className="text-xl font-semibold text-fg">Conheça quem faz a Liga</h2>
                <p className="mt-1 text-muted">A diretoria e a orientação responsáveis pela LAES.</p>
              </div>
              <Button href="diretoria.html" arrow>Ver diretoria</Button>
            </div>
          </>
        )}
      </Container>
    </>
  );
}
