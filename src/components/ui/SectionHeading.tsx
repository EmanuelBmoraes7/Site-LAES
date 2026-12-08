import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import { Reveal } from "./Reveal";

/** Cabeçalho padrão das seções: linha curta em violeta + título + texto de apoio + ação opcional. */
export function SectionHeading({
  kicker, title, children, action, id, className,
}: { kicker?: string; title: ReactNode; children?: ReactNode; action?: ReactNode; id?: string; className?: string }) {
  return (
    <Reveal className={cn("mb-10 flex flex-col gap-5 md:mb-14 md:flex-row md:items-end md:justify-between", className)}>
      <div className="max-w-2xl">
        {kicker && <p className="mb-3 text-sm font-medium text-accent">{kicker}</p>}
        <h2 id={id} className="text-3xl font-semibold leading-[1.1] text-fg sm:text-4xl">{title}</h2>
        {children && <p className="mt-4 text-lg leading-relaxed text-muted">{children}</p>}
      </div>
      {action}
    </Reveal>
  );
}
