import { useEffect, useState } from "react";

/**
 * Lê ?nome= da URL depois de montar (seguro para HTML pré-renderizado:
 * o primeiro desenho é igual no build e no navegador).
 */
export function useQueryParam(name: string) {
  const [value, setValue] = useState<string | null>(null);
  useEffect(() => { setValue(new URLSearchParams(window.location.search).get(name)); }, [name]);
  return value;
}
