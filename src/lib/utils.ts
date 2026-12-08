/** Junta classes ignorando valores falsos: cn("a", cond && "b") */
export function cn(...classes: (string | false | null | undefined)[]) {
  return classes.filter(Boolean).join(" ");
}

/** "2027-03-06" → Date local (sem deslocamento de fuso) */
export function parseDate(iso: string) {
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(y, m - 1, d);
}

export function formatDate(iso: string, opts: Intl.DateTimeFormatOptions = { day: "2-digit", month: "short", year: "numeric" }) {
  return parseDate(iso).toLocaleDateString("pt-BR", opts).replace(".", "");
}

export function isPast(iso: string) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return parseDate(iso) < today;
}

/** Remove acentos e caixa para buscas. */
export function normalize(s: string) {
  return s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
}

export function slugStatus(status: string): "andamento" | "concluido" | "planejado" {
  const n = normalize(status);
  if (n.includes("conclu")) return "concluido";
  if (n.includes("planej")) return "planejado";
  return "andamento";
}

export const MESES = ["jan", "fev", "mar", "abr", "mai", "jun", "jul", "ago", "set", "out", "nov", "dez"];
