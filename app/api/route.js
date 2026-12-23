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
    return fail("请使用站点配置的地址打开页面");
  let jar = await cookies(),
    sid = jar.get("hub")?.value || "",
    name = query(
      "SELECT name FROM sessions WHERE id=? AND expires>?",
      sid,
      Date.now(),
    )[0]?.name;
  let owner = name === "@owner";
  try {
    let { action, username, password, post, provider, check } =
      await req.json();
    if (action === "login" || action === "register" || action === "owner") {
      if (typeof password !== "string" || !password || password.length > 256)
        return fail("请输入密码");
      if (action === "owner") {
        if (
          !process.env.ADMIN_PASSWORD ||
          process.env.ADMIN_PASSWORD !== password
        )
          return fail("请检查站长密码和环境配置");
        name = "@owner";
      } else {
        if (
          typeof username !== "string" ||
          !/^[-a-zA-Z0-9_]{3,36}$/.test(username) ||
          password.length < 10
        )
          return fail(
            "用户名用 3–36 位英文、数字、下划线或短横线，密码至少 10 位",
          );
        let user = query("SELECT * FROM users WHERE name=?", username)[0];
        if (action === "register") {
          if (user) return fail("用户名已被使用");
          let salt = randomBytes(16).toString("hex");
          run(
            "INSERT INTO users VALUES (?,?)",
            username,
            salt + ":" + scryptSync(password, salt, 64).toString("hex"),
          );
        } else {
          if (!user) return fail("用户名或密码错误");
          let [salt, key] = user.pass.split(":");
          if (
            !timingSafeEqual(
              scryptSync(password, salt, 64),
              Buffer.from(key, "hex"),
            )
          )
            return fail("用户名或密码错误");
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
        return fail("请检查标题、正文、价格和篇幅（最多 200 万字符）");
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
      let posts = list()
        .filter((p) => !p.hidden || access.has(p.id))
        .map((p) =>
          view(p, owner || access.has(p.mode === "monthly" ? "*" : p.id)),
        );
      if (action === "buy") {
        let p = posts.find((v) => v.id === post.id);
        if (!name || !p?.locked) return fail("请先登录并刷新");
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
    return fail("没有权限");
  } catch {
    return fail("请求未完成，请检查内容或支付服务配置");
  }
}
