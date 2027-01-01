// Run against the proxy-mode production preview using installed Chrome.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const browser = await chromium.launch({ channel: "chrome" });
const baseURL = process.env.CINEVAULT_URL || "http://127.0.0.1:4173";
const titles = Array.from({ length: 6 }, (_, i) => ({
  id: i + 1, media_type: "movie", title: "Feature " + (i + 1),
  backdrop_path: "/still" + (i + 1) + ".svg", overview: "A featured film.",
}));

async function testSpotlight(width) {
  const touch = width < 800;
  const page = await browser.newPage({
    baseURL, viewport: { width, height: 720 }, hasTouch: touch, isMobile: width < 600,
  });
  const errors = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.clock.install();
  let items = titles;
  try {
    await page.route("https://image.tmdb.org/**", route => route.fulfill({
      contentType: "image/svg+xml",
      body: '<svg xmlns="http://www.w3.org/2000/svg" width="640" height="360"><rect width="640" height="360" fill="#24464a"/></svg>',
    }));
    await page.route("**/api/tmdb/**", route => {
      const [, id, extra] = new URL(route.request().url()).pathname.slice("/api/tmdb/".length).split("/");
      const json = /^\d+$/.test(id) && !extra ? titles[Number(id) - 1] :
        extra === "translations" ? { translations: [] } : { results: items };
      return route.fulfill({ json });
    });
    const heading = page.locator(".feature h1");
    const next = '[aria-label="Next feature"]';
    const previous = '[aria-label="Previous feature"]';
    const progress = () => page.locator(".frames").evaluate(el => Number(el.style.getPropertyValue("--progress")));
    const run = ms => page.clock.runFor(ms);
    const expectSlide = async index => {
      await heading.and(page.getByText(titles[index].title, { exact: true })).waitFor();
      assert.deepEqual(await page.locator(".preview h2").allTextContents(), [
        titles[(index + 1) % 6].title, titles[(index + 2) % 6].title,
      ]);
      assert.equal(await page.locator(".feature-actions a").getAttribute("href"), "/movie/details/" + (index + 1));
      assert.equal(await page.locator(".frames i").nth(index).getAttribute("class"), "selected");
    };
    const click = selector => page.locator(selector).evaluate(el => el.click());
    const expectPaused = async () => {
      await page.locator('.feature-body[aria-live="polite"]').waitFor();
      const before = await progress();
      await run(6200);
      assert.equal(await progress(), before);
    };

    await page.goto("/");
    await expectSlide(0);
    await run(2400);
    assert.ok(await progress() > 0.3 && await progress() < 0.55);
    await run(2700);
    await expectSlide(0);
    await run(1000);
    await expectSlide(1);
    assert.ok(await progress() < 0.18);
    assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth));
    const actionFit = await page.locator(".feature-actions").evaluate(row => {
      const bounds = row.getBoundingClientRect();
      if (Math.abs(row.children[0].offsetTop - row.children[1].offsetTop) > 2) return false;
      return [...row.querySelectorAll("a,button")].every(control => {
        const rect = control.getBoundingClientRect();
        return rect.left >= bounds.left && rect.right <= bounds.right + 1;
      });
    });
    assert.ok(actionFit);

    await run(2200);
    await click(next);
    await expectSlide(2);
    assert.ok(await progress() < 0.1);
    await run(4800);
    await expectSlide(2);
    await click(previous);
    await expectSlide(1);
    await page.evaluate(([left, right]) => {
      for (const selector of [left, left, left, right]) document.querySelector(selector).click();
    }, [previous, next]);
    await expectSlide(5);
    await click(next);
    await expectSlide(0);
    await run(2200);
    await click('[aria-label="Pause spotlight"]');
    await expectPaused();
    await click('[aria-label="Play spotlight"]');
    await run(2800);
    await expectSlide(0);
    await run(1200);
    await expectSlide(1);

    if (!touch) {
      await page.locator(".feature").hover();
      await expectPaused();
      await page.mouse.move(3, 3);
      await page.locator(next).focus();
      await expectPaused();
      await page.locator(next).evaluate(el => el.blur());
    }

    const visibility = hidden => page.evaluate(value => {
      if (value) Object.defineProperty(document, "hidden", { configurable: true, value });
      else delete document.hidden;
      document.dispatchEvent(new Event("visibilitychange"));
    }, hidden);
    await run(700);
    await visibility(true);
    await expectPaused();
    await visibility(false);
    const generation = await progress();
    await page.evaluate(() => {
      document.body.style.paddingBottom = "200vh";
      scrollTo({ top: document.body.scrollHeight, behavior: "instant" });
    });
    await expectPaused();
    await page.evaluate(() => scrollTo({ top: 0, behavior: "instant" }));
    await page.locator('.feature-body[aria-live="off"]').waitFor();
    await run(500);
    assert.ok(await progress() > generation);

    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.getByRole("button", { name: "Play spotlight" }).waitFor();
    await expectPaused();
    await click(previous);
    await expectSlide(0);
    assert.equal(await progress(), 0);
    await click('[aria-label="Play spotlight"]');
    await run(6200);
    await expectSlide(1);
    await page.reload();
    await expectSlide(0);
    await page.getByRole("button", { name: "Play spotlight" }).waitFor();
    await expectPaused();

    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.getByRole("button", { name: "Pause spotlight" }).waitFor();
    await run(500);
    const oldFrames = await page.locator(".frames").elementHandle();
    await page.locator(".preview").first().evaluate(el => el.click());
    await page.waitForURL("**/movie/details/2");
    const oldProgress = await oldFrames.evaluate(el => el.style.getPropertyValue("--progress"));
    await run(6500);
    assert.equal(await oldFrames.evaluate(el => el.style.getPropertyValue("--progress")), oldProgress);
    assert.match(page.url(), /\/movie\/details\/2$/);

    items = titles.slice(0, 1);
    await page.goto("/");
    await heading.waitFor();
    assert.equal(await page.locator(".mosaic button").count(), 0);
    await run(6500);
    assert.equal(await heading.textContent(), titles[0].title);
    items = [];
    await page.reload();
    await page.getByText("No featured titles are available.").waitFor();
    assert.equal(await page.locator(".mosaic").count(), 0);
    assert.deepEqual(errors, []);
    console.log(width, "px passed autoplay, progress, synchronized slides, arrows, wrap, pauses, reduced motion and cleanup");
  } finally {
    await page.close();
  }
}

try {
  await Promise.all([320, 390, 768, 1440].map(testSpotlight));
} finally {
  await browser.close();
}
