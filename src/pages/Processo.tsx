import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { CheckCircle2, ChevronDown } from "lucide-react";
import { PageHero } from "../components/layout/PageHero";
import { Button } from "../components/ui/Button";
import { Container } from "../components/ui/Container";
import { Reveal } from "../components/ui/Reveal";
import { LoadError, Loading } from "../components/ui/States";
import { Txt } from "../components/ui/Txt";
import type { Config } from "../data/types";
import { useJSON } from "../lib/data";
import { cn } from "../lib/utils";

function Faq({ pergunta, resposta, i }: { pergunta: string; resposta: string; i: number }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b border-line">
      <h3>
        <button type="button" aria-expanded={open} aria-controls={`faq-${i}`} onClick={() => setOpen((o) => !o)}
          className="flex w-full items-center justify-between gap-4 py-5 text-left font-medium text-fg">
          {pergunta}
          <ChevronDown className={cn("size-5 shrink-0 text-accent transition-transform duration-300", open && "rotate-180")} aria-hidden />
        </button>
      </h3>
      <AnimatePresence initial={false}>
        {open && (
          <motion.div id={`faq-${i}`} initial={{ height: 0, opacity: 0 }} animate={{ height: "auto", opacity: 1 }} exit={{ height: 0, opacity: 0 }} transition={{ duration: 0.25 }} className="overflow-hidden">
            <p className="pb-5 leading-relaxed text-muted"><Txt value={resposta} /></p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function Processo() {
  const { data, error } = useJSON<Config>("config.json");
  const ps = data?.processoSeletivo;

  return (
    <>
      <PageHero crumb="Processo seletivo" title="Como entrar na Liga">Período, requisitos e cada etapa do processo seletivo da LAES.</PageHero>
      <Container className="py-16 sm:py-20">
        {error ? <LoadError message={error} /> : !ps ? <Loading count={2} h="h-56" /> : (
          <>
            <div>
              <div className="glass flex flex-col items-start justify-between gap-5 rounded-2xl p-6 sm:flex-row sm:items-center sm:p-7">
                <div className="flex items-center gap-4">
                  <span className={cn("relative flex size-3", ps.aberto ? "" : "opacity-60")}>
                    {ps.aberto && <span className="absolute inline-flex size-full animate-ping rounded-full bg-accent-2 opacity-60 motion-reduce:animate-none" />}
                    <span className={cn("relative inline-flex size-3 rounded-full", ps.aberto ? "bg-accent-2" : "bg-faint")} />
                  </span>
                  <div>
                    <p className="text-xl font-semibold text-fg">{ps.aberto ? "Inscrições abertas" : "Inscrições fechadas no momento"}</p>
                    <p className="text-muted">Período: <Txt value={ps.periodo} /></p>
                  </div>
                </div>
                {ps.aberto && ps.linkInscricao
                  ? <Button href={ps.linkInscricao} target="_blank" rel="noopener noreferrer" size="lg" arrow>Fazer minha inscrição</Button>
                  : <Button href="contato.html?assunto=Processo seletivo" variant="secondary">Avise-me quando abrir</Button>}
              </div>
            </div>

            <div className="mt-16 grid gap-14 lg:grid-cols-[1fr_1.3fr]">
              <section aria-labelledby="req-titulo">
                <h2 id="req-titulo" className="text-2xl font-semibold text-fg">Quem pode participar</h2>
                <ul className="mt-6 space-y-3">
                  {ps.requisitos.map((r, i) => (
                    <li key={i} className="flex gap-3 text-muted"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /><span><Txt value={r} /></span></li>
                  ))}
                </ul>
              </section>

              <section aria-labelledby="etapas-titulo">
                <h2 id="etapas-titulo" className="text-2xl font-semibold text-fg">Etapas</h2>
                <ol className="mt-6">
                  {ps.etapas.map((e, i) => (
                    <Reveal as="li" key={i} delay={i * 0.06} className="relative grid grid-cols-[44px_1fr] gap-4 pb-8 last:pb-0">
                      {i < ps.etapas.length - 1 && <span aria-hidden className="absolute left-[21px] top-11 bottom-0 w-px bg-line-strong" />}
                      <span className="grid size-11 place-items-center rounded-full bg-accent font-semibold text-on-accent">{i + 1}</span>
                      <div className="pt-2">
                        <h3 className="font-semibold text-fg">{e.titulo}</h3>
                        <p className="mt-1 text-muted"><Txt value={e.texto} /></p>
                      </div>
                    </Reveal>
                  ))}
                </ol>
              </section>
            </div>

            <section aria-labelledby="faq-titulo" className="mt-20 grid gap-8 lg:grid-cols-[1fr_1.6fr]">
              <div>
                <h2 id="faq-titulo" className="text-2xl font-semibold text-fg">Perguntas frequentes</h2>
                <p className="mt-3 text-muted">Não achou a sua dúvida? <a href="contato.html?assunto=Processo seletivo" className="text-accent underline underline-offset-4 hover:decoration-2">Fale com a Liga</a>.</p>
              </div>
              <div className="border-t border-line">
                {ps.faq.map((f, i) => <Faq key={i} i={i} pergunta={f.pergunta} resposta={f.resposta} />)}
              </div>
            </section>
          </>
        )}
      </Container>
    </>
  );
}
