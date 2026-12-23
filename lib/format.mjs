import { unzipSync, strFromU8 } from "fflate";
export const sources = ["ChatGPT", "Claude", "Gemini"];
function words(v) {
  return typeof v === "string"
    ? v
    : Array.isArray(v)
      ? v.map(words).filter(Boolean).join("\n")
      : words(v?.text ?? v?.parts ?? "");
}
function clean(v) {
  return words(v)
    .replace(/^(Prompted |提示了|提问了|提示：|你问了)\s*/i, "")
    .trim();
}
export function parseJSON(data) {
  let rows = Array.isArray(data) ? data : data.conversations || [data];
  if (
    rows.some((r) => /Gemini|Bard/i.test(r?.header || r?.products?.join(" ")))
  ) {
    return rows.flatMap((r) => {
      if (!/Gemini|Bard/i.test(r?.header || r?.products?.join(" "))) return [];
      let prompt = clean(r.title);
      if (!prompt) return [];
      return [
        {
          title: prompt.slice(0, 48),
          source: "Gemini",
          messages: [
            { role: "user", text: prompt },
            ...(r.safeHtmlItem || [])
              .map((h) => ({ role: "assistant", text: htmlText(h.html) }))
              .filter((x) => x.text),
          ],
        },
      ];
    });
  }
  return rows.flatMap((r) => {
    if (!r) return [];
    let source = r.source,
      items = r.messages;
    if (r.mapping) {
      source = "ChatGPT";
      items = [];
      let seen = new Set(),
        key = r.current_node || Object.keys(r.mapping).at(-1);
      while (key && Object.hasOwn(r.mapping, key) && !seen.has(key)) {
        seen.add(key);
        let n = r.mapping[key];
        if (
          n?.message &&
          !n.message.metadata?.is_visually_hidden_from_conversation
        )
          items.push(n.message);
        key = n?.parent;
      }
      items.reverse();
    } else if (r.chat_messages) {
      source = "Claude";
      items = r.chat_messages;
    } else if (r.chunkedPrompt || r.contents) {
      source = "Gemini";
      items = r.contents || r.chunkedPrompt.chunks;
    }
    if (!Array.isArray(items)) return [];
    let messages = items.flatMap((m) => {
      let role = m.author?.role || m.sender || m.role;
      if (
        !["user", "human", "assistant", "model"].includes(role) ||
        m.thought ||
        m.content?.content_type === "thoughts"
      )
        return [];
      let text = words(m.text || m.parts || m.content).trim();
      return text
        ? [
            {
              role: ["human", "user"].includes(role) ? "user" : "assistant",
              text,
            },
          ]
        : [];
    });
    return messages.some((m) => m.role === "user")
      ? [
          {
            title: r.name || r.title || messages[0].text.slice(0, 48),
            source: sources.includes(source) ? source : "Other",
            messages,
          },
        ]
      : [];
  });
}
function htmlText(s) {
  return new DOMParser()
    .parseFromString(s || "", "text/html")
    .body.textContent.trim();
}
export async function importFile(file) {
  if (file.size > 100 * 1024 ** 2)
    throw Error(
      "Unzip first and choose conversations.json or a Gemini activity file.",
    );
  let entries = [[file.name, new Uint8Array(await file.arrayBuffer())]];
  if (/\.zip$/i.test(file.name)) {
    let total = 0;
    entries = Object.entries(
      unzipSync(entries[0][1], {
        filter(e) {
          if (
            !/(^|\/)(conversations(-\d+)?\.json|[^/]*activity[^/]*\.(html|json)|[^/]*活动[^/]*\.(html|json)|.*\.aichat\.json)$/i.test(
              e.name,
            )
          )
            return false;
          total += e.originalSize;
          if (total > 104857600)
            throw Error("Over 100 MB uncompressed. Import JSON separately.");
          return true;
        },
      }),
    );
  }
  let results = [];
  for (let [name, b] of entries) {
    let s = strFromU8(b).replace(/^\uFEFF/, "");
    if (/\.html$/i.test(name)) {
      let doc = new DOMParser().parseFromString(s, "text/html");
      for (let el of doc.querySelectorAll(".outer-cell")) {
        if (!/Gemini|Bard/i.test(el.textContent)) continue;
        let cell = el.querySelector(".content-cell");
        if (!cell) continue;
        let first = cell.innerHTML.split(/<br\s*\/?>/i)[0],
          prompt = clean(htmlText(first));
        if (prompt)
          results.push({
            source: "Gemini",
            title: prompt.slice(0, 48),
            messages: [{ role: "user", text: prompt }],
          });
      }
    } else results.push(...parseJSON(JSON.parse(s)));
  }
  if (!results.length) throw Error("No prompts found. Check the file format.");
  return results;
}
export function serialize(post, kind) {
  let { title, source, messages } = post;
  if (kind === "md")
    return (
      "# " +
      title +
      "\n\n" +
      messages
        .map(
          (m) =>
            "## " + (m.role === "user" ? "Prompt" : source) + "\n\n" + m.text,
        )
        .join("\n\n")
    );
  return JSON.stringify(
    { format: "OpenChatHub", version: 1, title, source, messages },
    null,
    2,
  );
}
