import { PersonCard } from "../components/content/PersonCard";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Reveal } from "../components/ui/Reveal";
import { Empty, LoadError, Loading } from "../components/ui/States";
import type { Diretoria as D } from "../data/types";
import { useJSON } from "../lib/data";

export default function Diretoria() {
  const { data, error } = useJSON<D>("diretoria.json");
  return (
    <>
      <PageHero crumb="Diretoria" title="Diretoria e membros">
        As pessoas que organizam os projetos, os eventos e a comunicação da Liga.
      </PageHero>
      <Container className="py-20 sm:py-24">
        {error ? <LoadError message={error} /> : !data ? <Loading count={6} h="h-24" grid="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" /> : (
          <>
            <section aria-labelledby="dir-titulo">
              <h2 id="dir-titulo" className="mb-6 text-2xl font-semibold text-fg">Diretoria</h2>
              <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                {data.diretoria.map((p, i) => <Reveal as="li" key={i} delay={i * 0.04} className="h-full"><PersonCard p={p} index={i} /></Reveal>)}
              </ul>
            </section>
            <section aria-labelledby="mem-titulo" className="mt-20">
              <h2 id="mem-titulo" className="mb-6 text-2xl font-semibold text-fg">Membros</h2>
              {data.membros.length ? (
                <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {data.membros.map((p, i) => <li key={i}><PersonCard p={p} index={i + 3} /></li>)}
                </ul>
              ) : (
                <Empty title="Lista de membros a confirmar pela LAES">Os membros aparecem aqui quando autorizarem a publicação do nome.</Empty>
              )}
            </section>
          </>
        )}
      </Container>
    </>
  );
}
