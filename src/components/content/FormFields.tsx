import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes } from "react";
import { ChevronDown } from "lucide-react";
import { cn } from "../../lib/utils";

export const inputCls =
  "w-full rounded-lg border border-line-strong bg-bg/60 px-3.5 py-2.5 text-base text-fg placeholder:text-faint transition focus:border-accent focus:outline-none focus:ring-4 focus:ring-accent-soft";

export function Field({ label, id, hint, children }: { label: string; id: string; hint?: string; children: ReactNode }) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-fg">{label}</label>
      {children}
      {hint && <p className="mt-1 text-xs text-faint">{hint}</p>}
    </div>
  );
}

export function Input({ className, ...props }: InputHTMLAttributes<HTMLInputElement>) {
  return <input className={cn(inputCls, className)} {...props} />;
}

/** Campo-armadilha anti-spam: invisível para pessoas. */
export function Honeypot() {
  return <input type="text" name="_gotcha" tabIndex={-1} autoComplete="off" aria-hidden className="absolute -left-[9999px]" />;
}

export function FormStatus({ status }: { status: { ok: boolean; msg: string } | null }) {
  return (
    <p role="status" aria-live="polite" className={cn("text-sm", status && "rounded-lg px-4 py-3", status?.ok ? "bg-accent-soft text-accent" : status ? "pending" : "")}>
      {status?.msg}
    </p>
  );
}

/** <select> com a mesma aparência em todos os navegadores (o Safari usa um estilo próprio por padrão). */
export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className="relative">
      <select className={cn(inputCls, "cursor-pointer appearance-none pr-10 [-webkit-appearance:none]", className)} {...props}>{children}</select>
      <ChevronDown className="pointer-events-none absolute right-3.5 top-1/2 size-4 -translate-y-1/2 text-faint" aria-hidden />
    </div>
  );
}
