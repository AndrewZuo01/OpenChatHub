const { chromium } = require("playwright-core");
const assert = require("node:assert/strict");
(async () => {
  let browser = await chromium.launch({ channel: "chrome", headless: true });
  try {
    let p = await browser.newPage({ viewport: { width: 1280, height: 840 } });
    p.setDefaultTimeout(5000);
    p.on("pageerror", (e) => console.log(e.message));
    await p.goto("http://localhost:3179");
    await p.waitForSelector("h1");
    assert.match(await p.locator("h1").innerText(), /product brief/);
    for (const [code, phrase] of [
      ["zh-CN", "产品需求"],
      ["fr", "fiche produit"],
      ["es", "plan de producto"],
      ["en-US", "product brief"],
    ]) {
      await p.locator(".language select").selectOption(code);
      await p.waitForFunction(
        (t) => document.querySelector("h1")?.innerText.includes(t),
        phrase,
      );
      await p.reload();
      await p.waitForFunction(
        (t) => document.querySelector("h1")?.innerText.includes(t),
        phrase,
      );
      assert.equal(await p.locator("html").getAttribute("lang"), code);
      const feed = await (
        await p.request.get("http://localhost:3179/feed?lang=" + code)
      ).json();
      assert.equal(feed.language, code);
      assert(feed.items.some((x) => x.title.includes(phrase)));
    }
    await p.screenshot({ path: "/tmp/hub-review.png" });
    await p.getByText("Prompts only").click();
    assert.equal(await p.locator(".ai").count(), 0);
    await p.getByText("Import", { exact: true }).click();
    await p.locator("input[type=file]").setInputFiles({
      name: "MyActivity.html",
      mimeType: "text/html",
      buffer: Buffer.from(
        '<div class="outer-cell">Gemini Apps<div class="content-cell">Prompted hello world<br>time</div></div>',
      ),
    });
    await p
      .getByText(/hello world/)
      .first()
      .click();
    assert.equal(await p.locator("textarea").inputValue(), "hello world");
    await p.setViewportSize({ width: 390, height: 820 });
    await p.screenshot({ path: "/tmp/hub-mobile.png" });
    let result = await p.evaluate(async () => {
      let api = async (action, extra = {}) =>
        fetch("/api", {
          method: "POST",
          body: JSON.stringify({ action, ...extra }),
        }).then((r) => r.json());
      let post = {
        title: "Sample",
        source: "Claude",
        tag: "test",
        mode: "once",
        price: 200,
        messages: [{ role: "user", text: "paid text" }],
      };
      if (!(await api("publish", { post })).error)
        throw Error("guest published");
      await api("owner", { password: "local-test-only" });
      let { id } = await api("publish", { post });
      if (!id) throw Error("publish failed");
      await api("logout");
      let list = await api("list");
      return (
        list.posts.find((p) => p.id === id).locked &&
        !JSON.stringify(list).includes("paid text") &&
        !(await (await fetch("/feed")).text()).includes("paid text")
      );
    });
    assert(result);
    console.log("browser OK");
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
