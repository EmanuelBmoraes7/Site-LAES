import { cn } from "../../lib/utils";

const gradients = [
  "from-cyan-400 to-blue-600",
  "from-emerald-400 to-cyan-600",
  "from-violet-400 to-blue-600",
  "from-sky-400 to-indigo-600",
  "from-teal-400 to-emerald-600",
  "from-blue-400 to-violet-600",
];

/** Avatar com iniciais (sem foto de banco de imagens). Use `foto` quando houver foto autorizada. */
export function Avatar({ nome, foto, size = 56, index = 0, className }: { nome: string; foto?: string; size?: number; index?: number; className?: string }) {
  const initials = nome.split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0]).join("").toUpperCase();
  return (
    <span
      className={cn("relative inline-grid shrink-0 place-items-center overflow-hidden rounded-full bg-gradient-to-br font-semibold text-white", gradients[index % gradients.length], className)}
      style={{ width: size, height: size, fontSize: size * 0.36 }}
    >
      {foto ? <img src={foto} alt={`Foto de ${nome}`} className="size-full object-cover" loading="lazy" /> : <span aria-hidden>{initials}</span>}
    </span>
  );
}
