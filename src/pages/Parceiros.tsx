import { Handshake } from "lucide-react";
import { PageHero } from "../components/layout/PageHero";
import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { GlassCard } from "../components/ui/GlassCard";
import { LoadError, Loading } from "../components/ui/States";
import type { Parceiro } from "../data/types";
import { useJSON } from "../lib/data";

export default function Parceiros() {
  const { data, error } = useJSON<Parceiro[]>("parceiros.json");
  return (
    <>
      <PageHero crumb="Parceiros" title="Parceiros e apoiadores">Empresas e instituições que apoiam os eventos e os projetos da Liga.</PageHero>
      <Container className="py-16 sm:py-20">
        {error ? <LoadError message={error} /> : !data ? <Loading count={1} h="h-72" /> : data.length ? (
          <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {data.map((p) => (
              <li key={p.nome}>
                <GlassCard className="grid h-32 place-items-center p-6">
                  <a href={p.site || undefined} target="_blank" rel="noopener noreferrer" className="text-center font-medium text-fg">
                    {p.logo ? <img src={p.logo} alt={p.nome} className="max-h-14 w-auto" loading="lazy" /> : p.nome}
                  </a>
                </GlassCard>
              </li>
            ))}
          </ul>
        ) : (
          <GlassCard className="mx-auto max-w-2xl p-10 text-center">
            <Handshake className="mx-auto size-10 text-accent" aria-hidden />
            <h2 className="mt-5 text-2xl font-semibold text-fg">A lista de parceiros será publicada pela Liga</h2>
            <p className="mx-auto mt-3 max-w-md text-muted">Sua empresa quer apoiar eventos, propor desafios para os projetos ou oferecer mentoria a estudantes de engenharia de software?</p>
            <Button href="contato.html?assunto=Parceria" className="mt-7" arrow>Propor uma parceria</Button>
          </GlassCard>
        )}
      </Container>
    </>
  );
}
