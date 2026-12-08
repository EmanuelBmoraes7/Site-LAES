import { ArrowUpRight } from "lucide-react";
import type { Noticia } from "../../data/types";
import { formatDate } from "../../lib/utils";
import { GlassCard } from "../ui/GlassCard";
import { ExampleBadge } from "../ui/States";
import { Txt } from "../ui/Txt";

export function NewsCard({ n }: { n: Noticia }) {
  return (
    <GlassCard as="article" className="flex h-full flex-col p-6" id={n.id}>
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-medium text-accent">{n.categoria}</span>
        <time dateTime={n.data} className="text-faint">{formatDate(n.data, { day: "2-digit", month: "long", year: "numeric" })}</time>
        {n.exemplo && <ExampleBadge />}
      </div>
      <h3 className="mt-3 text-lg font-semibold leading-snug text-fg"><Txt value={n.titulo} /></h3>
      <p className="mt-2 flex-1 leading-relaxed text-muted"><Txt value={n.resumo} /></p>
      {n.link && (
        <a href={n.link} target="_blank" rel="noopener noreferrer" className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-accent hover:underline">
          Ler mais <ArrowUpRight className="size-4" aria-hidden />
        </a>
      )}
    </GlassCard>
  );
}
