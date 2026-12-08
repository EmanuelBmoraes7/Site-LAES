import { useEffect, useRef } from "react";

/* =========================================================
   Fundo do hero: a Liga desenhada como um diagrama de arquitetura "vivo".
   Nós = pessoas, frentes e resultados; os pontos que correm nas
   arestas são "requisições" (violeta) e "respostas" (ciano).
   - Canvas 2D, sem bibliotecas.
   - Pausa fora da tela e com a aba oculta.
   - "Reduzir movimento": desenha o diagrama parado.
   ========================================================= */

type Node = { id: string; label: string; x: number; y: number; kind: "client" | "edge" | "service" | "data" };
type Edge = { from: string; to: string };
type Packet = { edge: number; t: number; speed: number; back: boolean };

// A Liga como uma arquitetura: pessoas entram, a LAES conecta, e saem portfólio, comunidade e carreira.
const NODES: Node[] = [
  { id: "est", label: "estudantes", x: 0, y: 0.16, kind: "client" },
  { id: "prof", label: "professores", x: 0, y: 0.5, kind: "client" },
  { id: "emp", label: "empresas", x: 0, y: 0.84, kind: "client" },
  { id: "laes", label: "laes.core", x: 0.333, y: 0.5, kind: "edge" },
  { id: "estudos", label: "estudos", x: 0.666, y: 0.12, kind: "service" },
  { id: "projetos", label: "projetos", x: 0.666, y: 0.38, kind: "service" },
  { id: "eventos", label: "eventos", x: 0.666, y: 0.64, kind: "service" },
  { id: "hack", label: "hackathons", x: 0.666, y: 0.9, kind: "service" },
  { id: "port", label: "portfólio", x: 1, y: 0.22, kind: "data" },
  { id: "com", label: "comunidade", x: 1, y: 0.54, kind: "data" },
  { id: "car", label: "carreira", x: 1, y: 0.86, kind: "data" },
];

const EDGES: Edge[] = [
  { from: "est", to: "laes" }, { from: "prof", to: "laes" }, { from: "emp", to: "laes" },
  { from: "laes", to: "estudos" }, { from: "laes", to: "projetos" }, { from: "laes", to: "eventos" }, { from: "laes", to: "hack" },
  { from: "estudos", to: "port" }, { from: "projetos", to: "port" }, { from: "projetos", to: "com" },
  { from: "eventos", to: "com" }, { from: "eventos", to: "car" }, { from: "hack", to: "car" },
];

function readColors() {
  const css = getComputedStyle(document.documentElement);
  const get = (n: string, f: string) => css.getPropertyValue(n).trim() || f;
  const dark = document.documentElement.classList.contains("dark");
  return {
    accent: get("--accent", "#a78bfa"),
    accent2: get("--accent-2", "#22d3ee"),
    fg: get("--fg", "#f5f5f7"),
    muted: get("--faint", "#938bb9"),
    line: dark ? "rgba(196,181,253,0.14)" : "rgba(31,23,80,0.12)",
    node: dark ? "rgba(18,14,46,0.9)" : "rgba(255,255,255,0.92)",
    nodeBorder: dark ? "rgba(196,181,253,0.2)" : "rgba(31,23,80,0.14)",
  };
}

export function ArchitectureCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    let W = 0, H = 0, dpr = 1;
    let colors = readColors();
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let nodeW = 108;
    const pts = new Map<string, { x: number; y: number }>();
    const packets: Packet[] = [];
    const pointer = { x: -9999, y: -9999 };
    let raf = 0, running = false, visible = true, last = performance.now(), spawnAcc = 0;

    function layout() {
      const r = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      const wide = W >= 1024;
      // No desktop o diagrama ocupa a metade direita; no celular/tablet, a faixa de cima.
      box = wide
        ? { x: W * 0.5, y: Math.min(H * 0.1, 96), w: Math.min(W * 0.46, 760), h: Math.min(H * 0.58, 460) }
        : { x: W * 0.04, y: 28, w: W * 0.92, h: 220 };
      // a largura do nó acompanha a área: 4 colunas sempre cabem sem se sobrepor
      nodeW = Math.min(wide ? 116 : 104, box.w * 0.21);
      pts.clear();
      for (const n of NODES) {
        pts.set(n.id, { x: box.x + n.x * (box.w - nodeW) + nodeW / 2, y: box.y + n.y * box.h });
      }
    }

    function curve(a: { x: number; y: number }, b: { x: number; y: number }) {
      const ax = a.x + nodeW / 2, bx = b.x - nodeW / 2;
      const mid = (ax + bx) / 2;
      return { ax, ay: a.y, c1x: mid, c1y: a.y, c2x: mid, c2y: b.y, bx, by: b.y };
    }
    function pointOn(c: ReturnType<typeof curve>, t: number) {
      const u = 1 - t;
      return {
        x: u * u * u * c.ax + 3 * u * u * t * c.c1x + 3 * u * t * t * c.c2x + t * t * t * c.bx,
        y: u * u * u * c.ay + 3 * u * u * t * c.c1y + 3 * u * t * t * c.c2y + t * t * t * c.by,
      };
    }

    function spawn() {
      // pontos violeta seguem o caminho; os ciano voltam (respostas)
      const edge = Math.floor(Math.random() * EDGES.length);
      packets.push({ edge, t: 0, speed: 0.35 + Math.random() * 0.45, back: Math.random() < 0.3 });
      if (packets.length > 60) packets.shift();
    }

    function roundRect(x: number, y: number, w: number, h: number, r: number) {
      ctx!.beginPath();
      ctx!.moveTo(x + r, y);
      ctx!.arcTo(x + w, y, x + w, y + h, r);
      ctx!.arcTo(x + w, y + h, x, y + h, r);
      ctx!.arcTo(x, y + h, x, y, r);
      ctx!.arcTo(x, y, x + w, y, r);
      ctx!.closePath();
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, W, H);
      const wide = W >= 1024;
      const A = wide ? 1 : 0.9;
      ctx!.globalAlpha = A;

      // arestas
      ctx!.lineWidth = 1;
      ctx!.strokeStyle = colors.line;
      for (const e of EDGES) {
        const c = curve(pts.get(e.from)!, pts.get(e.to)!);
        ctx!.beginPath();
        ctx!.moveTo(c.ax, c.ay);
        ctx!.bezierCurveTo(c.c1x, c.c1y, c.c2x, c.c2y, c.bx, c.by);
        ctx!.stroke();
      }

      // pacotes com rastro
      for (const p of packets) {
        const e = EDGES[p.edge];
        const c = curve(pts.get(e.from)!, pts.get(e.to)!);
        const col = p.back ? colors.accent2 : colors.accent;
        const head = p.back ? 1 - p.t : p.t;
        for (let k = 0; k < 7; k++) {
          const tt = p.back ? Math.min(1, head + k * 0.018) : Math.max(0, head - k * 0.018);
          const q = pointOn(c, tt);
          ctx!.globalAlpha = (A) * (1 - k / 7) * 0.9;
          ctx!.fillStyle = col;
          ctx!.beginPath();
          ctx!.arc(q.x, q.y, k === 0 ? 2.4 : 1.6, 0, Math.PI * 2);
          ctx!.fill();
        }
      }
      ctx!.globalAlpha = A;

      // nós
      const nh = wide ? 30 : 24;
      ctx!.font = `${wide ? 12 : nodeW < 84 ? 9 : 10}px "Geist Mono Variable", ui-monospace, monospace`;
      ctx!.textBaseline = "middle";
      for (const n of NODES) {
        const p = pts.get(n.id)!;
        const d = Math.hypot(pointer.x - p.x, pointer.y - p.y);
        const near = Math.max(0, 1 - d / 160);
        const x = p.x - nodeW / 2, y = p.y - nh / 2;
        ctx!.fillStyle = colors.node;
        roundRect(x, y, nodeW, nh, 8);
        ctx!.fill();
        ctx!.lineWidth = 1;
        ctx!.strokeStyle = near > 0.05 ? colors.accent : colors.nodeBorder;
        ctx!.globalAlpha = (A) * (near > 0.05 ? 0.4 + near * 0.6 : 1);
        ctx!.stroke();
        ctx!.globalAlpha = A;
        // indicador de "serviço saudável" pulsando
        const pulse = reduce ? 1 : 0.6 + 0.4 * Math.sin(time / 600 + p.x);
        ctx!.fillStyle = n.kind === "data" ? colors.accent2 : colors.accent;
        ctx!.globalAlpha = (A) * pulse;
        ctx!.beginPath();
        ctx!.arc(x + 12, p.y, 3, 0, Math.PI * 2);
        ctx!.fill();
        ctx!.globalAlpha = A;
        ctx!.fillStyle = near > 0.05 ? colors.fg : colors.muted;
        ctx!.fillText(n.label, x + 22, p.y + 0.5, nodeW - 28);
      }
      ctx!.globalAlpha = 1;
    }

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      spawnAcc += dt;
      while (spawnAcc > 0.22) { spawn(); spawnAcc -= 0.22; }
      for (let i = packets.length - 1; i >= 0; i--) {
        packets[i].t += dt * packets[i].speed;
        if (packets[i].t >= 1) packets.splice(i, 1);
      }
      draw(now);
      if (running) raf = requestAnimationFrame(frame);
    }

    function start() {
      if (running || reduce || !visible || document.hidden) return;
      running = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
    }
    function stop() { running = false; cancelAnimationFrame(raf); }

    layout();
    if (reduce) {
      // estado parado, mas com alguns pacotes no caminho para dar a ideia do fluxo
      for (let i = 0; i < EDGES.length; i++) packets.push({ edge: i, t: 0.35 + (i % 3) * 0.2, speed: 0, back: i % 4 === 0 });
      draw(0);
    }

    const ro = new ResizeObserver(() => { layout(); if (reduce || !running) draw(performance.now()); });
    ro.observe(canvas);
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? start() : stop(); });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const mo = new MutationObserver(() => { colors = readColors(); if (reduce) draw(0); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    const host = canvas.parentElement!;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      if (reduce) draw(0);
    };
    const onLeave = () => { pointer.x = pointer.y = -9999; if (reduce) draw(0); };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);

    // a fonte mono pode chegar depois do primeiro desenho
    document.fonts?.ready.then(() => draw(performance.now()));
    // desenha parado já; a animação só começa quando o navegador estiver ocioso,
    // para não disputar a CPU com o carregamento da página
    draw(performance.now());
    const w = window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number };
    if (w.requestIdleCallback) w.requestIdleCallback(() => start(), { timeout: 2500 });
    else setTimeout(start, 1200);

    return () => {
      stop(); ro.disconnect(); io.disconnect(); mo.disconnect();
      document.removeEventListener("visibilitychange", onVis);
      host.removeEventListener("pointermove", onMove);
      host.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return <canvas ref={ref} className={className} aria-hidden />;
}
