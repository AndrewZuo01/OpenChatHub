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
    await p.screenshot({ path: "/tmp/hub-review.png" });
    await p.getByText("仅看提问").click();
    assert.equal(await p.locator(".ai").count(), 0);
    await p.getByText("导入", { exact: true }).click();
    await p
      .locator("input[type=file]")
      .setInputFiles({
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
