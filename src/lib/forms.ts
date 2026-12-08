import type { Config } from "../data/types";
import { loadJSON } from "./data";

/**
 * Envia um formulário, nesta ordem:
 * 1. Formspree, se houver endpoint em public/data/config.json;
 * 2. Netlify Forms (grátis, já incluso na hospedagem): as mensagens aparecem
 *    no painel da Netlify, em Forms, e podem ser encaminhadas por e-mail;
 * 3. o aplicativo de e-mail do visitante, se o e-mail da Liga estiver preenchido.
 * `formName` precisa existir como <form netlify hidden> no HTML da página.
 * Retorna a mensagem de sucesso ou lança erro com uma explicação.
 */
export async function submitForm(
  form: HTMLFormElement,
  extra: Record<string, string> = {},
  formName: "contato" | "inscricao" = "contato"
) {
  const config = await loadJSON<Config>("config.json");
  const endpoint = config.formulario?.endpoint?.trim();
  const email = config.contato?.email?.trim();
  const data: Record<string, string> = Object.fromEntries(
    [...new FormData(form).entries()].map(([k, v]) => [k, String(v)])
  );
  Object.assign(data, extra);

  if (data._gotcha) return "Mensagem enviada."; // armadilha anti-spam preenchida por robôs
  delete data._gotcha;

  if (endpoint) {
    const res = await fetch(endpoint, {
      method: "POST",
      headers: { "Content-Type": "application/json", Accept: "application/json" },
      body: JSON.stringify(data),
    });
    if (!res.ok) throw new Error("O serviço de formulário não respondeu. Tente de novo em alguns minutos.");
    return "Mensagem enviada. A Liga responde pelo e-mail que você informou.";
  }

  // Netlify Forms: só responde 200 no site publicado na Netlify.
  try {
    const campos = Object.fromEntries(Object.entries(data).filter(([k]) => !k.startsWith("_")));
    const res = await fetch("/", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({ "form-name": formName, ...campos }).toString(),
    });
    if (res.ok) return "Mensagem enviada. A Liga responde pelo e-mail que você informou.";
  } catch {
    /* fora da Netlify (ex.: rodando no computador): tenta o e-mail abaixo */
  }

  if (email) {
    const subject = encodeURIComponent(data._subject || data.assunto || "Contato pelo site da LAES");
    const body = encodeURIComponent(Object.entries(data).filter(([k]) => !k.startsWith("_")).map(([k, v]) => `${k}: ${v}`).join("\n"));
    window.location.href = `mailto:${email}?subject=${subject}&body=${body}`;
    return "Abrimos o seu aplicativo de e-mail com a mensagem pronta. É só enviar.";
  }

  throw new Error("O envio ainda não está configurado: a Liga precisa informar o endpoint do formulário ou o e-mail em data/config.json.");
}
