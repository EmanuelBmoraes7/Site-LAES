import logoUrl from "../../assets/logo-laes-192.png";

/** Logotipo oficial da LAES (escudo) + nome. A imagem vai embutida no código (funciona em qualquer hospedagem). */
export function Logo() {
  return (
    <a href="index.html" className="flex min-w-0 items-center gap-2.5 rounded-lg">
      <img src={logoUrl} width={40} height={40} alt="" className="size-10 shrink-0 rounded-full ring-1 ring-line" />
      <span className="min-w-0 whitespace-nowrap leading-tight">
        <span className="block text-[15px] font-semibold tracking-tight text-fg">LAES</span>
        <span className="block truncate text-xs text-faint">Liga Acadêmica de Eng. de Software</span>
      </span>
    </a>
  );
}
