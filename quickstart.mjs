import { existsSync, writeFileSync, readFileSync } from "node:fs";
import { randomBytes } from "node:crypto";
import { spawnSync } from "node:child_process";
import { parseEnv } from "node:util";
import { createServer } from "node:net";
import { once } from "node:events";
const config = ".env.local";
const port = Number(process.env.HUB_PORT || 3000);
if (!existsSync(config) && !existsSync(".env")) {
  writeFileSync(
    config,
    [
      "ADMIN_PASSWORD=" + randomBytes(24).toString("hex"),
      "SITE_URL=" + (process.env.SITE_URL || "http://localhost:" + port),
      "HUB_PORT=" + port,
      "PAYMENT_MODE=test",
      "EXAMPLES=on",
      "",
    ].join("\n"),
    { flag: "wx", mode: 0o600 },
  );
}
const file = existsSync(config) ? config : ".env";
const env = { ...parseEnv(readFileSync(file, "utf8")), ...process.env };
if (!env.ADMIN_PASSWORD) throw Error("Set ADMIN_PASSWORD in " + file);
const url = new URL(env.SITE_URL || "http://localhost:3000");
const bind = Number(env.HUB_PORT || url.port || 3000);
if (!Number.isInteger(bind) || bind < 1 || bind > 65535)
  throw Error("Invalid HUB_PORT");
const probe = createServer().listen(bind, "127.0.0.1");
await once(probe, "listening");
await new Promise((resolve) => probe.close(resolve));
function run(command, args) {
  const result = spawnSync(command, args, { stdio: "inherit", env });
  if (result.error) throw result.error;
  if (result.status !== 0) process.exit(result.status || 1);
}
run(process.execPath, [process.env.npm_execpath, "ci"]);
const cli = "node_modules/next/dist/bin/next";
run(process.execPath, [cli, "build", "--webpack"]);
console.log(
  "Open " +
    url.origin +
    " and choose Sign in or sign up > Creator sign-in. Find ADMIN_PASSWORD in " +
    file +
    ".",
);
run(process.execPath, [cli, "start", "-H", "127.0.0.1", "-p", String(bind)]);
