import { useEffect, useRef, useState, type FormEvent } from "react";
import { X } from "lucide-react";
import type { Evento } from "../../data/types";
import { submitForm } from "../../lib/forms";
import { Field, FormStatus, Honeypot, Input } from "./FormFields";

/** Janela de inscrição em evento (<dialog> nativo: foco preso e Esc para fechar). */
export function InscricaoDialog({ evento, onClose }: { evento: Evento | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sending, setSending] = useState(false);

  useEffect(() => {
    const d = ref.current!;
    if (evento && !d.open) { setStatus(null); d.showModal(); }
    if (!evento && d.open) d.close();
  }, [evento]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    setSending(true);
    try {
      const msg = await submitForm(form, { evento: evento!.titulo, data_evento: evento!.data ?? evento!.quando ?? "", _subject: `Inscrição: ${evento!.titulo}` }, "inscricao");
      setStatus({ ok: true, msg });
      form.reset();
    } catch (err) {
      setStatus({ ok: false, msg: (err as Error).message });
    } finally {
      setSending(false);
    }
  }

  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="insc-titulo"
      className="m-auto w-[min(100%-2rem,520px)] rounded-3xl border border-line-strong bg-bg-elevated p-0 text-fg backdrop:bg-[#07051a]/70 backdrop:backdrop-blur-sm"
    >
      <div className="p-6 sm:p-7">
        <div className="mb-5 flex items-start justify-between gap-4">
          <div>
            <h2 id="insc-titulo" className="text-2xl font-semibold">Inscrição no evento</h2>
            <p className="mt-1 text-sm text-muted">{evento?.titulo}</p>
          </div>
          <button type="button" onClick={() => ref.current?.close()} aria-label="Fechar" className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-fg">
            <X className="size-4" aria-hidden />
          </button>
        </div>
        <form noValidate onSubmit={onSubmit} className="grid gap-4">
          <Field label="Nome completo" id="ins-nome"><Input id="ins-nome" name="nome" autoComplete="name" required /></Field>
          <Field label="E-mail" id="ins-email"><Input id="ins-email" name="email" type="email" autoComplete="email" required /></Field>
          <Field label="Curso e período" id="ins-curso"><Input id="ins-curso" name="curso" placeholder="Ex.: Engenharia de Software, 3º período" /></Field>
          <Honeypot />
          <FormStatus status={status} />
          <button type="submit" disabled={sending} className="h-11 rounded-lg bg-accent font-medium text-on-accent transition hover:brightness-110 disabled:opacity-60">
            {sending ? "Enviando…" : "Confirmar inscrição"}
          </button>
        </form>
      </div>
    </dialog>
  );
}
