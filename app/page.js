"use client";
import { turns } from "../lib/turns.mjs";
import { Languages } from "lucide-react";
import { translator, languages } from "../lib/i18n.mjs";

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
  tag: "Prompt",
});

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
      body: JSON.stringify({
        action,
        locale: localStorage.getItem("locale"),
        ...args,
      }),
    })
  ).json();
  if (data.error) throw Error(data.error);
  return data;
}

export default function Hub() {
  const [locale, setLocale] = useState("en-US");
  const tr = translator(locale);
  const tabs = [tr("All chats"), tr("Bookmarks"), tr("Unlocked")];
  const usd = (c) =>
    new Intl.NumberFormat(locale, {
      style: "currency",
      currency: "USD",
    }).format(c / 100);
  function language(code) {
    localStorage.setItem("locale", code);
    document.documentElement.lang = code;
    setLocale(code);
  }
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
      toast(tr(e.message));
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
      toast(tr("This chat is unavailable."));
    let next = s.posts.find((x) => x.id === wanted) || s.posts[0];
    if (params.has("check"))
      toast(
        next?.locked
          ? tr("Payment pending. Refresh in a moment.")
          : tr("Access updated"),
      );
    choose(next?.id || "");
  }
  useEffect(() => {
    task(() => refresh());
    language(
      Object.hasOwn(languages, localStorage.getItem("locale"))
        ? localStorage.getItem("locale")
        : "en-US",
    );
    F(JSON.parse(localStorage.getItem("stars") || "[]"));
  }, []);
  const localized = site.posts;
  let p = localized.find((x) => x.id === id),
    saved = stars.includes(id);
  let rows = localized.filter(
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
    toast(saved ? tr("Bookmark removed") : tr("Saved in this browser"));
  }
  function copy(t) {
    task(async () => {
      await navigator.clipboard.writeText(t);
      toast(tr("Copied"));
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
  const blocks = turns(draft.messages);
  const free =
    draft.mode === "free"
      ? blocks.length
      : Math.min(draft.preview || 0, Math.max(0, blocks.length - 1));
  function move(index, delta) {
    const next = blocks.slice();
    next.splice(index + delta, 0, next.splice(index, 1)[0]);
    edit({ messages: next.flat(), preview: 0 });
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
      D(modal === "owner" && draft.title ? "edit" : "");
    });
  }
  function read(files) {
    task(async () => {
      let items = [];
      for (let f of files) items.push(...(await importFile(f)));
      if (items.length === 1) {
        B([]);
        E({ ...fresh(), ...items[0] });
        D("edit");
        return;
      }
      B(items);
      D("Choose a chat");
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
          <button
            className="end"
            aria-label={tr("Collapse sidebar")}
            onClick={() => M(!menu)}
          >
            <PanelLeft />
          </button>
        </div>
        <div className="row">
          <button
            className="dark grow"
            onClick={() => {
              E(fresh());
              open("edit");
            }}
          >
            <SquarePen />
            {tr("New prompt")}
          </button>
          <button className="border" onClick={() => open("Import chats")}>
            <Upload />
            {tr("Import")}
          </button>
        </div>
        <label className="row search">
          <Search />
          <input
            value={q}
            onChange={(e) => Q(e.target.value)}
            placeholder={tr("Search titles, tags, models")}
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
        <small className="label">{tr("Conversations")}</small>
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
          {loaded && !rows.length && <small>{tr("No matching chats")}</small>}
        </div>
        <label className="language">
          <Languages size={17} />
          <select
            aria-label={tr("Language")}
            value={locale}
            onChange={(e) => {
              language(e.target.value);
              task(() => refresh(id));
            }}
          >
            {Object.entries(languages).map(([code, name]) => (
              <option value={code} key={code}>
                {name}
              </option>
            ))}
          </select>
        </label>
        <button className="profile" onClick={() => open("Follow this creator")}>
          <b className="avatar">{site.author?.slice(0, 1)}</b>
          <div>
            {site.author}
            <small>
              {site.subscribed ? tr("Active member") : tr("Creator profile")}
            </small>
          </div>
          <ChevronRight className="end" />
        </button>
        <button
          className="nav"
          onClick={() => open(site.name ? "My account" : "login")}
        >
          <UserRound />
          {site.owner
            ? tr("Creator account")
            : site.name || tr("Sign in or sign up")}
        </button>
      </aside>
      <main>
        <header className="row">
          <button
            className="expand"
            aria-label={tr("Open sidebar")}
            onClick={() => M(!menu)}
          >
            <PanelLeft />
          </button>
          {p && (
            <>
              <Mark s={p.source} />
              <strong>{p.source}</strong>
              <span className="muted cap"> /　{p.tag}</span>
              <button className="end" title={tr("Bookmark")} onClick={save}>
                <Bookmark fill={saved ? "currentColor" : "none"} />
              </button>
              {!p.locked && (
                <button
                  title={tr("Export")}
                  onClick={() => open("Export chat")}
                >
                  <Download />
                  <span className="cap">{tr("Export")}</span>
                </button>
              )}
              <button className="border" onClick={() => open("Share chat")}>
                <Share2 />
                {tr("Share")}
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
                    ? tr("Free")
                    : monthly
                      ? tr("Members only")
                      : tr("One-time purchase")}
                  {" · "}
                  {tr("Prompts")} {p.count}
                </div>
                <h1>{p.title}</h1>
                <div className="row by">
                  <button onClick={() => open("Follow this creator")}>
                    <b className="avatar">{site.author[0]}</b>
                    {site.author}
                  </button>
                  <button
                    className="follow"
                    onClick={() => open("Follow this creator")}
                  >
                    <Plus />
                    {site.subscribed ? tr("Membership") : tr("Subscribe")}
                  </button>
                  {!p.locked && (
                    <div className="row end switch">
                      {[tr("Full chat"), tr("Prompts only")].map((t, i) => (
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
                {p.locked && p.messages.length > 0 && (
                  <b>{tr("Free preview")}</b>
                )}
                {p.messages.map((m, k) =>
                  m.role === "user" ? (
                    <div key={k} className="user">
                      <div>{m.text}</div>
                      <button
                        title={tr("Copy prompt")}
                        onClick={() => copy(m.text)}
                      >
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
                          img: ({ alt }) => <span>{alt || tr("Image")}</span>,
                        }}
                      >
                        {m.text}
                      </Markdown>
                      <button
                        title={tr("Copy response")}
                        onClick={() => copy(m.text)}
                      >
                        <Copy />
                      </button>
                    </div>
                  ),
                )}
                {p.locked && (
                  <section>
                    <LockKeyhole />
                    <h2>
                      {monthly
                        ? tr("Subscribe to read this chat")
                        : tr("Unlock this chat")}
                    </h2>
                    <p>
                      {monthly
                        ? tr(
                            "Your monthly subscription includes all members-only chats.",
                          )
                        : tr(
                            "Pay once and keep access to this chat with your account.",
                          )}
                    </p>
                    <button
                      className="dark"
                      onClick={() => open("Payment options")}
                    >
                      {monthly
                        ? tr("Subscribe \u00b7 ") +
                          usd(site.price) +
                          tr("/month")
                        : tr("Buy \u00b7 ") + usd(p.price)}
                      <ArrowUpRight />
                    </button>
                  </section>
                )}
                {site.owner && id.length === 36 && (
                  <button onClick={() => open("Unpublish")}>
                    {tr("Unpublish this chat")}
                  </button>
                )}
              </>
            ) : loaded ? (
              <section className="welcome">
                <div className="eyebrow">OpenChatHub</div>
                <h1>
                  {tr(
                    site.owner
                      ? "Publish your first chat"
                      : "Welcome to your new site",
                  )}
                </h1>
                <p>
                  {tr(
                    site.owner
                      ? "Drop an export here or paste a prompt. Review every message before publishing."
                      : "No public chats yet. Site owners can sign in with the creator password chosen during setup.",
                  )}
                </p>
                {site.owner ? (
                  <>
                    <label
                      className="file"
                      onDragOver={(e) => e.preventDefault()}
                      onDrop={(e) => {
                        e.preventDefault();
                        read(e.dataTransfer.files);
                      }}
                    >
                      <Upload />
                      {tr("Choose files or drop them here")}
                      <input
                        hidden
                        type="file"
                        multiple
                        accept=".zip,.html,.json"
                        onChange={(e) => read(e.target.files)}
                      />
                    </label>
                    <small>ChatGPT · Claude · Gemini</small>
                    <button
                      className="dark"
                      onClick={() => {
                        E(fresh());
                        open("edit");
                      }}
                    >
                      <SquarePen />
                      {tr("New prompt")}
                    </button>
                    <button onClick={() => open("Import chats")}>
                      {tr("Import chats")}
                    </button>
                  </>
                ) : (
                  <button className="dark" onClick={() => open("owner")}>
                    {tr("Creator sign-in")}
                    <ArrowUpRight />
                  </button>
                )}
              </section>
            ) : (
              <p>{tr("Loading chats\u2026")}</p>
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
                {tr("Copy all prompts")}
              </button>
              <button
                className="end"
                title={tr("Jump to end")}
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
                    title: p.title + tr(" \u00b7 Copy"),
                    mode: "free",
                  });
                  open("edit");
                }}
              >
                {tr("Remix")} <SquarePen />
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
                  login: tr("Sign in"),
                  register: tr("Create a reader account"),
                  owner: tr("Creator sign-in"),
                  edit: tr("Edit prompt"),
                }[modal] || tr(modal)}
              </h2>
              <button
                aria-label={tr("Close")}
                className="end"
                onClick={() => D("")}
              >
                <X />
              </button>
            </div>
            {["login", "register", "owner"].includes(modal) && (
              <form key={modal} onSubmit={auth}>
                {modal !== "owner" && (
                  <input
                    name="username"
                    placeholder={tr("Username")}
                    required
                  />
                )}
                <input
                  type="password"
                  name="password"
                  placeholder={
                    modal === "owner"
                      ? tr("Creator password")
                      : tr("Password (10+ characters)")
                  }
                  required
                />
                <button disabled={busy} className="dark">
                  {modal === "register" ? tr("Sign up") : tr("Sign in#67")}
                </button>
                <div className="row">
                  {modal === "login" ? (
                    <>
                      <button type="button" onClick={() => D("register")}>
                        {tr("Create account")}
                      </button>
                      <button type="button" onClick={() => D("owner")}>
                        {tr("Creator sign-in")}
                      </button>
                    </>
                  ) : (
                    <button type="button" onClick={() => D("login")}>
                      {tr("Back to sign-in")}
                    </button>
                  )}
                </div>
              </form>
            )}
            {modal === "My account" && (
              <>
                <p>
                  {site.name} ·{" "}
                  {site.subscribed
                    ? tr("Active subscription")
                    : tr("Signed in")}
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
                  {tr("Sign out")}
                </button>
              </>
            )}
            {modal === "Unpublish" && (
              <>
                <p>
                  {tr(
                    "Remove this chat from listings and feeds. Buyers keep access.",
                  )}
                </p>
                <button
                  onClick={() =>
                    task(async () => {
                      await api("hide", { post: { id } });
                      D("");
                      await refresh();
                    })
                  }
                >
                  {tr("Unpublish")}
                </button>
              </>
            )}
            {modal === "Import chats" && (
              <>
                <p>
                  {tr(
                    "Files stay in your browser until you publish. Only text is imported. Review it for private details.",
                  )}
                </p>
                {sources.map((s, k) => (
                  <div className="row line" key={s}>
                    <Mark s={s} />
                    {s}
                    <small>
                      {
                        [
                          tr("ZIP or conversations.json \u00b7 active branch"),
                          tr("ZIP or conversations.json"),
                          tr(
                            "Takeout activity (JSON or HTML) or AI Studio JSON",
                          ),
                        ][k]
                      }
                    </small>
                  </div>
                ))}
                <p>
                  {tr(
                    "OpenChatHub JSON also works. Gemini activity may contain only individual prompts.",
                  )}
                </p>
                <a className="helper" download href="/OpenChatHub.zip">
                  <Download size={16} />
                  {tr("Get browser extension")}
                </a>
                <small>
                  {tr(
                    "Unzip and load the folder in Chrome or Edge extensions (Developer mode). Click the extension and select a chat. Drop its JSON here.",
                  )}
                </small>
                <label
                  className="file"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={(e) => {
                    e.preventDefault();
                    read(e.dataTransfer.files);
                  }}
                >
                  <Upload />
                  {tr("Choose files or drop them here")}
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
            {modal === "Choose a chat" && (
              <>
                <p>
                  {batch.length} · {tr("Choose a chat to preview and edit")}
                </p>
                {batch.map((v, i) => (
                  <button
                    className="line"
                    key={i}
                    onClick={() => {
                      E({ ...fresh(), ...v });
                      D("edit");
                    }}
                  >
                    <Mark s={v.source} />
                    {v.title} · {v.messages.length}
                  </button>
                ))}
              </>
            )}
            {modal === "edit" && (
              <>
                <input
                  placeholder={tr("Chat title (public)")}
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
                    placeholder={tr("Category")}
                    onChange={(e) => edit({ tag: e.target.value })}
                  />
                </div>
                <div className="pricing">
                  <strong>{tr("Access")}</strong>
                  <div className="row">
                    <select
                      value={draft.mode}
                      onChange={(e) =>
                        edit({ mode: e.target.value, preview: 0 })
                      }
                    >
                      <option value="free">{tr("Free and public")}</option>
                      <option value="monthly">
                        {tr("Members only")} · {usd(site.price)}
                        {tr("/month#45")}
                      </option>
                      <option value="once">
                        {tr("One-time price \u00b7 USD")}
                      </option>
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
                  <small>
                    {tr("Prompts visible to everyone")} · {free} /{" "}
                    {blocks.length}
                  </small>
                </div>
                {draft.messages.map((m, i) => {
                  const idx = blocks.findIndex((block) => block.includes(m));
                  const locked = idx >= free;
                  return (
                    <div key={i} className={locked ? "premium" : ""}>
                      {m.role === "user" && (
                        <div className="row tools">
                          <strong>
                            {idx + 1} · {tr(locked ? "Locked" : "Free")}
                          </strong>
                          <button
                            className="end"
                            title={tr("Move up")}
                            disabled={!idx}
                            onClick={() => move(idx, -1)}
                          >
                            ↑
                          </button>
                          <button
                            title={tr("Move down")}
                            disabled={idx === blocks.length - 1}
                            onClick={() => move(idx, 1)}
                          >
                            ↓
                          </button>
                          <button
                            onClick={() =>
                              edit(
                                locked && idx === free
                                  ? { mode: "free", preview: 0 }
                                  : {
                                      mode:
                                        draft.mode === "free"
                                          ? "monthly"
                                          : draft.mode,
                                      preview: idx,
                                    },
                              )
                            }
                          >
                            {locked && idx === free
                              ? tr("Unlock all")
                              : tr("Lock from here")}
                          </button>
                        </div>
                      )}
                      <div className="row">
                        <small>
                          {m.role === "user" ? tr("Prompt#83") : draft.source}
                        </small>
                        <button
                          title={tr("Delete message")}
                          className="end"
                          onClick={() =>
                            edit({
                              preview: 0,
                              messages: draft.messages.filter(
                                (_, j) => j !== i,
                              ),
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
                  );
                })}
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
                      {i ? tr("Response") : tr("Prompt#83")}
                    </button>
                  ))}
                  {batch.length > 0 && (
                    <button onClick={() => D("Choose a chat")}>
                      {tr("Back to list")}
                    </button>
                  )}
                </div>

                <p>
                  {tr(
                    "Titles and categories are public. Remove personal details and share only content you have permission to publish.",
                  )}
                </p>
                <div className="row">
                  <button onClick={() => download("json", draft)}>
                    {tr("Export JSON")}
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
                    {site.owner ? tr("Publish") : tr("Sign in to publish")}
                  </button>
                </div>
              </>
            )}
            {modal === "Export chat" && (
              <>
                <p>
                  {only
                    ? tr("Export prompts only")
                    : tr("Export the full conversation")}
                </p>
                {["json", "md"].map((k) => (
                  <button className="line" key={k} onClick={() => download(k)}>
                    <Download />
                    {k === "md"
                      ? tr("Markdown for notes")
                      : tr("OpenChatHub JSON for reimport")}
                  </button>
                ))}
              </>
            )}
            {modal === "Share chat" && (
              <>
                <p>{p.title}</p>
                <input readOnly value={location.href} />
                <button className="dark" onClick={() => copy(location.href)}>
                  {tr("Copy link")}
                </button>
              </>
            )}
            {modal === "Follow this creator" && (
              <>
                <h3>{site.author}</h3>
                <p>
                  {tr(
                    "Follow new posts for free in a JSON Feed reader. Paid posts show titles only.",
                  )}
                </p>
                <button
                  className="line"
                  onClick={() => copy(location.origin + "/feed?lang=" + locale)}
                >
                  <Rss />
                  {tr("Copy feed URL")}
                </button>
                <p>
                  {usd(site.price)}
                  {tr("/month#45")}
                  {tr(
                    "Includes all members-only chats. Individual purchases are separate.",
                  )}
                </p>
                <button
                  className="dark"
                  disabled={site.subscribed || site.owner}
                  onClick={() => {
                    let v = site.posts.find((x) => x.mode === "monthly");
                    if (!v) return toast(tr("No members-only posts yet"));
                    choose(v.id);
                    D("Payment options");
                  }}
                >
                  {site.subscribed ? tr("Subscribed") : tr("Become a member")}
                </button>
              </>
            )}
            {modal === "Payment options" && (
              <>
                <p>
                  {monthly
                    ? usd(site.price) +
                      tr(
                        "/month \u00b7 Renews automatically. Manage through your payment provider.",
                      )
                    : tr("One-time purchase \u00b7 ") + usd(p.price)}{" "}
                  · {site.live ? tr("Billed in USD") : tr("Test mode")}
                </p>
                {!site.name ? (
                  <button className="dark" onClick={() => D("login")}>
                    {tr("Sign in to buy")}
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
                          {site[p.mode][v] ? tr("Checkout") : tr("Unavailable")}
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
