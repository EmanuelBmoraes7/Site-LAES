import type { AnchorHTMLAttributes, ReactNode } from "react";
import { ArrowUpRight } from "lucide-react";
import { cn } from "../../lib/utils";

type Variant = "primary" | "secondary" | "ghost";
type Size = "sm" | "md" | "lg";

const variants: Record<Variant, string> = {
  primary:
    "bg-accent text-on-accent hover:brightness-110 shadow-[0_0_0_1px_var(--accent),0_8px_30px_-8px_var(--accent)]",
  secondary: "glass text-fg hover:bg-surface-strong hover:border-line-strong",
  ghost: "text-muted hover:text-fg",
};
const sizes: Record<Size, string> = {
  sm: "h-9 px-3.5 text-sm",
  md: "h-11 px-5 text-[15px]",
  lg: "h-12 px-6 text-base",
};

type Props = AnchorHTMLAttributes<HTMLAnchorElement> & {
  variant?: Variant;
  size?: Size;
  arrow?: boolean;
  children: ReactNode;
};

/** Botão-link (todas as ações do site levam a uma seção ou página). */
export function Button({ variant = "primary", size = "md", arrow, className, children, ...rest }: Props) {
  return (
    <a
      className={cn(
        "group inline-flex items-center justify-center gap-1.5 whitespace-nowrap rounded-lg font-medium",
        "transition-[transform,filter,background-color,border-color,color] duration-200 active:scale-[0.98]",
        variants[variant],
        sizes[size],
        className
      )}
      {...rest}
    >
      {children}
      {arrow && (
        <ArrowUpRight
          aria-hidden
          className="size-4 transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
        />
      )}
    </a>
  );
}
