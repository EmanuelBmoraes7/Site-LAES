import { useEffect, useMemo, useRef, useState, type KeyboardEvent } from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  ArrowUpRight, BookOpen, Building2, CalendarDays, CheckCircle2, Clock, Code2, Flag,
  GitBranch, Hammer, MapPin, Megaphone, Mic, Users, X,
} from "lucide-react";
import type { Config, Diretoria, Evento, Noticia, Projeto } from "../../data/types";
import { useJSON } from "../../lib/data";
import { MESES, chaveData, cn, eventoRealizado, parseDate, slugStatus } from "../../lib/utils";
import { NewsCard } from "../content/NewsCard";
import { PersonCard } from "../content/PersonCard";
import { ProjectCard } from "../content/ProjectCard";
import { Button } from "../ui/Button";
import { Container } from "../ui/Container";
import { GlassCard } from "../ui/GlassCard";
import { Reveal } from "../ui/Reveal";
import { SectionHeading } from "../ui/SectionHeading";
import { Empty, ExampleBadge, LoadError, Loading } from "../ui/States";
import { Txt } from "../ui/Txt";
import { CrestScene } from "./CrestScene";
import logoUrl from "../../assets/logo-laes-192.png";

const sec = "py-16 sm:py-24";

/* ---------- Por que participar ---------- */
const MOTIVOS = [
  {
    icon: Hammer, title: "Aprenda construindo",
    text: "Projetos em equipe com repositório, revisão de código e entrega, do jeito que se trabalha numa empresa.",
    more: "Na Liga, o que se estuda vira projeto: o grupo planeja, divide as tarefas, versiona o código e entrega, como um time de desenvolvimento. DEMODAY, The Wave Tour, FOF, Figma Party e Hackarun já saíram assim.",
    href: "projetos.html", cta: "Ver projetos",
  },
  {
    icon: GitBranch, title: "Portfólio de verdade",
    text: "Saia com repositórios e projetos para mostrar em entrevistas, não só com certificados.",
    more: "Cada projeto e evento em que você trabalha vira algo concreto para mostrar: o que foi feito, qual foi o seu papel e o resultado. É exatamente o que se pergunta numa entrevista de estágio.",
    href: "projetos.html", cta: "Ver o que a Liga já fez",
  },
  {
    icon: Users, title: "Gente que gosta do mesmo que você",
    text: "Estude com colegas de vários períodos e aprenda com quem já passou pelas mesmas dúvidas.",
    more: "A Liga reúne estudantes de Engenharia de Software a partir do 3º período, com acompanhamento de um professor tutor. Trabalho em equipe e compartilhamento de conhecimento estão entre os valores da Liga.",
    href: "diretoria.html", cta: "Conhecer a diretoria",
  },
  {
    icon: Mic, title: "Workshops, oficinas e palestras",
    text: "Capacitação prática e teórica em Engenharia de Software ao longo do semestre.",
    more: "São ações periódicas, ao longo de todo o semestre. As datas de cada encontro saem no Instagram @laes.eng, e a inscrição é feita aqui pelo site.",
    href: "eventos.html?q=Workshops", cta: "Inscrever-se",
  },
  {
    icon: Building2, title: "Perto do mercado",
    text: "A Liga aproxima estudantes de empresas e profissionais da área por meio de eventos e desafios.",
    more: "Eventos como DEMODAY e Hackarun colocam os estudantes diante de desafios reais e de profissionais da área. A extensão é uma das três frentes da Liga, junto com o ensino e a pesquisa.",
    href: "eventos.html?periodo=realizados", cta: "Ver eventos realizados",
  },
  {
    icon: Flag, title: "Liderança na prática",
    text: "Coordenar um projeto ou um evento ensina o que a sala de aula não ensina.",
    more: "Os membros assumem funções de verdade: diretoria, organização de eventos, marketing, extensão, pesquisa e ensino. Liderança é um dos valores da Liga.",
    href: "processo-seletivo.html", cta: "Como entrar na Liga",
  },
];

export function WhyJoin() {
  const [open, setOpen] = useState<number | null>(null);
  return (
    <section aria-labelledby="porque-titulo" className={sec}>
      <Container>
        <SectionHeading id="porque-titulo" kicker="Por que participar" title="Engenharia de software na prática, desde já">
          Clique em um card para saber mais.
        </SectionHeading>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {MOTIVOS.map((m, i) => (
            <Reveal as="li" key={m.title} delay={i * 0.05}>
              <GlassCard className="group relative h-full p-6 transition-colors hover:border-line-strong">
                <span className="grid size-10 place-items-center rounded-xl border border-line bg-accent-soft text-accent"><m.icon className="size-5" aria-hidden /></span>
                <h3 className="mt-5 text-lg font-semibold text-fg">
                  {/* o botão cobre o card inteiro (after:inset-0): clicar em qualquer ponto abre a janela */}
                  <button
                    type="button"
                    aria-haspopup="dialog"
                    onClick={() => setOpen(i)}
                    className="text-left outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-accent"
                  >
                    {m.title}
                  </button>
                </h3>
                <p className="mt-2 leading-relaxed text-muted">{m.text}</p>
                <span aria-hidden className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-accent">
                  Saiba mais
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                </span>
              </GlassCard>
            </Reveal>
          ))}
        </ul>
      </Container>
      <MotivoDialog motivo={open === null ? null : MOTIVOS[open]} onClose={() => setOpen(null)} />
    </section>
  );
}

/** Janela "Saiba mais" (<dialog> nativo: foco preso, Esc ou clique fora fecham). */
function MotivoDialog({ motivo, onClose }: { motivo: (typeof MOTIVOS)[number] | null; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const d = ref.current!;
    if (motivo && !d.open) d.showModal();
    if (!motivo && d.open) d.close();
  }, [motivo]);
  return (
    <dialog
      ref={ref}
      onClose={onClose}
      onClick={(e) => e.target === ref.current && ref.current.close()}
      aria-labelledby="motivo-titulo"
      className="m-auto w-[min(100%-2rem,520px)] rounded-3xl border border-line-strong bg-bg-elevated p-0 text-fg backdrop:bg-[#07051a]/70 backdrop:backdrop-blur-sm"
    >
      {motivo && (
        <div className="p-6 sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <span className="grid size-11 place-items-center rounded-xl border border-line bg-accent-soft text-accent"><motivo.icon className="size-5" aria-hidden /></span>
            <button type="button" onClick={() => ref.current?.close()} aria-label="Fechar" className="grid size-9 shrink-0 place-items-center rounded-lg border border-line text-muted hover:text-fg">
              <X className="size-4" aria-hidden />
            </button>
          </div>
          <h2 id="motivo-titulo" className="mt-5 text-2xl font-semibold">{motivo.title}</h2>
          <p className="mt-2 leading-relaxed text-muted">{motivo.text}</p>
          <p className="mt-4 leading-relaxed text-fg/90">{motivo.more}</p>
          <div className="mt-6 flex flex-wrap gap-2">
            <a href={motivo.href} className="inline-flex h-11 items-center gap-1.5 rounded-lg bg-accent px-5 font-medium text-on-accent transition hover:brightness-110">
              {motivo.cta}
              <ArrowUpRight className="size-4" aria-hidden />
            </a>
            <button type="button" onClick={() => ref.current?.close()} className="inline-flex h-11 items-center rounded-lg border border-line px-5 font-medium text-muted hover:text-fg">
              Fechar
            </button>
          </div>
        </div>
      )}
    </dialog>
  );
}

/* ---------- Sobre (com o escudo 3D) ---------- */
export function AboutLiga() {
  const { data, error } = useJSON<Config>("config.json");
  const liga = data?.liga;
  return (
    <section aria-labelledby="sobre-titulo" className={sec}>
      <Container className="grid items-center gap-12 lg:grid-cols-[1.1fr_1fr] lg:gap-16">
        <Reveal className="min-w-0">
          <p className="mb-3 text-sm font-medium text-accent">Sobre a Liga</p>
          <h2 id="sobre-titulo" className="text-3xl font-semibold leading-[1.1] text-fg sm:text-4xl">Uma liga feita por quem quer construir software</h2>
          {error ? <div className="mt-6"><LoadError message={error} /></div> : !liga ? <Loading count={1} h="h-72" /> : (
            <>
              <p className="mt-5 text-lg leading-relaxed text-muted"><Txt value={liga.resumo} /></p>
              <dl className="glass mt-8 divide-y divide-line rounded-2xl">
                {[["Fundação", liga.fundacao], ["Tutor", liga.orientador], ["Coordenação do curso", liga.coordenacao ?? ""], ["Instituição", "UniCatólica, Palmas (TO)"]].filter(([, v]) => v).map(([k, v]) => (
                  <div key={k} className="flex flex-col gap-1 px-5 py-4 sm:flex-row sm:items-baseline sm:justify-between sm:gap-6">
                    <dt className="text-sm text-faint">{k}</dt>
                    <dd className="font-medium text-fg sm:text-right"><Txt value={v} /></dd>
                  </div>
                ))}
              </dl>
              <Button href="sobre.html" variant="secondary" className="mt-6" arrow>Missão, visão e história</Button>
            </>
          )}
        </Reveal>
        <Reveal delay={0.1} className="min-w-0">
          <CrestScene className="h-[340px] sm:h-[420px] lg:h-[480px]" />
        </Reveal>
      </Container>
    </section>
  );
}

/* ---------- Frentes (cards com borda em gradiente e temas no hover) ---------- */
const FRENTES = [
  { icon: BookOpen, sigla: "ensino", title: "Ensino", text: "Workshops, oficinas e palestras de capacitação prática e teórica em Engenharia de Software.", tags: ["Workshops", "Oficinas", "Palestras"], href: "eventos.html?q=Workshops", cta: "Ver workshops e inscrever-se" },
  { icon: Code2, sigla: "pesquisa", title: "Pesquisa", text: "Fomento à produção científica e tecnológica, com soluções para problemas reais.", tags: ["Produção científica", "Inovação"], href: "projetos.html", cta: "Ver projetos da Liga" },
  { icon: Megaphone, sigla: "extensão", title: "Extensão", text: "Eventos como DEMODAY, The Wave Tour, FOF, Figma Party e Hackarun, que aproximam a Liga do mercado e da comunidade.", tags: ["Eventos", "Mercado", "Comunidade"], href: "eventos.html?periodo=realizados", cta: "Ver eventos realizados" },
];

export function Frentes() {
  return (
    <section aria-labelledby="frentes-titulo" className={sec}>
      <Container>
        <SectionHeading id="frentes-titulo" kicker="O que a Liga faz" title="Três frentes que se alimentam">
          O que se estuda vira projeto, e o projeto vira palestra para a próxima turma.
        </SectionHeading>
        <ul className="grid gap-4 md:grid-cols-3">
          {FRENTES.map((f, i) => (
            <Reveal as="li" key={f.title} delay={i * 0.06}>
              <GlassCard as="a" href={f.href} glowBorder className="group flex h-full flex-col p-6 outline-none transition-transform hover:-translate-y-0.5 focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 focus-visible:ring-offset-bg">
                <div className="flex items-center justify-between">
                  <span className="font-mono text-sm text-accent">{f.sigla}</span>
                  <f.icon className="size-5 text-faint transition-colors group-hover:text-accent" aria-hidden />
                </div>
                <h3 className="mt-4 text-lg font-semibold text-fg">{f.title}</h3>
                <p className="mt-2 flex-1 leading-relaxed text-muted">{f.text}</p>
                <ul className="mt-6 flex flex-wrap gap-1.5" aria-label="Temas">
                  {f.tags.map((t) => <li key={t} className="rounded-md border border-line bg-bg/50 px-2 py-0.5 font-mono text-xs text-muted transition-colors group-hover:border-line-strong group-hover:text-fg">{t}</li>)}
                </ul>
                <span className="mt-5 inline-flex items-center gap-1.5 text-sm font-medium text-accent">
                  {f.cta}
                  <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden />
                </span>
              </GlassCard>
            </Reveal>
          ))}
        </ul>
      </Container>
    </section>
  );
}

/* ---------- Jornada: etapas do processo seletivo, interativas ---------- */
export function Jornada() {
  const { data, error } = useJSON<Config>("config.json");
  const ps = data?.processoSeletivo;
  const [step, setStep] = useState(0);
  const tabs = useRef<(HTMLButtonElement | null)[]>([]);

  function onKey(e: KeyboardEvent, i: number, total: number) {
    const dir = ["ArrowRight", "ArrowDown"].includes(e.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(e.key) ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + total) % total;
    setStep(next);
    tabs.current[next]?.focus();
  }

  return (
    <section aria-labelledby="jornada-titulo" className={sec}>
      <Container>
        <SectionHeading id="jornada-titulo" kicker="Processo seletivo" title="Do interesse à primeira entrega" action={<Button href="processo-seletivo.html" variant="secondary" size="sm">Ver detalhes</Button>}>
          Clique em uma etapa da linha do tempo para ver como funciona.
        </SectionHeading>
        {error ? <LoadError message={error} /> : !ps ? <Loading count={1} h="h-72" /> : (
          <div>
            {/* linha do tempo: a linha se preenche até a etapa escolhida */}
            <div className="relative">
              <div aria-hidden className="absolute left-[12.5%] right-[12.5%] top-5 h-0.5 rounded-full bg-surface-strong sm:top-6">
                <motion.div
                  className="h-full rounded-full bg-gradient-to-r from-accent to-accent-2"
                  initial={false}
                  animate={{ width: `${(step / (ps.etapas.length - 1)) * 100}%` }}
                  transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                />
              </div>
              <ol role="tablist" aria-label="Etapas do processo seletivo" aria-orientation="horizontal" className="relative grid" style={{ gridTemplateColumns: `repeat(${ps.etapas.length}, minmax(0, 1fr))` }}>
                {ps.etapas.map((e, i) => {
                  const sel = i === step, done = i < step;
                  return (
                    <li key={e.titulo} role="presentation" className="flex justify-center">
                      <button
                        ref={(el) => { tabs.current[i] = el; }}
                        role="tab"
                        id={`etapa-tab-${i}`}
                        aria-selected={sel}
                        aria-controls="etapa-panel"
                        tabIndex={sel ? 0 : -1}
                        onClick={() => setStep(i)}
                        onKeyDown={(ev) => onKey(ev, i, ps.etapas.length)}
                        className="group flex flex-col items-center gap-2.5 rounded-xl px-1 pb-1 text-center outline-none focus-visible:ring-2 focus-visible:ring-accent"
                      >
                        <span
                          className={cn(
                            "relative grid size-10 place-items-center rounded-full border-2 font-mono text-sm transition-colors duration-300 sm:size-12 sm:text-base",
                            sel ? "border-accent bg-accent text-on-accent shadow-[0_0_0_6px_var(--accent-soft)]"
                              : done ? "border-accent bg-bg text-accent"
                              : "border-line-strong bg-bg text-muted group-hover:border-accent group-hover:text-fg"
                          )}
                        >
                          {done ? <CheckCircle2 className="size-5" aria-hidden /> : i + 1}
                        </span>
                        <span className={cn("text-xs font-medium sm:text-sm", sel ? "text-fg" : "text-muted group-hover:text-fg")}>{e.titulo}</span>
                      </button>
                    </li>
                  );
                })}
              </ol>
            </div>
            <div id="etapa-panel" role="tabpanel" aria-labelledby={`etapa-tab-${step}`} className="glass mt-8 min-h-[240px] rounded-2xl p-6 sm:p-8">
              <AnimatePresence mode="wait">
                <motion.div key={step} initial={{ opacity: 0, x: 12 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -8 }} transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}>
                  <p className="text-sm text-accent">Etapa {step + 1} de {ps.etapas.length}</p>
                  <h3 className="mt-2 text-2xl font-semibold text-fg">{ps.etapas[step].titulo}</h3>
                  <p className="mt-4 text-lg leading-relaxed text-muted"><Txt value={ps.etapas[step].texto} /></p>
                  {step === 0 && (
                    <ul className="mt-6 space-y-2">
                      {ps.requisitos.map((r, i) => <li key={i} className="flex gap-2.5 text-muted"><CheckCircle2 className="mt-0.5 size-5 shrink-0 text-accent" aria-hidden /><span><Txt value={r} /></span></li>)}
                    </ul>
                  )}
                </motion.div>
              </AnimatePresence>
            </div>
          </div>
        )}
      </Container>
    </section>
  );
}

/* ---------- Projetos (filtro por situação) ---------- */
export function ProjetosHome() {
  const { data, error } = useJSON<Projeto[]>("projetos.json");
  const [st, setSt] = useState("todos");
  const filtros = [["todos", "Todos"], ["andamento", "Em andamento"], ["concluido", "Concluídos"], ["planejado", "Planejados"]] as const;
  const lista = (data ?? []).filter((p) => st === "todos" || slugStatus(p.status) === st).slice(0, 6);
  return (
    <section aria-labelledby="projetos-titulo" className={sec}>
      <Container>
        <SectionHeading id="projetos-titulo" kicker="Projetos" title="Software de verdade, feito pelos membros" action={<Button href="projetos.html" variant="secondary" size="sm">Todos os projetos</Button>} />
        <div role="group" aria-label="Filtrar por situação" className="-mx-5 mb-8 flex gap-2 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:flex-wrap sm:px-0 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [-webkit-mask-image:linear-gradient(90deg,#000_88%,transparent)] sm:[mask-image:none] sm:[-webkit-mask-image:none]">
          {filtros.map(([id, label]) => (
            <button key={id} type="button" aria-pressed={st === id} onClick={() => setSt(id)}
              className={cn("inline-flex h-10 shrink-0 items-center rounded-full border px-4 text-sm transition-colors", st === id ? "border-fg bg-fg text-bg" : "border-line text-muted hover:text-fg")}>
              {label}
            </button>
          ))}
        </div>
        {error ? <LoadError message={error} /> : !data ? <Loading count={3} h="h-[380px]" grid="grid gap-4 md:grid-cols-2 lg:grid-cols-3" /> : lista.length ? (
          <motion.ul layout className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {lista.map((p) => (
                <motion.li key={p.id} layout initial={{ opacity: 0, scale: 0.97 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.97 }} transition={{ duration: 0.25 }}>
                  <ProjectCard p={p} />
                </motion.li>
              ))}
            </AnimatePresence>
          </motion.ul>
        ) : <Empty title="Nenhum projeto nessa situação" />}
      </Container>
    </section>
  );
}

/* ---------- Diretoria ---------- */
export function DiretoriaHome() {
  const { data, error } = useJSON<Diretoria>("diretoria.json");
  return (
    <section aria-labelledby="equipe-titulo" className={sec}>
      <Container>
        <SectionHeading id="equipe-titulo" kicker="Diretoria" title="Quem organiza a Liga" action={<Button href="diretoria.html" variant="secondary" size="sm">Diretoria e membros</Button>}>
          Nomes e fotos aparecem só com autorização de cada integrante.
        </SectionHeading>
        {error ? <LoadError message={error} /> : !data ? <Loading count={6} h="h-24" grid="grid gap-4 sm:grid-cols-2 lg:grid-cols-3" /> : (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {data.diretoria.slice(0, 6).map((p, i) => <Reveal as="li" key={i} delay={i * 0.04} className="h-full"><PersonCard p={p} index={i} /></Reveal>)}
          </ul>
        )}
      </Container>
    </section>
  );
}

/* ---------- Notícias + agenda (duas colunas) ---------- */
export function NewsAgenda() {
  const noticias = useJSON<Noticia[]>("noticias.json");
  const eventos = useJSON<Evento[]>("eventos.json");
  const news = useMemo(() => (noticias.data ?? []).slice().sort((a, b) => b.data.localeCompare(a.data)).slice(0, 3), [noticias.data]);
  const agenda = useMemo(() => (eventos.data ?? []).filter((e) => !eventoRealizado(e)).sort((a, b) => chaveData(a).localeCompare(chaveData(b))).slice(0, 4), [eventos.data]);

  return (
    <section aria-labelledby="noticias-titulo" className={sec}>
      <Container>
        <SectionHeading id="noticias-titulo" kicker="Notícias e eventos" title="O que está acontecendo na Liga" />
        <div className="grid gap-10 lg:grid-cols-[1.6fr_1fr]">
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="text-sm font-medium text-muted">Notícias</h3>
              <a href="noticias.html" className="text-sm text-accent hover:underline">Ver todas</a>
            </div>
            {noticias.error ? <LoadError message={noticias.error} /> : !noticias.data ? <Loading count={3} h="h-36" /> : news.length ? (
              <div className="grid gap-4">{news.map((n) => <NewsCard key={n.id} n={n} />)}</div>
            ) : <Empty title="Nenhuma notícia publicada ainda" />}
          </div>
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="flex items-center gap-2 text-sm font-medium text-muted"><CalendarDays className="size-4" aria-hidden />Próximos eventos</h3>
              <a href="eventos.html" className="text-sm text-accent hover:underline">Agenda</a>
            </div>
            {eventos.error ? <LoadError message={eventos.error} /> : !eventos.data ? <Loading count={1} h="h-80" /> : agenda.length ? (
              <ol className="glass divide-y divide-line rounded-2xl">
                {agenda.map((e) => {
                  const d = e.data ? parseDate(e.data) : null;
                  return (
                    <li key={e.id} className="relative flex gap-4 p-5 transition-colors hover:bg-surface-strong">
                      {d ? (
                        <time dateTime={e.data} className="flex w-12 shrink-0 flex-col items-center rounded-xl border border-line bg-bg/50 py-2 leading-none">
                          <span className="text-xl font-semibold text-fg">{String(d.getDate()).padStart(2, "0")}</span>
                          <span className="mt-1 text-xs text-muted">{MESES[d.getMonth()]}</span>
                        </time>
                      ) : (
                        <span aria-hidden className="grid h-12 w-12 shrink-0 place-items-center rounded-xl border border-line bg-bg/50 text-accent"><CalendarDays className="size-5" /></span>
                      )}
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <p className="font-mono text-xs text-accent-2">{e.tipo}</p>
                          {e.exemplo && <ExampleBadge />}
                        </div>
                        <h4 className="mt-1 font-medium leading-snug text-fg">
                          <a href={`eventos.html?q=${encodeURIComponent(e.titulo)}`} className="after:absolute after:inset-0 focus-visible:outline-none"><Txt value={e.titulo} /></a>
                        </h4>
                        <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-1 text-sm text-muted">
                          {!d && e.quando && <span>{e.quando}</span>}
                          {e.horario && <span className="inline-flex items-center gap-1"><Clock className="size-3.5" aria-hidden />{e.horario}</span>}
                          {e.local && <span className="inline-flex min-w-0 items-center gap-1"><MapPin className="size-3.5 shrink-0" aria-hidden /><span><Txt value={e.local} /></span></span>}
                        </p>
                      </div>
                    </li>
                  );
                })}
              </ol>
            ) : <Empty title="Nenhum evento marcado" />}
          </div>
        </div>
      </Container>
    </section>
  );
}

/* ---------- Chamada final ---------- */
export function FinalCTA() {
  const { data } = useJSON<Config>("config.json");
  const ps = data?.processoSeletivo;
  return (
    <section aria-labelledby="cta-titulo" className={sec}>
      <Container>
        <Reveal>
          <div className="relative isolate overflow-hidden rounded-3xl border border-line px-5 py-16 sm:px-12 sm:py-20">
            <div aria-hidden className="absolute inset-0 -z-10 bg-grid [mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)] [-webkit-mask-image:radial-gradient(ellipse_at_center,#000_20%,transparent_70%)]" />
            <div aria-hidden className="absolute -bottom-32 left-1/2 -z-10 h-80 w-[700px] max-w-[200vw] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--glow),transparent)] blur-2xl" />
            <div className="mx-auto max-w-2xl text-center">
              <img src={logoUrl} alt="" width={64} height={64} className="mx-auto size-16 rounded-full ring-1 ring-line" />
              <h2 id="cta-titulo" className="mt-6 text-[clamp(2rem,6vw,3rem)] font-semibold leading-[1.05] text-gradient">
                Seu primeiro projeto em equipe pode começar este semestre.
              </h2>
              <p className="mt-5 text-lg text-muted">
                {ps ? (ps.aberto ? "As inscrições estão abertas." : "As inscrições estão fechadas no momento: deixe seu contato para saber quando abrirem.") : " "}
              </p>
              {ps && (
                <ul className="mt-8 flex flex-wrap justify-center gap-2" aria-label="Etapas do processo seletivo">
                  {ps.etapas.map((e, i) => <li key={e.titulo} className="rounded-full border border-line bg-surface px-3 py-1 text-sm text-muted">{i + 1}. {e.titulo}</li>)}
                </ul>
              )}
              <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
                <Button href="processo-seletivo.html" size="lg" arrow>Quero participar</Button>
                <Button href="contato.html" size="lg" variant="secondary">Falar com a Liga</Button>
              </div>
            </div>
          </div>
        </Reveal>
      </Container>
    </section>
  );
}

