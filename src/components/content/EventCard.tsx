import { CalendarDays, CalendarPlus, Check, Clock, MapPin, Users } from "lucide-react";
import type { Evento } from "../../data/types";
import { downloadICS } from "../../lib/ics";
import { MESES, cn, eventoRealizado, parseDate } from "../../lib/utils";
import { GlassCard } from "../ui/GlassCard";
import { ExampleBadge } from "../ui/States";
import { Txt } from "../ui/Txt";

export function EventCard({ ev, onInscrever }: { ev: Evento; onInscrever?: (ev: Evento) => void }) {
  const d = ev.data ? parseDate(ev.data) : null;
  const past = eventoRealizado(ev);
  return (
    <GlassCard as="article" className={cn("grid gap-5 p-5 sm:grid-cols-[76px_1fr_auto] sm:items-center sm:p-6", past && "opacity-80")}>
      {d ? (
        <time
          dateTime={ev.data}
          aria-label={d.toLocaleDateString("pt-BR", { dateStyle: "long" })}
          className="flex w-[76px] flex-col items-center rounded-2xl border border-line bg-bg/50 py-3 leading-none"
        >
          <span className="text-3xl font-semibold tracking-tight text-fg">{String(d.getDate()).padStart(2, "0")}</span>
          <span className="mt-1.5 text-sm text-muted">{MESES[d.getMonth()]}</span>
          <span className="mt-1 text-xs text-faint">{d.getFullYear()}</span>
        </time>
      ) : (
        <span aria-hidden className="grid h-[76px] w-[76px] place-items-center rounded-2xl border border-line bg-bg/50 text-accent">
          {past ? <Check className="size-6" /> : <CalendarDays className="size-6" />}
        </span>
      )}

      <div className="min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-medium text-accent">{ev.tipo}</span>
          {ev.exemplo && <ExampleBadge label="Exemplo, a confirmar pela LAES" />}
        </div>
        <h3 className="mt-2.5 text-lg font-semibold leading-snug text-fg"><Txt value={ev.titulo} /></h3>
        {ev.descricao && <p className="mt-1.5 text-[15px] leading-relaxed text-muted"><Txt value={ev.descricao} /></p>}
        <p className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5 text-sm text-muted">
          {!d && ev.quando && <span className="inline-flex items-center gap-1.5"><CalendarDays className="size-4" aria-hidden />{ev.quando}</span>}
          {ev.horario && <span className="inline-flex items-center gap-1.5"><Clock className="size-4" aria-hidden />{ev.horario}</span>}
          {ev.local && <span className="inline-flex items-center gap-1.5"><MapPin className="size-4" aria-hidden /><Txt value={ev.local} /></span>}
          {ev.vagas && !past && <span className="inline-flex items-center gap-1.5"><Users className="size-4" aria-hidden />{ev.vagas} vagas</span>}
        </p>
      </div>

      <div className="flex gap-2 sm:flex-col">
        {past ? (
          <span className="rounded-full border border-line px-3 py-1 text-center text-sm text-muted">Realizado</span>
        ) : (
          <>
            {ev.inscricao ? (
              <button type="button" onClick={() => onInscrever?.(ev)} className="h-10 flex-1 rounded-lg bg-accent px-4 text-sm font-medium text-on-accent transition hover:brightness-110">
                Inscrever-se
              </button>
            ) : (
              <span className="flex-1 rounded-lg border border-line px-3 py-2 text-center text-sm text-muted">Sem inscrição</span>
            )}
            {ev.data && <button
              type="button"
              onClick={() => downloadICS(ev)}
              className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-lg border border-line px-3 text-sm text-muted transition-colors hover:border-line-strong hover:text-fg"
            >
              <CalendarPlus className="size-4" aria-hidden />Agenda<span className="sr-only">: adicionar {ev.titulo}</span>
            </button>}
          </>
        )}
      </div>
    </GlassCard>
  );
}
