import { useEffect, useRef } from "react";

/* =========================================================
   Fundo do hero: a Liga como um fluxo "vivo" que se transforma na logo.
   1. Fluxo: pessoas → LAES → frentes → resultados (cada caixa é um link).
   2. Montagem: as trilhas e os contornos das caixas viajam e desenham
      a logo da LAES (escudo, letras L-A-E-S e trilhas de circuito).
   3. Logo: os pontos continuam correndo, agora pelas trilhas da logo.
   4. Volta para o fluxo.
   - Canvas 2D, sem bibliotecas. Pausa fora da tela e com a aba oculta.
   - Mouse ou foco sobre uma caixa seguram o fluxo, para dar tempo de clicar.
   - "Reduzir movimento": desenha só o fluxo, parado.
   ========================================================= */

type Node = { id: string; label: string; x: number; y: number; kind: "client" | "edge" | "service" | "data"; href: string; desc: string };
type Edge = { from: string; to: string };
type Packet = { edge: number; t: number; speed: number; back: boolean };
type Pt = { x: number; y: number };
type Kind = "shield" | "letter" | "circuit";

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

/* ---------- A logo da LAES em linhas (coordenadas lidas da logo oficial, área 230–710 × 160–840) ---------- */
const LOGO: { kind: Kind; pts: [number, number][] }[] = [
  // contorno do escudo
  { kind: "shield", pts: [[240, 222], [700, 222]] },
  { kind: "shield", pts: [[240, 222], [240, 630]] },
  { kind: "shield", pts: [[700, 222], [700, 630]] },
  { kind: "shield", pts: [[240, 630], [255, 690], [300, 745], [370, 800], [470, 832]] },
  { kind: "shield", pts: [[700, 630], [685, 690], [640, 745], [570, 800], [470, 832]] },
  // letras L A E S
  { kind: "letter", pts: [[312, 282], [312, 372], [378, 372]] },
  { kind: "letter", pts: [[384, 372], [418, 282], [452, 372]] },
  { kind: "letter", pts: [[545, 282], [470, 282], [470, 372], [545, 372]] },
  { kind: "letter", pts: [[470, 327], [535, 327]] },
  { kind: "letter", pts: [[632, 284], [578, 284], [562, 298], [562, 314], [578, 327], [612, 327]] },
  { kind: "letter", pts: [[612, 327], [622, 327], [636, 341], [636, 357], [622, 372], [558, 372]] },
  // trilhas do circuito
  { kind: "circuit", pts: [[240, 505], [375, 505]] },
  { kind: "circuit", pts: [[240, 565], [372, 565], [410, 603], [456, 603]] },
  { kind: "circuit", pts: [[240, 645], [313, 645]] },
  { kind: "circuit", pts: [[700, 515], [632, 515], [590, 468], [542, 467]] },
  { kind: "circuit", pts: [[700, 570], [575, 570], [530, 524], [482, 522]] },
  { kind: "circuit", pts: [[700, 612], [542, 612], [480, 672], [417, 672]] },
  { kind: "circuit", pts: [[612, 745], [578, 745], [546, 710], [522, 710]] },
  { kind: "circuit", pts: [[378, 778], [378, 768], [405, 740], [423, 740]] },
];
const LOGO_PADS: [number, number][] = [[387, 505], [468, 605], [325, 645], [530, 467], [470, 522], [405, 672], [510, 710], [435, 740]];
const LOGO_CX = 470, LOGO_CY = 500, LOGO_H = 680;

// linha do tempo (ms)
const T_FLOW = 3000, T_IN = 1400, T_HOLD = 4500, T_OUT = 1400;
const T_CYCLE = T_FLOW + T_IN + T_HOLD + T_OUT;
const N = 40; // pontos por linha, para poder transformar uma forma na outra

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
    logoLine: dark ? "rgba(221,214,254,0.9)" : "rgba(46,42,122,0.9)",
    logoFill: dark ? "rgba(42,36,112,0.35)" : "rgba(46,42,122,0.07)",
    node: dark ? "rgba(18,14,46,0.9)" : "rgba(255,255,255,0.92)",
    nodeBorder: dark ? "rgba(196,181,253,0.2)" : "rgba(31,23,80,0.14)",
    pad: dark ? "rgba(196,181,253,0.45)" : "rgba(76,29,149,0.4)",
    bgPad: dark ? "#0B0820" : "#F7F5FF",
  };
}

/** Reamostra uma polilinha em n pontos igualmente espaçados. */
function resample(p: Pt[], n: number): Pt[] {
  const seg = [0];
  for (let i = 1; i < p.length; i++) seg.push(seg[i - 1] + Math.hypot(p[i].x - p[i - 1].x, p[i].y - p[i - 1].y));
  const len = seg[seg.length - 1] || 1;
  const out: Pt[] = [];
  let j = 1;
  for (let k = 0; k < n; k++) {
    const target = (k / (n - 1)) * len;
    while (j < seg.length - 1 && seg[j] < target) j++;
    const f = (target - seg[j - 1]) / (seg[j] - seg[j - 1] || 1);
    out.push({ x: p[j - 1].x + (p[j].x - p[j - 1].x) * f, y: p[j - 1].y + (p[j].y - p[j - 1].y) * f });
  }
  return out;
}
const centroid = (p: Pt[]) => p.reduce((a, q) => ({ x: a.x + q.x / p.length, y: a.y + q.y / p.length }), { x: 0, y: 0 });
const ease = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);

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

    let W = 0, H = 0, dpr = 1, wide = true;
    let colors = readColors();
    let box = { x: 0, y: 0, w: 0, h: 0 };
    let nodeW = 108, nh = 30, S = 0.6;
    const PAD = 7; // espaço entre o nó e a "bolinha" da trilha
    const pts = new Map<string, Pt>();
    const packets: Packet[] = [];
    const pointer = { x: -9999, y: -9999 };
    let raf = 0, running = false, visible = true, last = performance.now(), spawnAcc = 0;
    let clock = 0;          // posição na linha do tempo (ms)
    let hold = false;       // mouse/foco seguram o fluxo
    let linksOn = true;

    // formas: cada linha do fluxo (13 trilhas + 11 contornos de caixa) tem uma parte da logo como destino
    let flowLines: Pt[][] = [];   // [0..12] trilhas, [13..23] contornos das caixas
    let logoLines: Pt[][] = [];
    let logoKinds: Kind[] = [];
    let target: number[] = [];    // flowLines[i] → logoLines[target[i]]
    let pads: Pt[] = [];

    function logoPt(x: number, y: number): Pt {
      const cx = box.x + box.w / 2, cy = box.y + box.h / 2;
      return { x: cx + (x - LOGO_CX) * S, y: cy + (y - LOGO_CY) * S };
    }

    function trace(a: Pt, b: Pt, ha: number, hb: number): Pt[] {
      const ax = a.x + ha + PAD, bx = b.x - hb - PAD;
      const dy = b.y - a.y, sg = Math.sign(dy), span = bx - ax;
      const d = Math.min(Math.abs(dy) / 2, span * 0.3); // trechos em 45°, como na logo
      const s0 = ax + (span - 2 * d) / 2;
      return Math.abs(dy) < 0.5
        ? [{ x: ax, y: a.y }, { x: bx, y: b.y }]
        : [{ x: ax, y: a.y }, { x: s0, y: a.y }, { x: s0 + d, y: a.y + sg * d }, { x: s0 + d, y: b.y - sg * d }, { x: s0 + 2 * d, y: b.y }, { x: bx, y: b.y }];
    }

    function layout() {
      const r = canvas!.getBoundingClientRect();
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = r.width; H = r.height;
      canvas!.width = Math.round(W * dpr);
      canvas!.height = Math.round(H * dpr);
      ctx!.setTransform(dpr, 0, 0, dpr, 0, 0);
      wide = W >= 1024;
      // No desktop o diagrama ocupa a metade direita; no celular/tablet, a faixa de cima.
      box = wide
        ? { x: W * 0.5, y: Math.min(H * 0.1, 96), w: Math.min(W * 0.46, 760), h: Math.min(H * 0.58, 460) }
        : { x: W * 0.04, y: 28, w: W * 0.92, h: 220 };
      nodeW = Math.min(wide ? 116 : 104, box.w * 0.21);
      nh = wide ? 30 : 24;
      S = Math.min((box.h * 1.08) / LOGO_H, (box.w * 0.9) / 480);

      pts.clear();
      NODES.forEach((n, i) => {
        const p = { x: box.x + n.x * (box.w - nodeW) + nodeW / 2, y: box.y + n.y * box.h };
        pts.set(n.id, p);
        const a = links.current[i];
        if (a) Object.assign(a.style, { left: `${p.x - nodeW / 2}px`, top: `${p.y - nh / 2}px`, width: `${nodeW}px`, height: `${nh}px` });
      });

      // linhas do fluxo
      const traces = EDGES.map((e) => trace(pts.get(e.from)!, pts.get(e.to)!, nodeW / 2, nodeW / 2));
      const rects = NODES.map((n) => {
        const p = pts.get(n.id)!, x = p.x - nodeW / 2, y = p.y - nh / 2;
        return [{ x, y }, { x: x + nodeW, y }, { x: x + nodeW, y: y + nh }, { x, y: y + nh }, { x, y }];
      });
      flowLines = [...traces, ...rects].map((l) => resample(l, N));

      // linhas da logo
      logoLines = LOGO.map((l) => resample(l.pts.map(([x, y]) => logoPt(x, y)), N));
      logoKinds = LOGO.map((l) => l.kind);
      pads = LOGO_PADS.map(([x, y]) => logoPt(x, y));

      // cada linha do fluxo vai para a parte da logo mais próxima (no máximo 2 por parte),
      // então o movimento é curto e todas as partes da logo são desenhadas
      const fc = flowLines.map(centroid), lc = logoLines.map(centroid);
      const pairs: [number, number, number][] = [];
      fc.forEach((a, i) => lc.forEach((b, j) => pairs.push([Math.hypot(a.x - b.x, a.y - b.y), i, j])));
      pairs.sort((p, q) => p[0] - q[0]);
      target = new Array(flowLines.length).fill(-1);
      const used = new Array(logoLines.length).fill(0);
      // 1ª rodada: toda parte da logo recebe uma linha; 2ª: as linhas que sobraram
      for (const cap of [1, 2]) {
        for (const [, i, j] of pairs) if (target[i] < 0 && used[j] < cap) { target[i] = j; used[j]++; }
      }
      // linhas que voltam ao contrário viajam menos (ex.: trilha da direita para a esquerda)
      flowLines.forEach((l, i) => {
        const t = logoLines[target[i]];
        const dSame = Math.hypot(l[0].x - t[0].x, l[0].y - t[0].y);
        const dRev = Math.hypot(l[0].x - t[N - 1].x, l[0].y - t[N - 1].y);
        reversed[i] = dRev < dSame;
      });
    }
    const reversed: boolean[] = [];

    /** Ponto k da linha i no instante e (0 = fluxo, 1 = logo). */
    function morphPt(i: number, k: number, e: number): Pt {
      const a = flowLines[i][k];
      const t = logoLines[target[i]];
      const b = reversed[i] ? t[N - 1 - k] : t[k];
      return { x: a.x + (b.x - a.x) * e, y: a.y + (b.y - a.y) * e };
    }
    function morphAt(i: number, tt: number, e: number): Pt {
      const f = tt * (N - 1), k = Math.min(N - 2, Math.floor(f)), r = f - k;
      const p = morphPt(i, k, e), q = morphPt(i, k + 1, e);
      return { x: p.x + (q.x - p.x) * r, y: p.y + (q.y - p.y) * r };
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

    /** Quanto o fluxo já virou logo (0–1), conforme a linha do tempo. */
    function morphAmount() {
      if (reduce) return 0;
      const c = clock % T_CYCLE;
      if (c < T_FLOW) return 0;
      if (c < T_FLOW + T_IN) return ease((c - T_FLOW) / T_IN);
      if (c < T_FLOW + T_IN + T_HOLD) return 1;
      return 1 - ease((c - T_FLOW - T_IN - T_HOLD) / T_OUT);
    }

    function draw(time: number) {
      ctx!.clearRect(0, 0, W, H);
      const A = wide ? 1 : 0.9;
      const e = morphAmount();
      ctx!.lineJoin = "round";
      ctx!.lineCap = "round";

      // links só funcionam com o fluxo visível
      const want = e < 0.12;
      if (want !== linksOn) {
        linksOn = want;
        links.current.forEach((a) => { if (a) a.style.pointerEvents = want ? "" : "none"; });
      }

      // preenchimento suave do escudo quando a logo se forma
      if (e > 0.6) {
        ctx!.globalAlpha = ((e - 0.6) / 0.4) * A;
        ctx!.beginPath();
        const sh = [[240, 222], [700, 222], [700, 630], [685, 690], [640, 745], [570, 800], [470, 832], [370, 800], [300, 745], [255, 690], [240, 630]];
        sh.forEach(([x, y], k) => { const p = logoPt(x, y); k ? ctx!.lineTo(p.x, p.y) : ctx!.moveTo(p.x, p.y); });
        ctx!.closePath();
        ctx!.fillStyle = colors.logoFill;
        ctx!.fill();
      }

      // todas as linhas, no meio do caminho entre fluxo e logo
      for (let i = 0; i < flowLines.length; i++) {
        const isRect = i >= EDGES.length;
        const kind = logoKinds[target[i]];
        const wLogo = kind === "letter" ? 12 * S : kind === "shield" ? 7 * S : 5 * S;
        ctx!.lineWidth = Math.max(1, 1 + (Math.max(1.4, wLogo) - 1) * e);
        ctx!.beginPath();
        for (let k = 0; k < N; k++) { const p = morphPt(i, k, e); k ? ctx!.lineTo(p.x, p.y) : ctx!.moveTo(p.x, p.y); }
        // contornos das caixas só aparecem quando elas começam a se desfazer
        const base = isRect ? Math.min(1, e * 3) : 1;
        ctx!.globalAlpha = A * base * (1 - e);
        ctx!.strokeStyle = colors.line;
        ctx!.stroke();
        ctx!.globalAlpha = A * base * e;
        ctx!.strokeStyle = colors.logoLine;
        ctx!.stroke();
      }
      ctx!.lineWidth = 1;

      // bolinhas: nas pontas das trilhas (fluxo) e nos terminais do circuito (logo)
      ctx!.fillStyle = colors.bgPad;
      if (e < 1) {
        ctx!.globalAlpha = A * (1 - e) * (1 - e);
        ctx!.lineWidth = 1.4;
        ctx!.strokeStyle = colors.pad;
        for (let i = 0; i < EDGES.length; i++) {
          for (const k of [0, N - 1]) {
            const q = morphPt(i, k, e);
            ctx!.beginPath(); ctx!.arc(q.x, q.y, 3, 0, Math.PI * 2); ctx!.fill(); ctx!.stroke();
          }
        }
      }
      if (e > 0.5) {
        ctx!.globalAlpha = A * ((e - 0.5) / 0.5);
        ctx!.lineWidth = Math.max(1.4, 5 * S);
        ctx!.strokeStyle = colors.logoLine;
        for (const p of pads) {
          ctx!.beginPath(); ctx!.arc(p.x, p.y, Math.max(3, 11 * S), 0, Math.PI * 2); ctx!.fill(); ctx!.stroke();
        }
        // "LIGA ACADÊMICA" acima do escudo, como na logo
        const top = logoPt(LOGO_CX, 180);
        ctx!.fillStyle = colors.logoLine;
        ctx!.textAlign = "center";
        ctx!.textBaseline = "middle";
        ctx!.font = `500 ${Math.max(8, Math.round(30 * S))}px "Geist Variable", system-ui, sans-serif`;
        ctx!.fillText("L I G A   A C A D Ê M I C A", top.x, top.y);
        ctx!.textAlign = "start";
      }
      ctx!.lineWidth = 1;

      // pacotes com rastro: correm pelas trilhas e continuam correndo enquanto elas viram a logo
      for (const p of packets) {
        const col = p.back ? colors.accent2 : colors.accent;
        const head = p.back ? 1 - p.t : p.t;
        for (let k = 0; k < 7; k++) {
          const tt = p.back ? Math.min(1, head + k * 0.018) : Math.max(0, head - k * 0.018);
          const q = morphAt(p.edge, tt, e);
          ctx!.globalAlpha = A * (1 - k / 7) * 0.9;
          ctx!.fillStyle = col;
          ctx!.beginPath();
          ctx!.arc(q.x, q.y, k === 0 ? 2.4 : 1.6, 0, Math.PI * 2);
          ctx!.fill();
        }
      }

      // caixas do fluxo, que somem enquanto a logo se forma
      const nodeA = A * Math.max(0, 1 - e * 2.2);
      if (nodeA > 0.01) {
        ctx!.font = `${wide ? 12 : nodeW < 84 ? 9 : 10}px "Geist Mono Variable", ui-monospace, monospace`;
        ctx!.textBaseline = "middle";
        for (const n of NODES) {
          const p = pts.get(n.id)!;
          const near = e < 0.05 ? Math.max(0, 1 - Math.hypot(pointer.x - p.x, pointer.y - p.y) / 160) : 0;
          const x = p.x - nodeW / 2, y = p.y - nh / 2;
          ctx!.globalAlpha = nodeA;
          ctx!.fillStyle = colors.node;
          roundRect(x, y, nodeW, nh, 8);
          ctx!.fill();
          ctx!.lineWidth = 1;
          ctx!.strokeStyle = near > 0.05 ? colors.accent : colors.nodeBorder;
          ctx!.globalAlpha = nodeA * (near > 0.05 ? 0.4 + near * 0.6 : 1);
          ctx!.stroke();
          const pulse = reduce ? 1 : 0.6 + 0.4 * Math.sin(time / 600 + p.x);
          ctx!.fillStyle = n.kind === "data" ? colors.accent2 : colors.accent;
          ctx!.globalAlpha = nodeA * pulse;
          ctx!.beginPath();
          ctx!.arc(x + 12, p.y, 3, 0, Math.PI * 2);
          ctx!.fill();
          ctx!.globalAlpha = nodeA;
          ctx!.fillStyle = near > 0.05 ? colors.fg : colors.muted;
          ctx!.fillText(n.label, x + 22, p.y + 0.5, nodeW - 28);
        }
      }
      ctx!.globalAlpha = 1;
    }

    function frame(now: number) {
      const dt = Math.min((now - last) / 1000, 0.05);
      last = now;
      // segurar: com o mouse ou o foco no diagrama, o relógio para no fluxo
      const c = clock % T_CYCLE;
      if (!(hold && c < T_FLOW)) clock += dt * 1000;
      if (hold && c >= T_FLOW && c < T_FLOW + T_IN + T_HOLD) {
        // se a logo estava se formando, volta direto para o fluxo
        clock = Math.floor(clock / T_CYCLE) * T_CYCLE + T_FLOW + T_IN + T_HOLD + T_OUT * (1 - morphAmount());
      }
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
    const io = new IntersectionObserver(([en]) => { visible = en.isIntersecting; visible ? start() : stop(); });
    io.observe(canvas);
    const onVis = () => (document.hidden ? stop() : start());
    document.addEventListener("visibilitychange", onVis);
    const mo = new MutationObserver(() => { colors = readColors(); if (reduce || !running) draw(performance.now()); });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

    // segura o fluxo só com o mouse em cima de uma caixa (para dar tempo de clicar)
    const inBox = (x: number, y: number) =>
      NODES.some((n) => { const p = pts.get(n.id)!; return Math.abs(x - p.x) < nodeW / 2 + 8 && Math.abs(y - p.y) < nh / 2 + 8; });
    const host = canvas.parentElement!;
    let focused = false;
    const onMove = (e: PointerEvent) => {
      const r = canvas.getBoundingClientRect();
      pointer.x = e.clientX - r.left;
      pointer.y = e.clientY - r.top;
      hold = focused || inBox(pointer.x, pointer.y);
      if (reduce) draw(0);
    };
    const onLeave = () => { pointer.x = pointer.y = -9999; hold = focused; if (reduce) draw(0); };
    host.addEventListener("pointermove", onMove);
    host.addEventListener("pointerleave", onLeave);
    // foco pelo teclado acende o nó e segura o fluxo
    const onFocus = (i: number) => () => {
      focused = true; hold = true;
      const p = pts.get(NODES[i].id)!; pointer.x = p.x; pointer.y = p.y;
      if (!running) draw(performance.now());
    };
    const onBlur = () => { focused = false; onLeave(); };
    const focusers = links.current.map((a, i) => { const f = onFocus(i); a?.addEventListener("focus", f); a?.addEventListener("blur", onBlur); return f; });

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
      links.current.forEach((a, i) => { a?.removeEventListener("focus", focusers[i]); a?.removeEventListener("blur", onBlur); });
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
