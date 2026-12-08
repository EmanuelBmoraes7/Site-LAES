/** Texto vindo do JSON. Se começar com "[...]", é conteúdo provisório e ganha destaque. */
export function Txt({ value }: { value?: string }) {
  const s = value ?? "";
  if (s.trim().startsWith("[")) {
    const end = s.indexOf("]") + 1;
    return (<><span className="pending">{s.slice(0, end)}</span>{s.slice(end)}</>);
  }
  return <>{s}</>;
}

export const isPending = (s?: string) => !!s && s.trim().startsWith("[");
