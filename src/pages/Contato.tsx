import { useEffect, useState, type FormEvent } from "react";
import { AtSign, Code2, Link2, Mail, MapPin } from "lucide-react";
import { Field, FormStatus, Honeypot, Input, Select, inputCls } from "../components/content/FormFields";
import { PageHero } from "../components/layout/PageHero";
import { Container } from "../components/ui/Container";
import { GlassCard } from "../components/ui/GlassCard";
import { Txt } from "../components/ui/Txt";
import type { Config } from "../data/types";
import { useJSON } from "../lib/data";
import { submitForm } from "../lib/forms";
import { cn } from "../lib/utils";
import { useQueryParam } from "../lib/useQueryParam";

const ASSUNTOS = ["Dúvida geral", "Processo seletivo", "Eventos", "Parceria", "Projetos"];

export default function Contato() {
  const { data } = useJSON<Config>("config.json");
  const c = data?.contato;
  const pre = useQueryParam("assunto");
  const [assunto, setAssunto] = useState(ASSUNTOS[0]);
  useEffect(() => { if (pre && ASSUNTOS.includes(pre)) setAssunto(pre); }, [pre]);
  const [status, setStatus] = useState<{ ok: boolean; msg: string } | null>(null);
  const [sending, setSending] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget;
    if (!form.checkValidity()) { form.reportValidity(); return; }
    setSending(true);
    setStatus(null);
    try {
      setStatus({ ok: true, msg: await submitForm(form) });
      form.reset();
      setAssunto(ASSUNTOS[0]);
    } catch (err) {
      setStatus({ ok: false, msg: (err as Error).message });
    } finally {
      setSending(false);
    }
  }

  const canais = [
    c?.email && { icon: Mail, label: c.email, href: `mailto:${c.email}` },
    c?.instagram && { icon: AtSign, label: "Instagram", href: c.instagram },
    c?.linkedin && { icon: Link2, label: "LinkedIn", href: c.linkedin },
    c?.github && { icon: Code2, label: "GitHub", href: c.github },
  ].filter(Boolean) as { icon: typeof Mail; label: string; href: string }[];

  return (
    <>
      <PageHero crumb="Contato" title="Fale com a Liga">Dúvidas sobre o processo seletivo, eventos ou parcerias. Respondemos pelo e-mail que você informar.</PageHero>
      <Container className="grid gap-10 py-16 sm:py-20 lg:grid-cols-[1fr_1.4fr]">
        <section aria-labelledby="canais-titulo">
          <h2 id="canais-titulo" className="text-2xl font-semibold text-fg">Canais oficiais</h2>
          <ul className="mt-6 space-y-4">
            {canais.map((k) => (
              <li key={k.label} className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><k.icon className="size-5" aria-hidden /></span>
                <a href={k.href} target={k.href.startsWith("http") ? "_blank" : undefined} rel="noopener noreferrer" className="text-fg hover:text-accent">{k.label}</a>
              </li>
            ))}
            {data && canais.length === 0 && (
              <li className="flex items-center gap-3">
                <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><Mail className="size-5" aria-hidden /></span>
                <Txt value="[contatos oficiais a confirmar pela LAES]" />
              </li>
            )}
            <li className="flex items-center gap-3">
              <span className="grid size-10 place-items-center rounded-xl bg-accent-soft text-accent"><MapPin className="size-5" aria-hidden /></span>
              <span className="text-muted">{c?.endereco ?? "UniCatólica, Palmas (TO)"}</span>
            </li>
          </ul>
        </section>

        <GlassCard className="p-6 sm:p-8">
          <form noValidate onSubmit={onSubmit} className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2">
              <Field label="Nome" id="nome"><Input id="nome" name="nome" autoComplete="name" required /></Field>
              <Field label="E-mail" id="email"><Input id="email" name="email" type="email" autoComplete="email" required /></Field>
            </div>
            <Field label="Assunto" id="assunto">
              <Select id="assunto" name="assunto" value={assunto} onChange={(e) => setAssunto(e.target.value)}>
                {ASSUNTOS.map((a) => <option key={a}>{a}</option>)}
              </Select>
            </Field>
            <Field label="Mensagem" id="mensagem">
              <textarea id="mensagem" name="mensagem" required minLength={10} rows={6} className={cn(inputCls, "resize-y")} />
            </Field>
            <Honeypot />
            <FormStatus status={status} />
            <button type="submit" disabled={sending} className="h-12 rounded-lg bg-accent font-medium text-on-accent transition hover:brightness-110 disabled:opacity-60 sm:justify-self-start sm:px-8">
              {sending ? "Enviando…" : "Enviar mensagem"}
            </button>
          </form>
        </GlassCard>
      </Container>
    </>
  );
}
