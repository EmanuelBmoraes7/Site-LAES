import { useEffect, useMemo, useState } from "react";
import { NewsCard } from "../components/content/NewsCard";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Empty, LoadError, Loading } from "../components/ui/States";
import type { Noticia } from "../data/types";
import { useJSON } from "../lib/data";
import { cn } from "../lib/utils";

export default function Noticias() {
  const { data, error } = useJSON<Noticia[]>("noticias.json");
  const [cat, setCat] = useState("");
  const ordenadas = useMemo(() => (data ?? []).slice().sort((a, b) => b.data.localeCompare(a.data)), [data]);
  const cats = useMemo(() => [...new Set(ordenadas.map((n) => n.categoria))].sort(), [ordenadas]);
  const lista = ordenadas.filter((n) => !cat || n.categoria === cat);

  useEffect(() => {
    if (data && location.hash) document.getElementById(decodeURIComponent(location.hash.slice(1)))?.scrollIntoView();
  }, [data]);

  return (
    <>
      <PageHero crumb="Notícias" title="Notícias">Comunicados, novidades e coberturas de eventos publicados pela Liga.</PageHero>
      <Container className="py-16 sm:py-20">
        <div role="group" aria-label="Filtrar por categoria" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [-webkit-mask-image:linear-gradient(90deg,#000_88%,transparent)] sm:[mask-image:none] sm:[-webkit-mask-image:none]">
          {["", ...cats].map((c) => (
            <button key={c || "todas"} type="button" aria-pressed={cat === c} onClick={() => setCat(c)}
              className={cn("inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm transition-colors", cat === c ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
              {c || "Todas"}
            </button>
          ))}
        </div>
        <h2 className="sr-only">Lista de notícias</h2>
        {error ? <LoadError message={error} /> : !data ? <Loading count={3} h="h-48" grid="grid gap-4 md:grid-cols-2 lg:grid-cols-3" /> : lista.length ? (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">{lista.map((n) => <NewsCard key={n.id} n={n} />)}</div>
        ) : <Empty title="Nenhuma notícia publicada ainda">Os comunicados da Liga aparecem aqui.</Empty>}
      </Container>
    </>
  );
}
