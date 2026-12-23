"use client";
import { useState, useEffect, useRef } from "react";
import Markdown from "react-markdown";
import gfm from "remark-gfm";
import {
  Bookmark,
  Search,
  SquarePen,
  Upload,
  Download,
  PanelLeft,
  Copy,
  LockKeyhole,
  ArrowUpRight,
  Rss,
  X,
  Share2,
  Plus,
  Trash2,
  MessagesSquare,
  Crown,
  UserRound,
  Layers,
  ArrowDown,
  Flower,
  Sun,
  Sparkles,
  ChevronRight,
  Check,
} from "lucide-react";
import { importFile, sources, serialize } from "../lib/format.mjs";
const fresh = () => ({
  title: "",
  messages: [{ role: "user", text: "" }],
  source: "ChatGPT",
  mode: "free",
  price: 300,
  tag: "提示词",
});
const tabs = ["全部对话", "我的收藏", "已解锁"];
function Mark({ s }) {
  const I = s === "Claude" ? Sun : s === "Gemini" ? Sparkles : Flower;
  return (
    <i className={"mark " + s}>
      <I size={17} />
    </i>
  );
}
async function api(action, args = {}) {
  let data = await (
    await fetch("/api", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, ...args }),
    })
  ).json();
  if (data.error) throw Error(data.error);
  return data;
}
const usd = (c) => "$" + Number(c / 100).toFixed(2);
export default function Hub() {
  let [site, S] = useState({ posts: [] }),
    [id, I] = useState(""),
    [q, Q] = useState(""),
    [tab, T] = useState(0),
    [stars, F] = useState([]),
    [only, O] = useState(false),
    [menu, M] = useState(false),
    [modal, D] = useState(""),
    [draft, E] = useState(fresh),
    [batch, B] = useState([]),
    [note, N] = useState(""),
    [busy, W] = useState(false),
    [loaded, L] = useState(false);
  let scroll = useRef(),
    timer = useRef();
  function toast(t) {
    N(t);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => N(""), 3400);
  }
  async function task(fn) {
    W(true);
    try {
      await fn();
    } catch (e) {
      toast(e.message);
    } finally {
      W(false);
    }
  }
  function choose(key) {
    I(key);
    O(false);
    M(false);
    scroll.current?.scrollTo(0, 0);
    history.replaceState(null, "", key ? "/?post=" + key : "/");
  }
  async function refresh(key) {
    let params = new URLSearchParams(location.search);
    let s = await api("list", { check: params.get("check") });
    S(s);
    L(true);
    let wanted = key || params.get("post");
    if (wanted && !s.posts.some((x) => x.id === wanted))
      toast("此对话已下架或不可用");
    let next = s.posts.find((x) => x.id === wanted) || s.posts[0];
    if (params.has("check"))
      toast(next?.locked ? "尚未确认付款，请稍后刷新" : "已更新访问权限");
    choose(next?.id || "");
  }
  useEffect(() => {
    task(() => refresh());
    F(JSON.parse(localStorage.getItem("stars") || "[]"));
  }, []);
  let p = site.posts.find((x) => x.id === id),
    saved = stars.includes(id);
  let rows = site.posts.filter(
    (x) =>
      (!tab ||
        (tab === 1 ? stars.includes(x.id) : x.mode !== "free" && !x.locked)) &&
      [x.title, x.tag, x.source]
        .join(" ")
        .toLowerCase()
        .includes(q.toLowerCase()),
  );
  function save() {
    let a = saved ? stars.filter((v) => v !== id) : [...stars, id];
    F(a);
    localStorage.setItem("stars", JSON.stringify(a));
    toast(saved ? "已移出收藏" : "已收藏到此浏览器");
  }
  function copy(t) {
    task(async () => {
      await navigator.clipboard.writeText(t);
      toast("已复制");
    });
  }
  function download(kind, obj = p) {
    let a = document.createElement("a");
    let text = serialize(
      {
        ...obj,
        messages: obj.messages.filter(
          (m) => obj !== p || !only || m.role === "user",
        ),
      },
      kind,
    );
    a.href = URL.createObjectURL(
      new Blob([text], { type: "text/plain;charset=utf-8" }),
    );
    a.download =
      (obj.title || "Prompt") + (kind === "md" ? ".md" : ".aichat.json");
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  function edit(o) {
    E({ ...draft, ...o });
  }
  function open(t) {
    D(t);
    M(false);
  }
  function auth(e) {
    e.preventDefault();
    let form = Object.fromEntries(new FormData(e.target));
    task(async () => {
      await api(modal, form);
      await refresh();
      D(modal === "owner" && draft.title ? "编辑" : "");
    });
  }
  function read(files) {
    task(async () => {
      let items = [];
      for (let f of files) items.push(...(await importFile(f)));
      B(items);
      D("选择对话");
    });
  }
  let monthly = p?.mode === "monthly";
  return (
    <div className={"shell " + (menu ? "toggle" : "")}>
      <div className="shade" onClick={() => M(false)} />
      <aside>
        <div className="row brand">
          <span className="logo">
            <Layers size={19} />
          </span>
          OpenChatHub
          <button className="end" aria-label="折叠" onClick={() => M(!menu)}>
            <PanelLeft />
          </button>
        </div>
        <div className="row">
          <button
            className="dark grow"
            onClick={() => {
              E(fresh());
              open("编辑");
            }}
          >
            <SquarePen />写 Prompt
          </button>
          <button className="border" onClick={() => open("导入对话")}>
            <Upload />
            导入
          </button>
        </div>
        <label className="row search">
          <Search />
          <input
            value={q}
            onChange={(e) => Q(e.target.value)}
            placeholder="搜索标题、标签或模型"
          />
        </label>
        {tabs.map((t, j) => {
          let Icon = [MessagesSquare, Bookmark, LockKeyhole][j];
          return (
            <button
              className={"nav " + (tab === j ? "active" : "")}
              key={t}
              onClick={() => T(j)}
            >
              <Icon />
              {t}
              <small className="end">
                {
                  [
                    site.posts.length,
                    stars.length,
                    site.posts.filter((x) => x.mode !== "free" && !x.locked)
                      .length,
                  ][j]
                }
              </small>
            </button>
          );
        })}
        <div className="rule" />
        <small className="label">对话列表</small>
        <div className="list">
          {rows.map((x) => (
            <button
              key={x.id}
              className={"item " + (x.id === id ? "current" : "")}
              onClick={() => choose(x.id)}
            >
              <Mark s={x.source} />
              <span>{x.title}</span>
              {x.locked && <LockKeyhole className="end" size={14} />}
            </button>
          ))}
          {loaded && !rows.length && <small>暂无匹配的对话</small>}
        </div>
        <button className="profile" onClick={() => open("订阅作者")}>
          <b className="avatar">{site.author?.slice(0, 1)}</b>
          <div>
            {site.author}
            <small>{site.subscribed ? "已订阅会员" : "创作者主页"}</small>
          </div>
          <ChevronRight className="end" />
        </button>
        <button
          className="nav"
          onClick={() => open(site.name ? "我的账号" : "login")}
        >
          <UserRound />
          {site.owner ? "创作者账号" : site.name || "登录 / 注册"}
        </button>
      </aside>
      <main>
        <header className="row">
          <button
            className="expand"
            aria-label="显示目录"
            onClick={() => M(!menu)}
          >
            <PanelLeft />
          </button>
          {p && (
            <>
              <Mark s={p.source} />
              <strong>{p.source}</strong>
              <span className="muted cap"> /　{p.tag}</span>
              <button className="end" title="收藏" onClick={save}>
                <Bookmark fill={saved ? "currentColor" : "none"} />
              </button>
              {!p.locked && (
                <button title="导出" onClick={() => open("导出对话")}>
                  <Download />
                  <span className="cap">导出</span>
                </button>
              )}
              <button className="border" onClick={() => open("分享对话")}>
                <Share2 />
                分享
              </button>
            </>
          )}
        </header>
        <div className="scroll" ref={scroll}>
          <article>
            {p ? (
              <>
                <div className="eyebrow">
                  {p.mode === "free"
                    ? "免费阅读"
                    : monthly
                      ? "订阅专享"
                      : "单篇买断"}
                  　·　{p.count} 轮对话
                </div>
                <h1>{p.title}</h1>
                <div className="row by">
                  <button onClick={() => open("订阅作者")}>
                    <b className="avatar">{site.author[0]}</b>
                    {site.author}
                  </button>
                  <button className="follow" onClick={() => open("订阅作者")}>
                    <Plus />
                    {site.subscribed ? "订阅设置" : "订阅"}
                  </button>
                  {!p.locked && (
                    <div className="row end switch">
                      {["完整对话", "仅看提问"].map((t, i) => (
                        <button
                          key={t}
                          className={only === !!i ? "on" : ""}
                          onClick={() => O(!!i)}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
                {p.locked ? (
                  <section>
                    <LockKeyhole />
                    <h2>{monthly ? "订阅解锁会员对话" : "解锁这篇对话"}</h2>
                    <p>
                      {monthly
                        ? "按月续费，可阅读本站所有订阅专享内容。"
                        : "一次付费，使用同一账号持续访问本篇内容。"}
                    </p>
                    <button className="dark" onClick={() => open("支付方式")}>
                      {monthly
                        ? "订阅 " + usd(site.price) + " / 月"
                        : "买断 " + usd(p.price)}
                      <ArrowUpRight />
                    </button>
                  </section>
                ) : (
                  p.messages.map((m, k) =>
                    m.role === "user" ? (
                      <div key={k} className="user">
                        <div>{m.text}</div>
                        <button title="复制提问" onClick={() => copy(m.text)}>
                          <Copy />
                        </button>
                      </div>
                    ) : only ? null : (
                      <div key={k} className="ai">
                        <div className="row">
                          <Mark s={p.source} />
                          <strong>{p.source}</strong>
                        </div>
                        <Markdown
                          remarkPlugins={[gfm]}
                          components={{
                            img: ({ alt }) => <span>{alt || "图片"}</span>,
                          }}
                        >
                          {m.text}
                        </Markdown>
                        <button title="复制回答" onClick={() => copy(m.text)}>
                          <Copy />
                        </button>
                      </div>
                    ),
                  )
                )}
                {site.owner && id.length === 36 && (
                  <button onClick={() => open("确认下架")}>下架这篇对话</button>
                )}
              </>
            ) : loaded ? (
              <h2>写下你的第一条 Prompt</h2>
            ) : (
              <p>正在读取对话…</p>
            )}
          </article>
        </div>
        {p && !p.locked && (
          <footer>
            <div className="row bar">
              <button
                onClick={() =>
                  copy(
                    p.messages
                      .filter((m) => m.role === "user")
                      .map((m) => m.text)
                      .join("\n\n"),
                  )
                }
              >
                <Copy />
                复制全部提问
              </button>
              <button
                className="end"
                title="跳至末尾"
                onClick={() =>
                  scroll.current.scrollTo({
                    top: scroll.current.scrollHeight,
                    behavior: "smooth",
                  })
                }
              >
                <ArrowDown />
              </button>
              <button
                className="dark"
                onClick={() => {
                  E({
                    ...fresh(),
                    ...p,
                    title: p.title + " · 副本",
                    mode: "free",
                  });
                  open("编辑");
                }}
              >
                改写试试 <SquarePen />
              </button>
            </div>
          </footer>
        )}
      </main>
      {modal && (
        <div
          className="overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) D("");
          }}
        >
          <div role="dialog" className="dialog">
            <div className="row">
              <h2>
                {{
                  login: "读者登录",
                  register: "注册读者账号",
                  owner: "创作者登录",
                  编辑: "编辑 Prompt",
                }[modal] || modal}
              </h2>
              <button aria-label="关闭" className="end" onClick={() => D("")}>
                <X />
              </button>
            </div>
            {["login", "register", "owner"].includes(modal) && (
              <form key={modal} onSubmit={auth}>
                {modal !== "owner" && (
                  <input name="username" placeholder="用户名" required />
                )}
                <input
                  type="password"
                  name="password"
                  placeholder={
                    modal === "owner" ? "站长密码" : "密码，至少 10 位"
                  }
                  required
                />
                <button disabled={busy} className="dark">
                  {modal === "register" ? "注册" : "登录"}
                </button>
                <div className="row">
                  {modal === "login" ? (
                    <>
                      <button type="button" onClick={() => D("register")}>
                        注册账号
                      </button>
                      <button type="button" onClick={() => D("owner")}>
                        创作者登录
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => D("login")}>
                      返回读者登录
                    </button>
                  )}
                </div>
              </form>
            )}
            {modal === "我的账号" && (
              <>
                <p>
                  {site.name} · {site.subscribed ? "会员有效" : "已登录"}
                </p>
                <button
                  onClick={() =>
                    task(async () => {
                      await api("logout");
                      D("");
                      await refresh();
                    })
                  }
                >
                  退出登录
                </button>
              </>
            )}
            {modal === "确认下架" && (
              <>
                <p>从公开列表和订阅源移除，保留已买断读者的访问权限。</p>
                <button
                  onClick={() =>
                    task(async () => {
                      await api("hide", { post: { id } });
                      D("");
                      await refresh();
                    })
                  }
                >
                  确认下架
                </button>
              </>
            )}
            {modal === "导入对话" && (
              <>
                <p>
                  文件在浏览器中解析，发布前请检查隐私信息。仅提取文字，不含附件。
                </p>
                {sources.map((s, k) => (
                  <div className="row line" key={s}>
                    <Mark s={s} />
                    {s}
                    <small>
                      {
                        [
                          "导出 ZIP / conversations.json 当前分支",
                          "导出 ZIP / conversations.json",
                          "Takeout 活动 JSON、HTML 或 AI Studio JSON",
                        ][k]
                      }
                    </small>
                  </div>
                ))}
                <p>也可选本站 JSON。Gemini 活动记录按条读取，可能只有提问。</p>
                <label
                  className="file"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    read(e.dataTransfer.files);
                  }}
                >
                  <Upload />
                  选择文件或拖放至此
                  <input
                    hidden
                    type="file"
                    multiple
                    accept=".json,.zip,.html"
                    onChange={(e) => read(e.target.files)}
                  />
                </label>
              </>
            )}
            {modal === "选择对话" && (
              <>
                <p>共 {batch.length} 篇，选择一篇预览和编辑</p>
                {batch.map((v, i) => (
                  <button
                    className="line"
                    key={i}
                    onClick={() => {
                      E({ ...fresh(), ...v });
                      D("编辑");
                    }}
                  >
                    <Mark s={v.source} />
                    {v.title} · {v.messages.length} 条
                  </button>
                ))}
              </>
            )}
            {modal === "编辑" && (
              <>
                <input
                  placeholder="对话标题（公开可见）"
                  value={draft.title}
                  onChange={(e) => edit({ title: e.target.value })}
                />
                <div className="row">
                  <select
                    value={draft.source}
                    onChange={(e) => edit({ source: e.target.value })}
                  >
                    {[...sources, "Other"].map((s) => (
                      <option key={s}>{s}</option>
                    ))}
                  </select>
                  <input
                    value={draft.tag}
                    placeholder="分类"
                    onChange={(e) => edit({ tag: e.target.value })}
                  />
                </div>
                {draft.messages.map((m, i) => (
                  <div key={i}>
                    <div className="row">
                      <small>{m.role === "user" ? "提问" : draft.source}</small>
                      <button
                        title="删除消息"
                        className="end"
                        onClick={() =>
                          edit({
                            messages: draft.messages.filter((_, j) => j !== i),
                          })
                        }
                      >
                        <Trash2 />
                      </button>
                    </div>
                    <textarea
                      rows={4}
                      value={m.text}
                      onChange={(e) =>
                        edit({
                          messages: draft.messages.map((x, j) =>
                            i === j ? { ...m, text: e.target.value } : x,
                          ),
                        })
                      }
                    />
                  </div>
                ))}
                <div className="row">
                  {["user", "assistant"].map((r, i) => (
                    <button
                      key={r}
                      onClick={() =>
                        edit({
                          messages: [...draft.messages, { role: r, text: "" }],
                        })
                      }
                    >
                      <Plus />
                      {i ? "回答" : "提问"}
                    </button>
                  ))}
                  {batch.length > 0 && (
                    <button onClick={() => D("选择对话")}>返回列表</button>
                  )}
                </div>
                <div className="row">
                  <select
                    value={draft.mode}
                    onChange={(e) => edit({ mode: e.target.value })}
                  >
                    <option value="free">免费公开</option>
                    <option value="monthly">
                      订阅专享 · {usd(site.price)}/月
                    </option>
                    <option value="once">单篇买断 · USD</option>
                  </select>
                  {draft.mode === "once" && (
                    <input
                      type="number"
                      min=".5"
                      step=".01"
                      value={draft.price / 100}
                      onChange={(e) =>
                        edit({ price: Math.round(e.target.value * 100) })
                      }
                    />
                  )}
                </div>
                <p>
                  发布后标题、分类会公开。请删除个人信息，仅分享有权发布的内容。
                </p>
                <div className="row">
                  <button onClick={() => download("json", draft)}>
                    导出 JSON
                  </button>
                  <button onClick={() => download("md", draft)}>
                    Markdown
                  </button>
                  <button
                    className="dark end"
                    disabled={busy}
                    onClick={() =>
                      site.owner
                        ? task(async () => {
                            let result = await api("publish", { post: draft });
                            await refresh(result.id);
                            D("");
                            Q("");
                            T(0);
                          })
                        : D("owner")
                    }
                  >
                    {site.owner ? "确认发布" : "站长登录发布"}
                  </button>
                </div>
              </>
            )}
            {modal === "导出对话" && (
              <>
                <p>{only ? "仅导出用户提问" : "导出完整对话文本"}</p>
                {["json", "md"].map((k) => (
                  <button className="line" key={k} onClick={() => download(k)}>
                    <Download />
                    {k === "md"
                      ? "Markdown · 阅读和笔记"
                      : "OpenChatHub JSON · 可重新导入"}
                  </button>
                ))}
              </>
            )}
            {modal === "分享对话" && (
              <>
                <p>{p.title}</p>
                <input readOnly value={location.href} />
                <button className="dark" onClick={() => copy(location.href)}>
                  复制链接
                </button>
              </>
            )}
            {modal === "订阅作者" && (
              <>
                <h3>{site.author}</h3>
                <p>
                  使用 JSON Feed
                  阅读器免费关注新发布的内容。付费作品仅显示标题。
                </p>
                <button
                  className="line"
                  onClick={() => copy(location.origin + "/feed")}
                >
                  <Rss />
                  复制订阅源
                </button>
                <p>
                  会员每月 {usd(site.price)}
                  ，包含所有订阅专享作品，单篇买断另计。
                </p>
                <button
                  className="dark"
                  disabled={site.subscribed || site.owner}
                  onClick={() => {
                    let v = site.posts.find((x) => x.mode === "monthly");
                    if (!v) return toast("暂时没有订阅作品");
                    choose(v.id);
                    D("支付方式");
                  }}
                >
                  {site.subscribed ? "已订阅" : "订阅会员"}
                </button>
              </>
            )}
            {modal === "支付方式" && (
              <>
                <p>
                  {monthly
                    ? usd(site.price) + " / 月 · 自动续费，可通过支付平台管理"
                    : "买断本篇 · " + usd(p.price)}{" "}
                  · {site.live ? "美元结算" : "测试环境"}
                </p>
                {!site.name ? (
                  <button className="dark" onClick={() => D("login")}>
                    登录后购买
                  </button>
                ) : (
                  <>
                    {["stripe", "paypal"].map((v, i) => (
                      <button
                        className="line"
                        disabled={busy || !site[p.mode][v]}
                        key={v}
                        onClick={() =>
                          task(async () => {
                            location.href = (
                              await api("buy", { provider: v, post: { id } })
                            ).url;
                          })
                        }
                      >
                        {i ? "PayPal" : "Stripe"}
                        <small className="end">
                          {site[p.mode][v] ? "前往结算" : "站长尚未配置"}
                        </small>
                      </button>
                    ))}
                  </>
                )}
              </>
            )}
          </div>
        </div>
      )}
      {note && <div className="toast">{note}</div>}
    </div>
  );
}
