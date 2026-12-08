import { useRef, type KeyboardEvent } from "react";
import { motion } from "motion/react";
import { PERSONAS, type PersonaId } from "../../data/nav";
import { cn } from "../../lib/utils";

/** Abas "Eu sou": estudante, professor, empresa, comunidade (padrão ARIA de abas). */
export function PersonaSwitcher({ value, onChange }: { value: PersonaId; onChange: (id: PersonaId) => void }) {
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  function onKey(e: KeyboardEvent, i: number) {
    const dir = e.key === "ArrowRight" ? 1 : e.key === "ArrowLeft" ? -1 : 0;
    if (!dir) return;
    e.preventDefault();
    const next = (i + dir + PERSONAS.length) % PERSONAS.length;
    onChange(PERSONAS[next].id);
    refs.current[next]?.focus();
  }
  return (
    <div className="-mx-5 flex items-center gap-3 overflow-x-auto px-5 scrollbar-none sm:mx-0 sm:px-0 [mask-image:linear-gradient(90deg,#000_88%,transparent)] [-webkit-mask-image:linear-gradient(90deg,#000_88%,transparent)] sm:[mask-image:none] sm:[-webkit-mask-image:none]">
      <span id="persona-label" className="shrink-0 text-sm text-faint">Eu sou</span>
      <div role="tablist" aria-labelledby="persona-label" className="glass inline-flex shrink-0 gap-1 rounded-xl p-1">
        {PERSONAS.map((p, i) => {
          const selected = p.id === value;
          return (
            <button
              key={p.id}
              ref={(el) => { refs.current[i] = el; }}
              role="tab"
              id={`tab-${p.id}`}
              aria-selected={selected}
              aria-controls="hero-panel"
              tabIndex={selected ? 0 : -1}
              onClick={() => onChange(p.id)}
              onKeyDown={(e) => onKey(e, i)}
              className={cn("relative min-h-10 whitespace-nowrap rounded-lg px-3.5 py-2 text-sm font-medium transition-colors", selected ? "text-fg" : "text-muted hover:text-fg")}
            >
              {selected && <motion.span layoutId="persona-pill" className="absolute inset-0 -z-10 rounded-lg border border-line-strong bg-surface-strong" transition={{ type: "spring", bounce: 0.2, duration: 0.45 }} />}
              {p.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
