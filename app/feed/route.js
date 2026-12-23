import { list, author, view } from "../../lib/store.mjs";
export const dynamic = "force-dynamic";
export function GET() {
  let base = process.env.SITE_URL || "http://localhost:3000";
  return Response.json({
    version: "https://jsonfeed.org/version/1.1",
    title: author,
    home_page_url: base,
    feed_url: base + "/feed",
    items: list()
      .filter((p) => !p.hidden)
      .map((p) => ({
        id: base + "/?post=" + p.id,
        url: base + "/?post=" + p.id,
        title: p.title,
        content_text:
          p.mode === "free"
            ? p.messages.map((m) => m.text).join("\n\n")
            : "付费内容",
        _openchathub: view(p, false),
      })),
  });
}
