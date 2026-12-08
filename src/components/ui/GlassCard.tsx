import type { HTMLAttributes, PointerEvent, ReactNode } from "react";
import { cn } from "../../lib/utils";

type Props = HTMLAttributes<HTMLDivElement> & {
  children: ReactNode;
  as?: "div" | "article" | "li" | "a";
  href?: string;
  /** borda em gradiente no hover */
  glowBorder?: boolean;
};

/**
 * Card com vidro leve e um brilho que segue o cursor.
 * O brilho é desenhado no CSS (utilitário "spotlight"); aqui só atualizamos --x e --y.
 */
export function GlassCard({ children, className, as: Tag = "div", glowBorder, onPointerMove, ...rest }: Props) {
  function handleMove(e: PointerEvent<HTMLDivElement>) {
    const r = e.currentTarget.getBoundingClientRect();
    e.currentTarget.style.setProperty("--x", `${e.clientX - r.left}px`);
    e.currentTarget.style.setProperty("--y", `${e.clientY - r.top}px`);
    onPointerMove?.(e);
  }
  return (
    <Tag
      onPointerMove={handleMove as never}
      className={cn("glass spotlight rounded-2xl", glowBorder && "gradient-border", className)}
      {...(rest as object)}
    >
      {children}
    </Tag>
  );
}
