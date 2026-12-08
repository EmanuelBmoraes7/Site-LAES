import { useEffect, useRef } from "react";

/* =========================================================
   Fundo do hero: a Liga desenhada como um diagrama de arquitetura "vivo".
   Nós = pessoas, frentes e resultados; os pontos que correm nas
   arestas são "requisições" (violeta) e "respostas" (ciano).
   - Canvas 2D, sem bibliotecas.
   - Pausa fora da tela e com a aba oculta.
   - "Reduzir movimento": desenha o diagrama parado.
   ========================================================= */

type Node = { id: string; label: string; x: number; y: number; kind: "client" | "edge" | "service" | "data"; href: string; desc: string };
type Edge = { from: string; to: string };
type Packet = { edge: number; t: number; speed: number; back: boolean };

// A Liga como uma arquitetura: pessoas entram, a LAES conecta, e saem portfólio, comunidade e carreira.
const NODES: Node[] = [
  { id: "est", label: "estudantes", x: 0, y: 0.16, kind: "client", href: "processo-seletivo.html", desc: "Estudantes: como entrar na Liga" },
  { id: "prof", label: "professores", x: 0, y: 0.5, kind: "client", href: "diretoria.html", desc: "Professores: diretoria e tutoria da Liga" },
  { id: "emp", label: "empresas", x: 0, y: 0.84, kind: "client", href: "parceiros.html", desc: "Empresas: parceiros e apoiadores" },
  { id: "laes", label: "laes.core", x: 0.333, y: 0.5, kind: "edge", href: "sobre.html", desc: "LAES: sobre a Liga" },
  { id: "estudos", label: "estudos", x: 0.666, y: 0.12, kind: "service", href: "eventos.html?q=Workshops", desc: "Estudos: workshops, oficinas e palestras" },
  { id: "projetos", label: "projetos", x: 0.666, y: 0.38, kind: "service", href: "projetos.html", desc: "Projetos da Liga" },
  { id: "eventos", label: "eventos", x: 0.666, y: 0.64, kind: "service", href: "eventos.html?periodo=todos", desc: "Eventos e agenda" },
  { id: "hack", label: "workshops", x: 0.666, y: 0.9, kind: "service", href: "eventos.html?q=Workshops", desc: "Workshops: inscrição" },
  { id: "port", label: "portfólio", x: 1, y: 0.22, kind: "data", href: "projetos.html", desc: "Portfólio: projetos concluídos" },
  { id: "com", label: "comunidade", x: 1, y: 0.54, kind: "data", href: "noticias.html", desc: "Comunidade: notícias da Liga" },
  { id: "car", label: "carreira", x: 1, y: 0.86, kind: "data", href: "processo-seletivo.html", desc: "Carreira: processo seletivo" },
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
    pad: dark ? "rgba(196,181,253,0.45)" : "rgba(76,29,149,0.4)",
    bgPad: dark ? "#0B0820" : "#F7F5FF",
    // escudo no azul-arroxeado da logo
    shield: dark ? "#2A2470" : "#2E2A7A",
    shieldBorder: dark ? "rgba(196,181,253,0.55)" : "rgba(46,42,122,0.9)",
    shieldText: "#F5F3FF",
  };
}

export function ArchitectureCanvas({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);
  // um link de verdade sobre cada nó: clique, teclado (Tab) e leitor de tela
  const links = useRef<(HTMLAnchorElement | null)[]>([]);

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
    let coreW = 84, coreH = 96; // escudo central (formato da logo)
    const PAD = 7; // espaço entre o nó e a "bolinha" da trilha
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
      const nh = wide ? 30 : 24;
      coreW = Math.min(wide ? 92 : 64, box.w * 0.17);
      coreH = coreW * 1.16;
      NODES.forEach((n, i) => {
        const p = { x: box.x + n.x * (box.w - nodeW) + nodeW / 2, y: box.y + n.y * box.h };
        pts.set(n.id, p);
        const w = n.id === "laes" ? coreW : nodeW, h = n.id === "laes" ? coreH : nh;
        const a = links.current[i];
        if (a) Object.assign(a.style, { left: `${p.x - w / 2}px`, top: `${p.y - h / 2}px`, width: `${w}px`, height: `${h}px` });
      });
      traces = EDGES.map((e) => trace(e.from, e.to));
    }

    /* Contorno do escudo da logo: topo reto, laterais retas e ponta embaixo. */
    function shieldPath(cx: number, cy: number, w: number, h: number) {
      const x = cx - w / 2, y = cy - h / 2, r = w * 0.08;
      ctx!.beginPath();
      ctx!.moveTo(x + r, y);
      ctx!.lineTo(x + w - r, y);
      ctx!.quadraticCurveTo(x + w, y, x + w, y + r);
      ctx!.lineTo(x + w, y + h * 0.56);
      ctx!.quadraticCurveTo(x + w, y + h * 0.86, cx, y + h);
      ctx!.quadraticCurveTo(x, y + h * 0.86, x, y + h * 0.56);
      ctx!.lineTo(x, y + r);
      ctx!.quadraticCurveTo(x, y, x + r, y);
      ctx!.closePath();
    }

    /* Trilha de circuito, como na logo: reta → 45° → (vertical) → 45° → reta. */
    type Pt = { x: number; y: number };
    type Trace = { pts: Pt[]; seg: number[]; len: number };
    function halfW(id: string) { return id === "laes" ? coreW / 2 : nodeW / 2; }
    function trace(fromId: string, toId: string): Trace {
      const a = pts.get(fromId)!, b = pts.get(toId)!;
      const ax = a.x + halfW(fromId) + PAD, bx = b.x - halfW(toId) - PAD;
      const dy = b.y - a.y, sg = Math.sign(dy), span = bx - ax;
      const d = Math.min(Math.abs(dy) / 2, span * 0.3); // tamanho de cada trecho em 45°
      const s0 = ax + (span - 2 * d) / 2;
      const p: Pt[] = Math.abs(dy) < 0.5
        ? [{ x: ax, y: a.y }, { x: bx, y: b.y }]
        : [{ x: ax, y: a.y }, { x: s0, y: a.y }, { x: s0 + d, y: a.y + sg * d }, { x: s0 + d, y: b.y - sg * d }, { x: s0 + 2 * d, y: b.y }, { x: bx, y: b.y }];
      const seg = [0];
      for (let i = 1; i < p.length; i++) seg.push(seg[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
      return { pts: p, seg, len: seg[seg.length - 1] };
    }
    function pointOn(c: Trace, t: number): Pt {
      const target = t * c.len;
      let i = 1;
      while (i < c.seg.length - 1 && c.seg[i] < target) i++;
      const k = (target - c.seg[i - 1]) / (c.seg[i] - c.seg[i - 1] || 1);
      return { x: c.pts[i - 1].x + (c.pts[i].x - c.pts[i - 1].x) * k, y: c.pts[i - 1].y + (c.pts[i].y - c.pts[i - 1].y) * k };
    }
    let traces: Trace[] = [];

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
      ctx!.lineJoin = "round";
      for (const c of traces) {
        ctx!.beginPath();
        ctx!.moveTo(c.pts[0].x, c.pts[0].y);
        for (const q of c.pts.slice(1)) ctx!.lineTo(q.x, q.y);
        ctx!.stroke();
      }
      // "bolinhas" vazadas nas pontas das trilhas, como na logo
      ctx!.lineWidth = 1.4;
      ctx!.strokeStyle = colors.pad;
      ctx!.fillStyle = colors.bgPad;
      for (const c of traces) {
        for (const q of [c.pts[0], c.pts[c.pts.length - 1]]) {
          ctx!.beginPath();
          ctx!.arc(q.x, q.y, 3, 0, Math.PI * 2);
          ctx!.fill();
          ctx!.stroke();
        }
      }
      ctx!.lineWidth = 1;

      // pacotes com rastro
      for (const p of packets) {
        const c = traces[p.edge];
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
        if (n.id === "laes") {
          // escudo da LAES no centro do fluxo
          shieldPath(p.x, p.y, coreW, coreH);
          ctx!.fillStyle = colors.shield;
          ctx!.fill();
          ctx!.lineWidth = 1.5;
          ctx!.strokeStyle = near > 0.05 ? colors.accent : colors.shieldBorder;
          ctx!.stroke();
          ctx!.lineWidth = 1;
          ctx!.fillStyle = colors.shieldText;
          ctx!.textAlign = "center";
          ctx!.font = `600 ${Math.round(coreW * 0.24)}px "Geist Variable", system-ui, sans-serif`;
          ctx!.fillText("LAES", p.x, p.y - coreH * 0.14);
          ctx!.font = `${Math.max(7, Math.round(coreW * 0.1))}px "Geist Mono Variable", ui-monospace, monospace`;
          ctx!.globalAlpha = A * 0.75;
          ctx!.fillText("liga", p.x, p.y - coreH * 0.34);
          ctx!.globalAlpha = A;
          // mini trilhas dentro do escudo, como o circuito da logo
          ctx!.strokeStyle = colors.shieldText;
          ctx!.globalAlpha = A * 0.55;
          for (const [dx, dy, len] of [[-0.3, 0.06, 0.34], [0.3, 0.14, -0.34], [-0.3, 0.22, 0.24]] as const) {
            const y0 = p.y + coreH * dy, x0 = p.x + coreW * dx;
            ctx!.beginPath(); ctx!.moveTo(x0, y0); ctx!.lineTo(x0 + coreW * len, y0); ctx!.stroke();
            ctx!.beginPath(); ctx!.arc(x0 + coreW * len + Math.sign(len) * 2.2, y0, 2.2, 0, Math.PI * 2); ctx!.stroke();
          }
          ctx!.globalAlpha = A;
          ctx!.textAlign = "start";
          ctx!.font = `${wide ? 12 : nodeW < 84 ? 9 : 10}px "Geist Mono Variable", ui-monospace, monospace`;
          continue;
        }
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
    // foco pelo teclado acende o nó como o hover
    const onFocus = (i: number) => () => { const p = pts.get(NODES[i].id)!; pointer.x = p.x; pointer.y = p.y; draw(performance.now()); };
    const focusers = links.current.map((a, i) => { const f = onFocus(i); a?.addEventListener("focus", f); a?.addEventListener("blur", onLeave); return f; });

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
      links.current.forEach((a, i) => { a?.removeEventListener("focus", focusers[i]); a?.removeEventListener("blur", onLeave); });
    };
  }, []);

  return (
    <>
      <canvas ref={ref} className={className} aria-hidden />
      <nav aria-label="Mapa da Liga" className="pointer-events-none absolute inset-0 z-10">
        {NODES.map((n, i) => (
          <a
            key={n.id}
            ref={(el) => { links.current[i] = el; }}
            href={n.href}
            aria-label={n.desc}
            title={n.desc}
            className="pointer-events-auto absolute rounded-lg outline-none focus-visible:ring-2 focus-visible:ring-accent"
            style={{ left: -9999, top: 0 }}
          />
        ))}
      </nav>
    </>
  );
}
