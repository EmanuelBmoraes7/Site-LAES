import { resolve } from "node:path";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import tailwindcss from "@tailwindcss/vite";

// Site multipágina: cada .html é uma página (título e descrição próprios).
// base "./" = caminhos relativos, funciona em qualquer domínio ou subpasta.
export default defineConfig({
  base: "./",
  plugins: [react(), tailwindcss()],
  build: {
    // imagens até 64 KB (logo e máscara do escudo) vão embutidas no código como data:,
    // então aparecem em qualquer hospedagem, inclusive em visualizadores que bloqueiam arquivos de imagem
    // (só PNG: as fontes continuam como arquivos, para o navegador baixar apenas o alfabeto latino)
    assetsInlineLimit: (file: string, content: Buffer) => (file.endsWith(".png") ? content.length <= 64 * 1024 : undefined),
    chunkSizeWarningLimit: 800, // three.js (~680 kB) só carrega na página inicial, sob demanda
    rollupOptions: {
      input: {
        "index": resolve(__dirname, "index.html"),
        "sobre": resolve(__dirname, "sobre.html"),
        "diretoria": resolve(__dirname, "diretoria.html"),
        "projetos": resolve(__dirname, "projetos.html"),
        "eventos": resolve(__dirname, "eventos.html"),
        "noticias": resolve(__dirname, "noticias.html"),
        "processo-seletivo": resolve(__dirname, "processo-seletivo.html"),
        "parceiros": resolve(__dirname, "parceiros.html"),
        "contato": resolve(__dirname, "contato.html"),
        "404": resolve(__dirname, "404.html"),
      },
    },
  },
});
