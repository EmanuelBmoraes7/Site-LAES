import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Menu, X } from "lucide-react";
import { CTA_PARTICIPAR, NAV, type PageId } from "../../data/nav";
import { cn } from "../../lib/utils";
import { Button } from "../ui/Button";
import { Logo } from "./Logo";
import { ThemeToggle } from "./ThemeToggle";

export function Header({ page }: { page: PageId }) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => { document.removeEventListener("keydown", onKey); document.body.style.overflow = ""; };
  }, [open]);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color] duration-300",
        scrolled || open ? "border-line bg-bg/95 backdrop-blur-xl [-webkit-backdrop-filter:blur(24px)_saturate(140%)]" : "border-transparent"
      )}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center gap-4 px-5 sm:px-8">
        <Logo />

        <nav aria-label="Principal" className="ml-auto hidden xl:block">
          <ul className="flex items-center gap-0.5">
            {NAV.map((item) => {
              const active = item.id === page;
              return (
                <li key={item.id}>
                  <a
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "relative block whitespace-nowrap rounded-md px-2.5 py-1.5 text-[13.5px] transition-colors",
                      active ? "text-fg" : "text-muted hover:text-fg"
                    )}
                  >
                    {active && <span className="absolute inset-0 -z-10 rounded-md bg-surface-strong" />}
                    {item.label}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="ml-auto flex items-center gap-2 xl:ml-2">
          <Button href={CTA_PARTICIPAR} size="sm" className="max-sm:hidden">Quero participar</Button>
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="menu-mobile"
            aria-label={open ? "Fechar menu" : "Abrir menu"}
            className="grid size-10 place-items-center rounded-lg border border-line text-muted hover:text-fg xl:hidden"
          >
            {open ? <X className="size-[18px]" aria-hidden /> : <Menu className="size-[18px]" aria-hidden />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open && (
          <motion.nav
            id="menu-mobile"
            aria-label="Principal"
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            className="max-h-[calc(100vh-4rem)] overflow-y-auto border-t border-line xl:hidden"
          >
            <ul className="mx-auto grid max-w-7xl gap-1 px-5 py-4 sm:grid-cols-2 sm:px-8">
              {NAV.map((item, i) => (
                <motion.li key={item.id} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.03 * i }}>
                  <a
                    href={item.href}
                    aria-current={item.id === page ? "page" : undefined}
                    className={cn("block rounded-lg px-3 py-3 text-lg", item.id === page ? "bg-surface-strong text-fg" : "text-fg hover:bg-surface-strong")}
                  >
                    {item.label}
                  </a>
                </motion.li>
              ))}
            </ul>
            <div className="mx-auto max-w-7xl px-5 pb-6 sm:px-8">
              <Button href={CTA_PARTICIPAR} size="lg" className="w-full sm:w-auto">Quero participar da Liga</Button>
            </div>
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  );
}
