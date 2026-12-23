import { list, author, view } from "../../lib/store.mjs";
export const dynamic = "force-dynamic";
export function GET(request) {
  const lang = new URL(request.url).searchParams.get("lang");
  const code = ["zh-CN", "fr", "es"].includes(lang) ? lang : "en-US";
  const label = {
    "zh-CN": "付费内容",
    fr: "Contenu payant",
    es: "Contenido de pago",
    "en-US": "Paid content",
  }[code];
  let base =
    process.env.SITE_URL ||
    process.env.RENDER_EXTERNAL_URL ||
    "http://localhost:3000";
  return Response.json({
    version: "https://jsonfeed.org/version/1.1",
    title: author,
    home_page_url: base,
    feed_url: base + "/feed?lang=" + code,
    language: code,
    items: list(code)
      .filter((p) => !p.hidden)
      .map((p) => ({
        id: base + "/?post=" + p.id,
        url: base + "/?post=" + p.id,
        title: p.title,
        content_text:
          p.mode === "free"
            ? p.messages.map((m) => m.text).join("\n\n")
            : label,
        _openchathub: view(p, false),
      })),
  });
}
