import { query, run, list, view, price, author } from "../../lib/store.mjs";
import { base, checkout, enabled, rights } from "../../lib/pay.mjs";
import { scryptSync, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
const reply = (o, status = 200) =>
  Response.json(o, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
const fail = (error) => reply({ error }, 400);
export async function POST(req) {
  if (req.headers.get("origin") !== base)
    return fail("Open the configured site URL.");
  let jar = await cookies(),
    sid = jar.get("hub")?.value || "",
    name = query(
      "SELECT name FROM sessions WHERE id=? AND expires>?",
      sid,
      Date.now(),
    )[0]?.name;
  let owner = name === "@owner";
  try {
    let { locale, action, username, password, post, provider, check } =
      await req.json();
    if (action === "login" || action === "register" || action === "owner") {
      if (typeof password !== "string" || !password || password.length > 256)
        return fail("Enter your password.");
      if (action === "owner") {
        if (
          !process.env.ADMIN_PASSWORD ||
          process.env.ADMIN_PASSWORD !== password
        )
          return fail("Check the creator password and site settings.");
        name = "@owner";
      } else {
        if (
          typeof username !== "string" ||
          !/^[-a-zA-Z0-9_]{3,36}$/.test(username) ||
          password.length < 10
        )
          return fail(
            "Use 3–36 letters (A–Z), digits, underscores or hyphens for your username and at least 10 characters for your password.",
          );
        let user = query("SELECT * FROM users WHERE name=?", username)[0];
        if (action === "register") {
          if (user) return fail("Username taken.");
          let salt = randomBytes(16).toString("hex");
          run(
            "INSERT INTO users VALUES (?,?)",
            username,
            salt + ":" + scryptSync(password, salt, 64).toString("hex"),
          );
        } else {
          if (!user) return fail("Incorrect username or password.");
          let [salt, key] = user.pass.split(":");
          if (
            !timingSafeEqual(
              scryptSync(password, salt, 64),
              Buffer.from(key, "hex"),
            )
          )
            return fail("Incorrect username or password.");
        }
        name = username;
      }
      let id = randomBytes(32).toString("hex");
      run(
        "INSERT INTO sessions VALUES (?,?,?)",
        id,
        name,
        Date.now() + 2592000000,
      );
      jar.set("hub", id, {
        httpOnly: true,
        sameSite: "lax",
        secure: base.startsWith("https:"),
        maxAge: 2592000,
        path: "/",
      });
      return reply({ ok: true });
    }
    if (action === "logout") {
      run("DELETE FROM sessions WHERE id=?", sid);
      jar.delete("hub");
      return reply({ ok: true });
    }
    if (action === "publish" && owner) {
      let { title, source, mode, tag, messages, price: amount } = post;
      if (
        !title.trim() ||
        title.length > 180 ||
        !["free", "monthly", "once"].includes(mode) ||
        !Number.isInteger(amount) ||
        amount < 50 ||
        amount > 99999 ||
        !messages.some((m) => m.role === "user") ||
        !messages.every(
          (m) =>
            ["user", "assistant"].includes(m.role) &&
            typeof m.text === "string" &&
            m.text.trim(),
        ) ||
        JSON.stringify(messages).length > 2000000
      )
        return fail(
          "Check the title, text and price. Limit messages to 2 million characters.",
        );
      let id = crypto.randomUUID();
      run(
        "INSERT INTO posts VALUES (?,?)",
        id,
        JSON.stringify({
          id,
          title,
          source: String(source),
          tag: String(tag),
          messages: messages.map(({ text, role }) => ({ text, role })),
          mode,
          price: amount,
          preview:
            mode !== "free" &&
            Number.isInteger(post.preview) &&
            post.preview > 0 &&
            post.preview < messages.filter((m) => m.role === "user").length
              ? post.preview
              : 0,
        }),
      );
      return reply({ id });
    }
    if (action === "hide" && owner) {
      run(
        "UPDATE posts SET json=json_set(json,'$.hidden',1) WHERE id=?",
        post.id,
      );
      return reply({ ok: true });
    }
    if (action === "list" || action === "buy") {
      let access = await rights(name, check);
      let posts = list(locale)
        .filter((p) => !p.hidden || access.has(p.id))
        .map((p) =>
          view(p, owner || access.has(p.mode === "monthly" ? "*" : p.id)),
        );
      if (action === "buy") {
        let p = posts.find((v) => v.id === post.id);
        if (!name || !p?.locked) return fail("Sign in and refresh.");
        return reply({ url: await checkout(name, p, provider) });
      }
      return reply({
        posts,
        author,
        owner,
        name,
        price,
        subscribed: access.has("*"),
        monthly: enabled(true),
        once: enabled(false),
        live: process.env.PAYMENT_MODE === "live",
      });
    }
    return fail("Access denied.");
  } catch {
    return fail("Request failed. Check the content or payment settings.");
  }
}
