import type { ReactNode } from "react";

export function LoadError({ message }: { message: string }) {
  return (
    <p role="alert" className="pending rounded-lg p-4 text-sm">
      {message} Se você abriu o arquivo direto do computador, rode <code>npm run dev</code> (veja o README).
    </p>
  );
}

/**
 * Enquanto os JSON carregam: blocos-esqueleto com a altura aproximada do conteúdo,
 * para a página não "pular" quando os dados chegam (CLS).
 */
export function Loading({ label = "Carregando…", count = 3, h = "h-40", grid = "grid gap-3" }: { label?: string; count?: number; h?: string; grid?: string }) {
  return (
    <div role="status" aria-live="polite" className={grid}>
      <span className="sr-only">{label}</span>
      {Array.from({ length: count }, (_, i) => (
        <div key={i} aria-hidden className={`${h} animate-pulse rounded-2xl border border-line bg-surface motion-reduce:animate-none`} />
      ))}
    </div>
  );
}

export function Empty({ title, children }: { title: string; children?: ReactNode }) {
  return (
    <div className="rounded-2xl border border-dashed border-line-strong p-10 text-center">
      <h3 className="text-lg font-semibold text-fg">{title}</h3>
      {children && <div className="mx-auto mt-2 max-w-md text-muted">{children}</div>}
    </div>
  );
}

export function ExampleBadge({ label = "Exemplo" }: { label?: string }) {
  return <span className="pending rounded-full px-2 py-0.5 text-xs font-medium">{label}</span>;
}
