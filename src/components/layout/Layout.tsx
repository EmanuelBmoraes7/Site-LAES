import type { ReactNode } from "react";
import { MotionConfig } from "motion/react";
import type { PageId } from "../../data/nav";
import { Footer } from "./Footer";
import { Header } from "./Header";

/** Estrutura de todas as páginas: link de pular, cabeçalho, conteúdo e rodapé. */
export function Layout({ page, children }: { page: PageId; children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col">
        <a href="#conteudo" className="fixed left-4 top-[-100px] z-[100] rounded-lg bg-accent px-4 py-2 font-medium text-on-accent focus:top-4">
          Pular para o conteúdo
        </a>
        <Header page={page} />
        <main id="conteudo" tabIndex={-1} className="flex-1 outline-none">{children}</main>
        <Footer />
      </div>
    </MotionConfig>
  );
}
