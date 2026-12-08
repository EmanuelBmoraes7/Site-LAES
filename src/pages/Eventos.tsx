import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { EventCard } from "../components/content/EventCard";
import { Select, inputCls } from "../components/content/FormFields";
import { InscricaoDialog } from "../components/content/InscricaoDialog";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Empty, LoadError, Loading } from "../components/ui/States";
import type { Evento } from "../data/types";
import { useJSON } from "../lib/data";
import { chaveData, cn, eventoRealizado, normalize } from "../lib/utils";
import { useQueryParam } from "../lib/useQueryParam";

type Periodo = "proximos" | "realizados" | "todos";

export default function Eventos() {
  const { data, error } = useJSON<Evento[]>("eventos.json");
  const [q, setQ] = useState("");
  const [tipo, setTipo] = useState("");
  const [periodo, setPeriodo] = useState<Periodo>("proximos");
  const qParam = useQueryParam("q");
  // vindo da busca/agenda da página inicial: preenche e mostra todos os períodos
  useEffect(() => { if (qParam) { setQ(qParam); setPeriodo("todos"); } }, [qParam]);
  // links como eventos.html?periodo=realizados (cards da página inicial)
  const periodoParam = useQueryParam("periodo");
  useEffect(() => {
    if (periodoParam === "proximos" || periodoParam === "realizados" || periodoParam === "todos") setPeriodo(periodoParam);
  }, [periodoParam]);
  const [insc, setInsc] = useState<Evento | null>(null);

  const tipos = useMemo(() => [...new Set((data ?? []).map((e) => e.tipo))].sort(), [data]);
  const lista = (data ?? [])
    .filter((e) => periodo === "todos" || (periodo === "proximos" ? !eventoRealizado(e) : eventoRealizado(e)))
    .filter((e) => !tipo || e.tipo === tipo)
    .filter((e) => !q.trim() || normalize([e.titulo, e.descricao, e.local, e.tipo, e.quando].join(" ")).includes(normalize(q.trim())))
    .sort((a, b) => (periodo === "realizados" ? chaveData(b).localeCompare(chaveData(a)) : chaveData(a).localeCompare(chaveData(b))));

  return (
    <>
      <PageHero crumb="Eventos" title="Eventos e agenda">
        Workshops, oficinas, palestras e os eventos da Liga. Filtre, inscreva-se e adicione à sua agenda.
      </PageHero>
      <Container className="py-16 sm:py-20">
        <div className="mb-6 grid gap-3 lg:grid-cols-[1fr_auto_auto] lg:items-center">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
            <label htmlFor="busca-ev" className="sr-only">Buscar eventos</label>
            <input id="busca-ev" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar evento" className={cn(inputCls, "pl-10")} />
          </div>
          <div>
            <label htmlFor="tipo" className="sr-only">Tipo de evento</label>
            <Select id="tipo" value={tipo} onChange={(e) => setTipo(e.target.value)} className="lg:w-48">
              <option value="">Todos os tipos</option>
              {tipos.map((t) => <option key={t}>{t}</option>)}
            </Select>
          </div>
          <div role="group" aria-label="Filtrar por período" className="flex gap-2">
            {([["proximos", "Próximos"], ["realizados", "Realizados"], ["todos", "Todos"]] as const).map(([id, label]) => (
              <button key={id} type="button" aria-pressed={periodo === id} onClick={() => setPeriodo(id)}
                className={cn("inline-flex h-10 items-center rounded-full border px-4 text-sm transition-colors", periodo === id ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
                {label}
              </button>
            ))}
          </div>
        </div>

        <h2 className="sr-only">Lista de eventos</h2>
        {error ? <LoadError message={error} /> : !data ? <Loading count={3} h="h-44" /> : (
          <>
            <p className="mb-5 text-sm text-faint" aria-live="polite">{lista.length} {lista.length === 1 ? "evento" : "eventos"}</p>
            {lista.length ? <div className="grid gap-3">{lista.map((e) => <EventCard key={e.id} ev={e} onInscrever={setInsc} />)}</div>
              : <Empty title="Nenhum evento com esses filtros">Troque o tipo ou o período para ver outros eventos.</Empty>}
          </>
        )}
      </Container>
      <InscricaoDialog evento={insc} onClose={() => setInsc(null)} />
    </>
  );
}
