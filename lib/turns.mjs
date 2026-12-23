// Keep each prompt and the replies that follow it together.
export function turns(messages) {
  const blocks = [];
  for (const message of messages) {
    if (message.role === "user" || !blocks.length) blocks.push([]);
    blocks.at(-1).push(message);
  }
  return blocks;
}
export function preview(messages, n) {
  if (!Number.isInteger(n) || n <= 0) return [];
  const blocks = turns(messages);
  if (blocks[0]?.[0].role !== "user" || n >= blocks.length) return [];
  return blocks.slice(0, n).flat();
}
