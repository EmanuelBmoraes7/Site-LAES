import { useEffect, useState } from "react";

/* Lê os arquivos de public/data com fetch (a Liga edita só esses JSON). */

const cache = new Map<string, Promise<unknown>>();

export function loadJSON<T>(name: string): Promise<T> {
  if (!cache.has(name)) {
    const url = `${import.meta.env.BASE_URL}data/${name}`;
    cache.set(
      name,
      fetch(url).then((r) => {
        if (!r.ok) throw new Error(`Não foi possível carregar ${name} (HTTP ${r.status}).`);
        return r.json();
      })
    );
  }
  return cache.get(name) as Promise<T>;
}

/*
 * Cópia dos JSON "estáticos" (config.json) embutida no HTML pelo build
 * (scripts/prerender.mjs → window.__LAES_SEED__). Assim o texto da Liga já vem
 * no HTML, e o primeiro desenho do React é igual ao pré-renderizado.
 */
type Seed = Record<string, unknown>;
function getSeed<T>(name: string): T | undefined {
  const seed = (globalThis as { __LAES_SEED__?: Seed }).__LAES_SEED__;
  return seed?.[name] as T | undefined;
}

/** Hook: { data, error } — data fica undefined enquanto carrega (salvo se houver cópia embutida). */
export function useJSON<T>(name: string) {
  const [data, setData] = useState<T | undefined>(() => getSeed<T>(name));
  const [error, setError] = useState<string>();
  useEffect(() => {
    let alive = true;
    loadJSON<T>(name)
      .then((d) => alive && setData(d))
      .catch((e: Error) => alive && setError(e.message));
    return () => { alive = false; };
  }, [name]);
  return { data, error };
}
