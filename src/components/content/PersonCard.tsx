import type { Pessoa } from "../../data/types";
import { Avatar } from "../ui/Avatar";
import { GlassCard } from "../ui/GlassCard";
import { Txt, isPending } from "../ui/Txt";

export function PersonCard({ p, index }: { p: Pessoa; index: number }) {
  return (
    <GlassCard as="article" className="flex h-full items-center gap-4 p-5">
      {isPending(p.nome) && !p.foto ? (
        <span aria-hidden className="grid size-14 shrink-0 place-items-center rounded-full border border-dashed border-line-strong text-xl text-faint">?</span>
      ) : (
        <Avatar nome={p.nome} foto={p.foto || undefined} index={index} size={56} />
      )}
      <div className="min-w-0">
        <h3 className="font-semibold leading-snug text-fg"><Txt value={p.nome} /></h3>
        <p className="mt-0.5 text-sm text-muted">{p.cargo}</p>
        {p.linkedin && <a href={p.linkedin} target="_blank" rel="noopener noreferrer" className="mt-1.5 inline-block text-sm text-accent hover:underline">LinkedIn</a>}
      </div>
    </GlassCard>
  );
}
