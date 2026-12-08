import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Search } from "lucide-react";
import { ProjectCard } from "../components/content/ProjectCard";
import { inputCls } from "../components/content/FormFields";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { Empty, LoadError, Loading } from "../components/ui/States";
import type { Projeto } from "../data/types";
import { useJSON } from "../lib/data";
import { cn, normalize, slugStatus } from "../lib/utils";
import { useQueryParam } from "../lib/useQueryParam";

const FILTROS = [
  { id: "todos", label: "Todos" },
  { id: "andamento", label: "Em andamento" },
  { id: "concluido", label: "Concluídos" },
  { id: "planejado", label: "Planejados" },
] as const;

export default function Projetos() {
  const { data, error } = useJSON<Projeto[]>("projetos.json");
  const [q, setQ] = useState("");
  const qParam = useQueryParam("q");
  useEffect(() => { if (qParam) setQ(qParam); }, [qParam]);
  const [status, setStatus] = useState<(typeof FILTROS)[number]["id"]>("todos");

  const lista = (data ?? []).filter((p) => {
    const okStatus = status === "todos" || slugStatus(p.status) === status;
    const hay = normalize([p.nome, p.descricao, ...(p.tags ?? [])].join(" "));
    return okStatus && (!q.trim() || hay.includes(normalize(q.trim())));
  });

  return (
    <>
      <PageHero crumb="Projetos" title="Projetos da Liga">
        Busque por nome ou tecnologia e filtre pela situação de cada projeto.
      </PageHero>
      <Container className="py-16 sm:py-20">
        <div className="mb-6 flex flex-col gap-3 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
            <label htmlFor="busca" className="sr-only">Buscar projetos</label>
            <input id="busca" type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Buscar por nome, descrição ou tecnologia" className={cn(inputCls, "pl-10")} />
          </div>
          <div role="group" aria-label="Filtrar por situação" className="-mx-5 flex gap-2 overflow-x-auto px-5 scrollbar-none lg:mx-0 lg:px-0 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [-webkit-mask-image:linear-gradient(90deg,#000_88%,transparent)] sm:[mask-image:none] sm:[-webkit-mask-image:none]">
            {FILTROS.map((f) => (
              <button key={f.id} type="button" aria-pressed={status === f.id} onClick={() => setStatus(f.id)}
                className={cn("inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm transition-colors", status === f.id ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <h2 className="sr-only">Lista de projetos</h2>
        {error ? <LoadError message={error} /> : !data ? <Loading count={6} h="h-[380px]" grid="grid gap-4 md:grid-cols-2 lg:grid-cols-3" /> : (
          <>
            <p className="mb-5 text-sm text-faint" aria-live="polite">{lista.length} {lista.length === 1 ? "projeto" : "projetos"}</p>
            {lista.length ? (
              <motion.ul layout className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
                <AnimatePresence mode="popLayout">
                  {lista.map((p) => (
                    <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25 }}>
                      <ProjectCard p={p} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </motion.ul>
            ) : <Empty title="Nenhum projeto encontrado">Tente outra palavra ou limpe o filtro de situação.</Empty>}
          </>
        )}
      </Container>
    </>
  );
}
