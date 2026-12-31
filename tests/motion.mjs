// Uses a proxy-mode preview. All external artwork and title responses are intercepted.
import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { formatDate, hasRating } from "../src/utils/media.js";

assert.equal(formatDate("2024-02-29"), "29 February 2024");
for (const value of ["2023-02-29", "0000-00-00", null, "", "bad", undefined]) {
  assert.equal(formatDate(value), null);
}
assert.equal(hasRating({ vote_average: 0, vote_count: 0 }), false);
assert.equal(hasRating({ vote_average: 0, vote_count: 3 }), true);
assert.equal(hasRating({ vote_average: 8, vote_count: 0 }), false);
assert.equal(hasRating({ vote_average: NaN }), false);

const { chromium } = createRequire(import.meta.url)("playwright-core");
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = process.env.CINEVAULT_URL || "http://127.0.0.1:4173";
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const items = Array.from({ length: 12 }, (_, index) => {
  const id = index + 1;
  return {
    id,
    media_type: id === 2 ? "tv" : "movie",
    title: "Title " + id,
    backdrop_path: "/wide" + id + ".jpg",
    poster_path: "/poster" + id + ".jpg",
    release_date: "2024-02-29",
    vote_average: 8.2,
    vote_count: 0,
  };
});

async function run(width) {
  const mobile = width < 600;
  const p = await browser.newPage({
    baseURL,
    viewport: { width, height: 844 },
    hasTouch: mobile,
    isMobile: mobile,
  });
  p.setDefaultTimeout(6500);
  await p.addInitScript(() => {
    const animate = Element.prototype.animate;
    Element.prototype.animate = function (...args) {
      const animation = animate.apply(this, args);
      if (this.matches("[data-flight]")) window.flightDuration = animation.effect.getTiming().duration;
      return animation;
    };
    window.addEventListener("animationstart", event => {
      if (event.animationName === "opening-settle") window.opened = true;
    });
  });
  const errors = [];
  p.on("pageerror", (e) => errors.push(e.message));
  p.on("console", (m) => {
    if (m.type() === "error" && !m.text().includes("503")) errors.push(m.text());
  });
  let fail = false;
  await p.route("https://image.tmdb.org/**", async (route) => {
    const path = route.request().url();
    if (path.includes("wide2.")) await wait(320);
    const body = path.includes("wide5.")
      ? "bad"
      : '<svg xmlns="http://www.w3.org/2000/svg" width="300" height="450"><rect width="300" height="450" fill="#134450"/></svg>';
    await route.fulfill({ contentType: "image/svg+xml", body });
  });
  await p.route("**/api/tmdb/**", async (route) => {
    const path = new URL(route.request().url()).pathname.slice("/api/tmdb/".length);
    const [, id, extra] = path.split("/");
    let json = { results: items };
    if (/^\d+$/.test(id)) {
      if (!extra) await wait(400);
      if (!extra && fail) return route.fulfill({ status: 503, json: {} });
      json = extra
        ? {
            translations: { translations: [] },
            videos: { results: [] },
            external_ids: {},
            watch: { results: {} },
          }[extra] || { results: items }
        : items[Number(id) - 1];
    }
    await route.fulfill({ json });
  });
  const el = (selector) => p.locator(selector).first();
  const hit = async (selector) => (mobile ? el(selector).tap() : el(selector).click());
  const goHome = async () => {
    await p.goto("/");
    await el(".feature h1").waitFor();
  };
  const next = '[aria-label="Next feature"]';
  await goHome();
  await p.waitForFunction(() => window.opened);
  await hit(next);
  assert.equal(await p.locator("html[data-opening]").count(), 0);
  await hit(next);
  await hit(next);
  await p.waitForFunction(() => document.querySelector("h1").textContent === "Title 4");
  await wait(430);
  assert.equal(await el(".feature-actions a").getAttribute("href"), "/movie/details/4");
  await hit(next);
  await el(".feature .media-placeholder").waitFor();
  assert.equal(await el("h1").textContent(), "Title 5");
  assert.equal(await p.locator(".score").count(), 0);
  await hit(next);
  // Simulate the visibility event deterministically, without changing OS window focus.
  await p.evaluate(() => {
    Object.defineProperty(document, "hidden", { value: true, configurable: true });
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await p.waitForFunction(() => document.documentElement.hasAttribute("data-hidden"));
  await p.evaluate(() => {
    delete document.hidden;
    document.dispatchEvent(new Event("visibilitychange"));
  });
  await hit(".view-all");
  await el(".poster img").evaluate((img) => img.decode());
  const poster = '.poster[href="/tv/details/2"]';
  await hit(poster);
  await el("[data-flight]").waitFor();
  assert.equal(await p.evaluate(() => window.flightDuration), mobile ? 390 : 600);
  assert.equal(await el("h1").textContent(), "Title 2");
  await p.goBack();
  await el(".poster img").evaluate((img) => img.decode());
  assert.equal(await p.locator("[data-flight]").count(), 0);
  await p.goForward();
  await el(".facts").waitFor();
  assert.equal(await p.locator("[data-flight]").count(), 0);
  assert.equal(await el("time").textContent(), "29 February 2024");
  assert.equal(await p.locator(".facts strong").count(), 0);
  await hit(".wordmark");
  await el(".feature").waitFor();
  assert.equal(await p.locator("html[data-opening]").count(), 0);
  fail = true;
  await el(".poster img").evaluate((img) => img.decode());
  await hit(".poster");
  await el("[role=alert]").waitFor();
  assert.equal(await p.locator("[data-flight]").count(), 0);
  fail = false;
  await hit("[role=alert] button");
  await el(".facts").waitFor();
  await p.goto("/movie/details/1");
  await el(".facts").waitFor();
  assert.equal(await p.locator("[data-flight]").count(), 0);

  for (let i = 0; i < 3; i++) {
    await hit(".search-trigger");
    await p.locator("input").fill("Test");
    await el(".search-results").waitFor();
    if (mobile) {
      await p.setViewportSize({ width, height: 300 });
      await wait(150);
      const fit = await p.evaluate(() => {
        const list = document.querySelector(".search-results");
        list.scrollTop = list.scrollHeight;
        const rect = document.querySelector(".dialog-header button").getBoundingClientRect();
        return (
          list.clientHeight > 45 && list.scrollTop > 0 && rect.top >= 0 && rect.bottom <= innerHeight
        );
      });
      assert(fit);
    }
    await p.keyboard.press("Escape");
    await el(".search-trigger:focus").waitFor();
    await p.setViewportSize({ width, height: 844 });
    assert.notEqual(await p.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
  }
  await p.evaluate(() => {
    Element.prototype.animate = undefined;
  });
  await hit(".poster");
  await el(".facts").waitFor();
  assert.equal(await p.locator("[data-flight]").count(), 0);
  await wait(1000);
  assert.equal(
    await p.evaluate(() => document.getAnimations().filter((a) => a.playState === "running").length),
    0,
  );
  assert.deepEqual(errors, []);
  await p.close();
  console.log(
    width,
    "passed rapid slow/broken stills, interrupted transfer, history, hidden event, retry, keyboard height, repeat dialogs, static fallback and cleanup",
  );
}
try {
  for (const width of [1440, 390]) await run(width);
} finally {
  await browser.close();
}
