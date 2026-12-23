const sites = {
  "chatgpt.com": "ChatGPT",
  "claude.ai": "Claude",
  "gemini.google.com": "Gemini",
};
const labels = {
  en: [
    "Select an open chat to save its loaded text as JSON.",
    "Open a ChatGPT, Claude or Gemini conversation first.",
    "No messages detected. Load the conversation and try again.",
    "Messages exported",
  ],
  zh: [
    "选择已打开的对话，将已加载的文字保存为 JSON。",
    "请先打开 ChatGPT、Claude 或 Gemini 对话。",
    "未读到对话，请加载消息后重试。",
    "已导出消息数",
  ],
  fr: [
    "Sélectionnez une discussion pour enregistrer le texte chargé en JSON.",
    "Ouvrez ChatGPT, Claude ou Gemini.",
    "Aucun message trouvé. Rechargez la page.",
    "Messages exportés",
  ],
  es: [
    "Elige un chat para guardar el texto cargado en JSON.",
    "Abre ChatGPT, Claude o Gemini.",
    "No se encontraron mensajes. Vuelve a cargar la página.",
    "Mensajes exportados",
  ],
};
const t = labels[navigator.language.split("-")[0]] || labels.en;
// Runs only on the tab selected in the popup.
function extract(host) {
  if (location.hostname !== host) return [];
  const selectors = {
    "chatgpt.com": [
      '[data-message-author-role="user"]',
      '[data-message-author-role="assistant"]',
    ],
    "claude.ai": [
      '[data-testid="user-message"]',
      '[data-is-streaming] .font-claude-response, .font-claude-response, [data-testid="assistant-message"]',
    ],
    "gemini.google.com": [
      "user-query .query-text, user-query",
      "model-response .markdown, model-response",
    ],
  };
  const [u, a] = selectors[host];
  const nodes = [...document.querySelectorAll(u + "," + a)].filter(
    (n) => n.getClientRects().length,
  );
  return nodes
    .filter((n) => !nodes.some((x) => x !== n && n.contains(x)))
    .map((n) => ({
      role: n.matches(u) ? "user" : "assistant",
      text: n.innerText.trim(),
    }))
    .filter((m) => m.text);
}
async function start() {
  const tabs = await chrome.tabs.query({
    url: chrome.runtime.getManifest().host_permissions,
  });
  document.querySelector("#hint").textContent = t[tabs.length ? 0 : 1];
  for (const tab of tabs) {
    const host = new URL(tab.url).hostname,
      source = sites[host];
    const b = document.createElement("button"),
      status = document.querySelector("#status");
    b.textContent = source + " · " + tab.title;
    b.onclick = async () => {
      try {
        const [{ result: messages }] = await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: extract,
          args: [host],
        });
        if (!messages.some((m) => m.role === "user")) throw Error();
        const a = document.createElement("a");
        a.href = URL.createObjectURL(
          new Blob(
            [
              JSON.stringify({
                format: "OpenChatHub",
                version: 1,
                title: tab.title.slice(0, 170),
                source,
                messages,
              }),
            ],
            { type: "application/json" },
          ),
        );
        a.download = source + "-" + Date.now() + ".aichat.json";
        a.click();
        status.textContent = t[3] + " · " + messages.length;
        setTimeout(() => URL.revokeObjectURL(a.href), 3000);
      } catch {
        status.textContent = t[2];
      }
    };
    document.querySelector("#tabs").append(b);
  }
}
start();
