import type { ReactNode } from "react";
import { motion } from "motion/react";

/**
 * Aparece suavemente quando entra na tela (uma vez).
 * as="li" para usar direto dentro de <ul>/<ol> sem quebrar o HTML.
 * Com "reduzir movimento", o MotionConfig do Layout desliga o deslocamento.
 */
export function Reveal({ children, className, delay = 0, as = "div" }: { children: ReactNode; className?: string; delay?: number; as?: "div" | "li" }) {
  const Tag = as === "li" ? motion.li : motion.div;
  return (
    <Tag
      className={className}
      initial={{ opacity: 0, y: 14 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-60px" }}
      transition={{ duration: 0.6, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </Tag>
  );
}
