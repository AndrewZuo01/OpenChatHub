import test from "node:test";
import assert from "node:assert/strict";
import { parseJSON, serialize, importFile } from "../lib/format.mjs";
import { zipSync, strToU8 } from "fflate";
const chat = (role, text) => ({ author: { role }, content: { parts: [text] } });
test("ZIP selects active ChatGPT branch and excludes system", async () => {
  let mapping = {
    a: { message: chat("system", "hidden") },
    b: { parent: "a", message: chat("user", "question") },
    c: { parent: "b", message: chat("assistant", "answer") },
    d: { parent: "b", message: chat("assistant", "unused") },
  };
  let zip = zipSync({
    "conversations-000.json": strToU8(
      JSON.stringify([{ mapping, current_node: "c" }]),
    ),
  });
  let [p] = await importFile(new File([zip], "archive.zip"));
  assert.deepEqual(
    p.messages.map((m) => m.text),
    ["question", "answer"],
  );
  assert.deepEqual(parseJSON(JSON.parse(serialize(p, "json")))[0], p);
});
test("Claude blocks", () =>
  assert.equal(
    parseJSON([
      {
        chat_messages: [
          { sender: "human", text: "hi" },
          { sender: "assistant", content: [{ text: "ok" }] },
        ],
      },
    ])[0].messages[1].text,
    "ok",
  ));
test("Gemini history and AI Studio", () => {
  assert.equal(
    parseJSON([{ header: "Gemini Apps", title: "Prompted tell me" }])[0]
      .messages[0].text,
    "tell me",
  );
  assert.equal(
    parseJSON({
      contents: [
        { role: "user", parts: [{ text: "hi" }] },
        { role: "model", parts: [{ text: "yes" }] },
      ],
    })[0].messages[1].text,
    "yes",
  );
});

import { preview } from "../lib/turns.mjs";
test("a preview never includes the locked turn or an invalid boundary", () => {
  const messages = ["user", "assistant", "assistant", "user", "assistant"].map(
    (role, i) => ({ role, text: String(i) }),
  );
  assert.deepEqual(preview(messages, 1), messages.slice(0, 3));
  for (const index of [0, -1, 2, 99, 0.5])
    assert.deepEqual(preview(messages, index), []);
});
