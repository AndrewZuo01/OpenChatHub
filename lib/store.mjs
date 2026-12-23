import { preview } from "./turns.mjs";
import { localExample } from "./samples.mjs";
import { DatabaseSync } from "node:sqlite";
import { mkdirSync } from "node:fs";
import examples from "./examples.mjs";
const path = process.env.DATA_DIR || "data";
mkdirSync(path, { recursive: true });
const db = new DatabaseSync(path + "/hub.sqlite");
db.exec(
  "PRAGMA busy_timeout=5000; CREATE TABLE IF NOT EXISTS posts(id TEXT PRIMARY KEY,json TEXT);CREATE TABLE IF NOT EXISTS orders(id TEXT PRIMARY KEY,reader TEXT,item TEXT,provider TEXT,ref TEXT,amount INTEGER);CREATE TABLE IF NOT EXISTS users(name TEXT PRIMARY KEY,pass TEXT);CREATE TABLE IF NOT EXISTS sessions(id TEXT PRIMARY KEY,name TEXT,expires INTEGER)",
);
export const query = (s, ...args) => db.prepare(s).all(...args);
export const run = (s, ...args) => db.prepare(s).run(...args);
export const list = (locale) => [
  ...query("SELECT json FROM posts ORDER BY rowid DESC").map((r) =>
    JSON.parse(r.json),
  ),
  ...(process.env.EXAMPLES === "off"
    ? []
    : examples.map((p) => localExample(p, locale))),
];
export const price = Number(process.env.MONTHLY_CENTS || 500);
export const author = process.env.CREATOR || "Alex Chen";
export const view = (p, access) => {
  let { messages, ...meta } = p;
  return {
    ...meta,
    count: messages.filter((m) => m.role === "user").length,
    ...(access || p.mode === "free"
      ? { messages }
      : { locked: true, messages: preview(messages, p.preview) }),
  };
};
