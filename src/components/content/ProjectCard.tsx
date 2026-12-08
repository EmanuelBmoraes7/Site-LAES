import { ArrowUpRight } from "lucide-react";
import type { Projeto } from "../../data/types";
import { slugStatus } from "../../lib/utils";
import { GlassCard } from "../ui/GlassCard";
import { ExampleBadge } from "../ui/States";
import { Txt } from "../ui/Txt";

const STATUS = {
  andamento: { color: "var(--accent-2)", label: "Em andamento" },
  concluido: { color: "#34d399", label: "Concluído" },
  planejado: { color: "var(--accent)", label: "Planejado" },
};

/** Capa em "terminal" desenhada em CSS (sem foto de banco de imagens). */
function Cover({ p }: { p: Projeto }) {
  const slug = p.nome.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  return (
    <div aria-hidden className="relative h-32 overflow-hidden rounded-t-2xl border-b border-line bg-bg/60 p-4 font-mono text-xs leading-relaxed">
      <div className="absolute -right-12 -top-12 size-44 rounded-full bg-accent opacity-20 blur-3xl" />
      <div className="mb-3 flex gap-1.5"><i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" /></div>
      <p className="text-faint">$ git clone laes/{slug}</p>
      <p className="text-muted">$ <span className="text-accent">npm</span> run build</p>
      <p className="truncate text-faint">✓ {(p.tags ?? []).join(" · ") || "pronto"}</p>
    </div>
  );
}

export function ProjectCard({ p }: { p: Projeto }) {
  const st = STATUS[slugStatus(p.status)];
  return (
    <GlassCard as="article" glowBorder className="group flex h-full flex-col overflow-hidden">
      <Cover p={p} />
      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 text-sm font-medium" style={{ color: st.color }}>
            <span aria-hidden className="size-2 rounded-full" style={{ background: st.color }} />{p.status}
          </span>
          {p.exemplo && <ExampleBadge />}
        </div>
        <h3 className="mt-3 text-lg font-semibold text-fg"><Txt value={p.nome} /></h3>
        {p.descricao ? <p className="mt-2 flex-1 leading-relaxed text-muted"><Txt value={p.descricao} /></p> : <div className="flex-1" />}
        {!!p.tags?.length && (
          <ul className="mt-5 flex flex-wrap gap-1.5" aria-label="Tecnologias">
            {p.tags.map((t) => <li key={t} className="rounded-md bg-accent-soft px-2 py-0.5 font-mono text-xs text-accent">{t}</li>)}
          </ul>
        )}
        {p.link && (
          <a href={p.link} target="_blank" rel="noopener noreferrer" className="mt-5 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
            Ver repositório <ArrowUpRight className="size-4" aria-hidden /><span className="sr-only">de {p.nome} (abre em nova aba)</span>
          </a>
        )}
      </div>
    </GlassCard>
  );
}
