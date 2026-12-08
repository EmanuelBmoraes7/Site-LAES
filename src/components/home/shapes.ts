/* Formas das partículas do escudo 3D e shaders GLSL (portados de hero3d.js). */

export function rand(seed: number) {
  // gerador simples e determinístico: a mesma partícula cai sempre no mesmo lugar
  let s = seed >>> 0;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

/** Carrega uma imagem e resolve quando estiver pronta. */
export function loadImage(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = src;
  });
}

/**
 * Amostra pontos nos traços brancos do escudo oficial da LAES
 * (src/assets/crest-mask.png: traços brancos em fundo transparente).
 */
export function shapeCrest(N: number, r: () => number, img: HTMLImageElement) {
  const w = img.naturalWidth, h = img.naturalHeight;
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const o = off.getContext("2d", { willReadFrequently: true })!;
  o.drawImage(img, 0, 0);
  const data = o.getImageData(0, 0, w, h).data;
  const pix: number[] = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 140) pix.push(x, y);
    }
  }
  const out = new Float32Array(N * 3);
  const count = pix.length / 2;
  const scale = 5.4 / h; // altura final ≈ 5.4 unidades
  for (let i = 0; i < N; i++) {
    const k = Math.floor(r() * count) * 2;
    out[i * 3] = (pix[k] - w / 2 + (r() - 0.5) * 1.5) * scale;
    out[i * 3 + 1] = -(pix[k + 1] - h / 2 + (r() - 0.5) * 1.5) * scale;
    out[i * 3 + 2] = (r() - 0.5) * 0.45;
  }
  return out;
}

/** Reserva: amostra pontos dentro das letras de "LAES" desenhadas num canvas 2D. */
export function shapeText(N: number, r: () => number) {
  const w = 900, h = 300;
  const off = document.createElement("canvas");
  off.width = w; off.height = h;
  const o = off.getContext("2d", { willReadFrequently: true })!;
  o.fillStyle = "#000";
  o.textAlign = "center";
  o.textBaseline = "middle";
  o.font = '800 260px "Bricolage Grotesque", system-ui, sans-serif';
  o.fillText("LAES", w / 2, h / 2 + 10);
  const data = o.getImageData(0, 0, w, h).data;
  const pix: number[] = [];
  for (let y = 0; y < h; y += 2) {
    for (let x = 0; x < w; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 128) pix.push(x, y);
    }
  }
  const out = new Float32Array(N * 3);
  const count = pix.length / 2;
  const scale = 8.2 / w; // largura final ≈ 8.2 unidades
  for (let i = 0; i < N; i++) {
    const k = Math.floor(r() * count) * 2;
    out[i * 3] = (pix[k] - w / 2 + (r() - 0.5) * 2) * scale;
    out[i * 3 + 1] = -(pix[k + 1] - h / 2 + (r() - 0.5) * 2) * scale;
    out[i * 3 + 2] = (r() - 0.5) * 0.7; // espessura: letras com volume
  }
  return out;
}

/** Esfera de Fibonacci: pontos bem distribuídos, como uma rede de pessoas. */
export function shapeSphere(N: number, r: () => number) {
  const out = new Float32Array(N * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const t = golden * i;
    const R = 2.55 + (r() - 0.5) * 0.12;
    out[i * 3] = Math.cos(t) * rad * R;
    out[i * 3 + 1] = y * R;
    out[i * 3 + 2] = Math.sin(t) * rad * R;
  }
  return out;
}

/** Dupla hélice com "degraus": o DNA do código. */
export function shapeHelix(N: number, r: () => number) {
  const out = new Float32Array(N * 3);
  const len = 7.6, turns = 2.4, R = 1.15;
  for (let i = 0; i < N; i++) {
    const t = r();
    const x = (t - 0.5) * len;
    const a = t * Math.PI * 2 * turns;
    const kind = r();
    let y: number, z: number;
    if (kind < 0.78) {
      const off = kind < 0.39 ? 0 : Math.PI;
      y = Math.cos(a + off) * R;
      z = Math.sin(a + off) * R;
    } else {
      // degraus entre as fitas, só em posições discretas
      const step = Math.round(t * 34) / 34;
      const a2 = step * Math.PI * 2 * turns;
      const u = r() * 2 - 1;
      y = Math.cos(a2) * R * u;
      z = Math.sin(a2) * R * u;
      out[i * 3] = (step - 0.5) * len;
      out[i * 3 + 1] = y;
      out[i * 3 + 2] = z;
      continue;
    }
    out[i * 3] = x + (r() - 0.5) * 0.04;
    out[i * 3 + 1] = y + (r() - 0.5) * 0.08;
    out[i * 3 + 2] = z + (r() - 0.5) * 0.08;
  }
  return out;
}

/** Treliça 3D: arestas de um cubo dividido em 3×3×3, como uma arquitetura em camadas. */
export function shapeLattice(N: number, r: () => number) {
  const out = new Float32Array(N * 3);
  const S = 3.4, div = 3;
  const coord = () => (Math.floor(r() * (div + 1)) / div - 0.5) * S;
  for (let i = 0; i < N; i++) {
    const axis = Math.floor(r() * 3);
    const along = (r() - 0.5) * S;
    const p: number[] = [coord(), coord(), coord()];
    p[axis] = along;
    out[i * 3] = p[0];
    out[i * 3 + 1] = p[1];
    out[i * 3 + 2] = p[2];
  }
  return out;
}

export function shapeScatter(N: number, r: () => number) {
  const out = new Float32Array(N * 3);
  for (let i = 0; i < N; i++) {
    out[i * 3] = (r() - 0.5) * 16;
    out[i * 3 + 1] = (r() - 0.5) * 10;
    out[i * 3 + 2] = (r() - 0.5) * 8;
  }
  return out;
}


export const VERT = /* glsl */ `
  attribute vec3 aFrom;
  attribute vec3 aTo;
  attribute float aRand;
  uniform float uProgress;
  uniform float uTime;
  uniform float uSize;
  uniform float uPixelRatio;
  uniform vec3 uPointer;
  uniform float uPointerStrength;
  varying float vHot;
  varying float vDepth;

  float easeInOut(float t) {
    return t < 0.5 ? 4.0 * t * t * t : 1.0 - pow(-2.0 * t + 2.0, 3.0) / 2.0;
  }

  void main() {
    // cada partícula começa um pouco depois da outra: a forma "escorre"
    float delay = aRand * 0.35;
    float p = easeInOut(clamp((uProgress - delay) / 0.65, 0.0, 1.0));
    vec3 pos = mix(aFrom, aTo, p);

    // redemoinho no meio da transição
    float mid = sin(p * 3.14159);
    pos += vec3(
      sin(aRand * 41.0 + uTime * 1.1),
      cos(aRand * 29.0 + uTime * 1.3),
      sin(aRand * 17.0 + uTime * 0.9)
    ) * mid * 0.75;

    // respiração leve quando parada
    pos += vec3(
      sin(uTime * 0.9 + aRand * 20.0),
      cos(uTime * 0.7 + aRand * 13.0),
      sin(uTime * 0.5 + aRand * 7.0)
    ) * 0.025;

    vec4 world = modelMatrix * vec4(pos, 1.0);

    // o cursor empurra as partículas para fora e para a frente
    vec2 d = world.xy - uPointer.xy;
    float dist = length(d);
    float force = smoothstep(1.5, 0.0, dist) * uPointerStrength;
    world.xy += normalize(d + 0.0001) * force * 0.85;
    world.z += force * 0.9;

    vec4 mv = viewMatrix * world;
    gl_Position = projectionMatrix * mv;

    vHot = step(0.955, aRand);
    vDepth = clamp((mv.z + 16.0) / 8.0, 0.0, 1.0);
    float size = uSize * (0.75 + aRand * 0.6) * (1.0 + vHot * 0.9);
    gl_PointSize = size * uPixelRatio * (12.0 / -mv.z);
  }
`;

export const FRAG = /* glsl */ `
  uniform vec3 uColorA;
  uniform vec3 uColorB;
  uniform float uOpacity;
  varying float vHot;
  varying float vDepth;

  void main() {
    vec2 c = gl_PointCoord - 0.5;
    float r = length(c);
    if (r > 0.5) discard;
    float core = smoothstep(0.5, 0.05, r);
    vec3 col = mix(uColorA, uColorB, vHot);
    gl_FragColor = vec4(col, core * uOpacity * (0.45 + 0.55 * vDepth));
  }
`;

