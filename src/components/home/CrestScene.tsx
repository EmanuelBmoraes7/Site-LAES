import { useEffect, useRef, useState } from "react";
import { Pause, Play } from "lucide-react";
import { cn } from "../../lib/utils";
import crestMaskUrl from "../../assets/crest-mask.png";
import logoUrl from "../../assets/logo-laes-512.png";
import { FRAG, VERT, loadImage, rand, shapeCrest, shapeHelix, shapeLattice, shapeScatter, shapeSphere, shapeText } from "./shapes";

/* =========================================================
   Escudo da LAES em partículas 3D (Three.js + shader próprio).
   As partículas se transformam: Escudo → Comunidade (esfera)
   → Código (dupla hélice) → Arquitetura (treliça) → Escudo…
   - Three.js é baixado à parte, só quando o hero aparece.
   - Sem WebGL ou com "reduzir movimento": mostra a logo parada.
   ========================================================= */

const SHAPES = [
  { key: "escudo", label: "Escudo" },
  { key: "comunidade", label: "Comunidade" },
  { key: "codigo", label: "Código" },
  { key: "arquitetura", label: "Arquitetura" },
] as const;

const AUTO_MS = 5600;
const MORPH_MS = 1900;

type Api = { morphTo: (i: number) => void; setPaused: (p: boolean) => void; dispose: () => void };

function hasWebGL() {
  try {
    const c = document.createElement("canvas");
    return !!(c.getContext("webgl2") || c.getContext("webgl"));
  } catch { return false; }
}

export function CrestScene({ className }: { className?: string }) {
  const stageRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const api = useRef<Api | null>(null);
  const [mode, setMode] = useState<"loading" | "3d" | "static">("loading");
  const [current, setCurrent] = useState(0);
  const [paused, setPaused] = useState(false);

  useEffect(() => {
    const stage = stageRef.current!;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !hasWebGL()) { setMode("static"); return; }

    let cancelled = false;
    const io = new IntersectionObserver((entries) => {
      if (!entries.some((e) => e.isIntersecting)) return;
      io.disconnect();
      import("three")
        .then((THREE) => start(THREE))
        .catch(() => !cancelled && setMode("static"));
    }, { rootMargin: "200px" });
    io.observe(stage);

    async function start(THREE: typeof import("three")) {
      try {
        const canvas = canvasRef.current!;
        const small = Math.min(window.innerWidth, window.innerHeight) < 700;
        const N = small ? 4500 : 8500;

        const crest = await loadImage(crestMaskUrl).catch(() => null);
        if (cancelled) return;
        const shapes = [
          crest ? shapeCrest(N, rand(7), crest) : shapeText(N, rand(7)),
          shapeSphere(N, rand(11)),
          shapeHelix(N, rand(13)),
          shapeLattice(N, rand(17)),
        ];

        const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: true, powerPreference: "high-performance" });
        renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
        renderer.setClearColor(0x000000, 0);
        const scene = new THREE.Scene();
        const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
        camera.position.set(0, 0, 12);

        const geo = new THREE.BufferGeometry();
        const from = shapeScatter(N, rand(3));
        const rnd = new Float32Array(N);
        const r = rand(5);
        for (let i = 0; i < N; i++) rnd[i] = r();
        geo.setAttribute("position", new THREE.BufferAttribute(shapes[0].slice(), 3));
        geo.setAttribute("aFrom", new THREE.BufferAttribute(from, 3));
        geo.setAttribute("aTo", new THREE.BufferAttribute(shapes[0].slice(), 3));
        geo.setAttribute("aRand", new THREE.BufferAttribute(rnd, 1));
        geo.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 12);

        const uniforms = {
          uProgress: { value: 0 },
          uTime: { value: 0 },
          uSize: { value: small ? 2.3 : 2.0 },
          uPixelRatio: { value: renderer.getPixelRatio() },
          uPointer: { value: new THREE.Vector3(99, 99, 0) },
          uPointerStrength: { value: 0 },
          uColorA: { value: new THREE.Color() },
          uColorB: { value: new THREE.Color() },
          uOpacity: { value: 1 },
        };
        const mat = new THREE.ShaderMaterial({ vertexShader: VERT, fragmentShader: FRAG, uniforms, transparent: true, depthWrite: false });
        const group = new THREE.Group();
        group.position.y = -0.2;
        group.add(new THREE.Points(geo, mat));
        scene.add(group);

        const dustN = small ? 200 : 380;
        const dustGeo = new THREE.BufferGeometry();
        dustGeo.setAttribute("position", new THREE.BufferAttribute(shapeScatter(dustN, rand(23)).map((v) => v * 1.6), 3));
        const dustMat = new THREE.PointsMaterial({ size: 0.035, transparent: true, opacity: 0.5, depthWrite: false });
        const dust = new THREE.Points(dustGeo, dustMat);
        scene.add(dust);

        const applyTheme = () => {
          const css = getComputedStyle(document.documentElement);
          const light = !document.documentElement.classList.contains("dark");
          uniforms.uColorA.value.set(css.getPropertyValue("--accent").trim() || "#a78bfa");
          uniforms.uColorB.value.set(css.getPropertyValue("--accent-2").trim() || "#22d3ee");
          mat.blending = light ? THREE.NormalBlending : THREE.AdditiveBlending;
          uniforms.uOpacity.value = light ? 0.95 : 0.85;
          mat.needsUpdate = true;
          dustMat.color.set(css.getPropertyValue("--faint").trim() || "#938bb9");
        };
        applyTheme();
        const mo = new MutationObserver(applyTheme);
        mo.observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });

        const resize = () => {
          const w = Math.max(1, canvas.clientWidth), h = Math.max(1, canvas.clientHeight);
          renderer.setSize(w, h, false);
          camera.aspect = w / h;
          const tanHalf = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
          camera.position.z = Math.max(11, 9.6 / (2 * tanHalf * camera.aspect), 7.4 / (2 * tanHalf));
          camera.updateProjectionMatrix();
        };
        resize();
        const ro = new ResizeObserver(resize);
        ro.observe(canvas);

        // ponteiro: inclina a cena e afasta as partículas
        const ndc = new THREE.Vector2();
        const target = { x: 0, y: 0 };
        const ray = new THREE.Raycaster();
        const plane = new THREE.Plane(new THREE.Vector3(0, 0, 1), 0);
        const hit = new THREE.Vector3();
        let inside = false;
        const onMove = (e: PointerEvent) => {
          const rect = canvas.getBoundingClientRect();
          ndc.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
          ndc.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
          target.x = ndc.x; target.y = ndc.y;
          ray.setFromCamera(ndc, camera);
          if (ray.ray.intersectPlane(plane, hit)) uniforms.uPointer.value.copy(hit);
          inside = true;
        };
        const onLeave = () => { inside = false; target.x = 0; target.y = 0; };
        const onUp = (e: PointerEvent) => { if (e.pointerType !== "mouse") inside = false; };
        canvas.addEventListener("pointermove", onMove);
        canvas.addEventListener("pointerdown", onMove);
        canvas.addEventListener("pointerleave", onLeave);
        canvas.addEventListener("pointerup", onUp);

        let cur = 0, morphStart = performance.now(), lastSwitch = morphStart, spin = 0, time = 0;
        let isPaused = false, running = false, visible = true, raf = 0, last = performance.now();

        const currentPositions = () => {
          const p = Math.min(1, uniforms.uProgress.value);
          const a = geo.attributes.aFrom.array as Float32Array, b = geo.attributes.aTo.array as Float32Array;
          const out = new Float32Array(N * 3);
          for (let i = 0; i < N; i++) {
            let t = Math.min(1, Math.max(0, (p - rnd[i] * 0.35) / 0.65));
            t = t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
            for (let k = 0; k < 3; k++) out[i * 3 + k] = a[i * 3 + k] + (b[i * 3 + k] - a[i * 3 + k]) * t;
          }
          return out;
        };

        const morphTo = (i: number, fromScatter = false) => {
          (geo.attributes.aFrom.array as Float32Array).set(fromScatter ? from : currentPositions());
          (geo.attributes.aTo.array as Float32Array).set(shapes[i]);
          geo.attributes.aFrom.needsUpdate = true;
          geo.attributes.aTo.needsUpdate = true;
          uniforms.uProgress.value = 0;
          morphStart = lastSwitch = performance.now();
          cur = i;
          setCurrent(i);
        };

        const frame = () => {
          const now = performance.now();
          const dt = Math.min((now - last) / 1000, 0.05);
          last = now;
          time += dt;
          uniforms.uTime.value = time;
          uniforms.uProgress.value = Math.min(1.35, (now - morphStart) / MORPH_MS);
          uniforms.uPointerStrength.value += ((inside ? 1 : 0) - uniforms.uPointerStrength.value) * 0.08;
          group.rotation.x += (-target.y * 0.22 - group.rotation.x) * 0.05;
          if (cur === 0) {
            const goal = Math.round(spin / (Math.PI * 2)) * Math.PI * 2;
            spin += (goal - spin) * 0.06;
          } else spin += dt * 0.35;
          group.rotation.y = spin + target.x * 0.35 + Math.sin(time * 0.3) * 0.06;
          dust.rotation.y = time * 0.015;
          if (!isPaused && now - lastSwitch > AUTO_MS && uniforms.uProgress.value >= 1) morphTo((cur + 1) % shapes.length);
          renderer.render(scene, camera);
        };
        const loop = () => { if (!running) return; frame(); raf = requestAnimationFrame(loop); };
        const startLoop = () => {
          if (running || isPaused || !visible || document.hidden) return;
          running = true; last = performance.now(); raf = requestAnimationFrame(loop);
        };
        const stopLoop = () => { running = false; cancelAnimationFrame(raf); };

        const vio = new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? startLoop() : stopLoop(); });
        vio.observe(stage);
        const onVis = () => (document.hidden ? stopLoop() : startLoop());
        document.addEventListener("visibilitychange", onVis);

        api.current = {
          morphTo: (i) => { morphTo(i); if (isPaused) frame(); },
          setPaused: (p) => {
            isPaused = p;
            if (p) stopLoop(); else { lastSwitch = performance.now(); startLoop(); }
          },
          dispose: () => {
            stopLoop(); ro.disconnect(); vio.disconnect(); mo.disconnect();
            document.removeEventListener("visibilitychange", onVis);
            canvas.removeEventListener("pointermove", onMove);
            canvas.removeEventListener("pointerdown", onMove);
            canvas.removeEventListener("pointerleave", onLeave);
            canvas.removeEventListener("pointerup", onUp);
            geo.dispose(); mat.dispose(); dustGeo.dispose(); dustMat.dispose(); renderer.dispose();
          },
        };

        morphTo(0, true);
        setMode("3d");
        startLoop();
      } catch {
        if (!cancelled) setMode("static");
      }
    }

    return () => {
      cancelled = true;
      io.disconnect();
      api.current?.dispose();
      api.current = null;
    };
  }, []);

  const cmd = `laes.render("${SHAPES[current].key}")`;

  return (
    <div ref={stageRef} className={cn("glass relative flex flex-col overflow-hidden rounded-3xl", className)}>
      <div aria-hidden className="absolute inset-0 -z-10 bg-[radial-gradient(90%_70%_at_70%_15%,var(--glow),transparent_65%)]" />
      <div className="flex items-center gap-1.5 border-b border-line px-4 py-3 font-mono text-xs text-faint" aria-hidden>
        <i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" /><i className="size-2.5 rounded-full bg-line-strong" />
        <span className="ml-3">{mode === "3d" ? cmd : 'laes.render("escudo")'}</span>
      </div>

      <div className="relative min-h-0 flex-1">
        <canvas
          ref={canvasRef}
          role="img"
          aria-label={`Animação 3D: partículas formando ${current === 0 ? "o escudo da LAES" : `a forma ${SHAPES[current].label}`}. Passe o cursor para afastá-las.`}
          className={cn("absolute inset-0 size-full touch-pan-y", mode === "3d" ? "cursor-crosshair opacity-100" : "opacity-0")}
        />
        {mode !== "3d" && (
          <img
            src={logoUrl}
            alt="Escudo da LAES"
            width={512}
            height={512}
            className="absolute left-1/2 top-1/2 w-[62%] max-w-[300px] -translate-x-1/2 -translate-y-1/2 rounded-full shadow-[0_30px_80px_-20px_var(--glow)]"
          />
        )}
      </div>

      {mode === "3d" && (
        <div className="flex items-center gap-2 border-t border-line px-3 py-2.5 sm:px-4">
          <div role="group" aria-label="Escolher forma da animação" className="flex min-w-0 flex-1 flex-wrap gap-1.5">
            {SHAPES.map((s, i) => (
              <button
                key={s.key}
                type="button"
                aria-pressed={current === i}
                onClick={() => api.current?.morphTo(i)}
                className={cn(
                  "inline-flex h-9 shrink-0 items-center rounded-full border px-3 text-xs font-medium transition-colors",
                  current === i ? "border-accent bg-accent text-on-accent" : "border-line text-muted hover:border-line-strong hover:text-fg"
                )}
              >
                {s.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            aria-pressed={paused}
            onClick={() => { const p = !paused; setPaused(p); api.current?.setPaused(p); }}
            aria-label={paused ? "Retomar animação" : "Pausar animação"}
            title={paused ? "Retomar animação" : "Pausar animação"}
            className="grid size-9 shrink-0 place-items-center self-start rounded-full border border-line text-muted hover:border-line-strong hover:text-fg"
          >
            {paused ? <Play className="size-3.5" aria-hidden /> : <Pause className="size-3.5" aria-hidden />}
          </button>
        </div>
      )}
    </div>
  );
}
