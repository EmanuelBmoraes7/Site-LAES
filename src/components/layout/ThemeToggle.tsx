import { Moon, Sun } from "lucide-react";

/**
 * Alterna claro/escuro. O ícone certo aparece só por CSS (classe .dark no <html>),
 * então o HTML pré-renderizado e o do navegador são idênticos (sem "piscar").
 */
function toggleTheme() {
  const root = document.documentElement;
  const dark = !root.classList.contains("dark");
  root.classList.toggle("dark", dark);
  document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0B0820" : "#F7F5FF");
  try { localStorage.setItem("laes-theme", dark ? "dark" : "light"); } catch { /* navegação privada */ }
}

export function ThemeToggle() {
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label="Alternar entre tema claro e escuro"
      title="Alternar tema"
      className="grid size-10 place-items-center rounded-lg border border-line text-muted transition-colors hover:border-line-strong hover:text-fg"
    >
      <Moon className="hidden size-[18px] dark:block" aria-hidden />
      <Sun className="size-[18px] dark:hidden" aria-hidden />
    </button>
  );
}
