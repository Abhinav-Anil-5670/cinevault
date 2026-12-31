// Run against a local production preview built in proxy mode. No real API key is needed.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const { chromium } = createRequire(import.meta.url)("playwright-core");
const baseURL = process.env.CINEVAULT_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({ channel: "chrome" });
const page = await browser.newPage({ baseURL, reducedMotion: "reduce" });
page.setDefaultTimeout(5000);
const errors = [];
page.on("pageerror", (error) => errors.push(error.message));
page.on("console", (message) => {
  if (message.type() === "error" && !message.text().includes("503")) errors.push(message.text());
});
const long = "A very long name featuring " + "Unbroken".repeat(14);
const movie = { id: 1, title: long, media_type: "movie", overview: long, poster_path: "/missing.jpg" };
const tv = { id: 2, name: "Series", media_type: "tv", overview: "Series overview" };
const person = { id: 3, media_type: "person", name: long, biography: long, also_known_as: [long] };
const items = [movie, tv, { ...movie, id: 4 }];
const requests = [];
let fail = false;
let empty = false;
await page.route("https://image.tmdb.org/**", (route) =>
  route.fulfill({ contentType: "image/jpeg", body: "invalid" }),
);
await page.route("https://www.youtube-nocookie.com/**", (route) => route.fulfill({ body: "" }));
await page.route("**/api/tmdb/**", async (route) => {
  const url = new URL(route.request().url());
  const path = url.pathname.slice("/api/tmdb/".length);
  requests.push(path);
  if (fail) return route.fulfill({ status: 503, json: {} });
  let json = { results: items, total_pages: 1, total_results: 3 };
  if (path === "search/multi") {
    const query = url.searchParams.get("query");
    if (query === "slow") await new Promise((resolve) => setTimeout(resolve, 650));
    json = { results: query === "new" ? [tv, person] : [] };
  } else if (/^(movie|tv|person)\/\d+/.test(path)) {
    const [type, id, extra] = path.split("/");
    const entry = { movie, tv, person }[type];
    json = {
      videos: { results: type === "movie" ? [{ key: "sample", site: "YouTube", type: "Trailer" }] : [] },
      external_ids: { wikidata_id: "Q1", imdb_id: "tt1" },
      translations: { translations: [{ english_name: "English" }] },
      watch: { results: {} },
      recommendations: { results: [] },
      similar: { results: [tv] },
      movie_credits: { cast: [movie] },
      combined_credits: { cast: [tv] },
      tv_credits: { cast: [tv] },
    }[extra] || { ...entry, id: Number(id) };
  } else if (empty) json.results = [];
  else if (url.searchParams.has("page")) {
    const more = url.searchParams.get("page") === "2";
    const entry = path.startsWith("person") ? person : path.startsWith("tv") ? tv : movie;
    json = {
      total_results: 21,
      total_pages: 2,
      results: more
        ? [entry, { ...entry, id: 55 }]
        : Array.from({ length: 20 }, (_, index) => ({ ...entry, id: index + 1 })),
    };
  }
  await route.fulfill({ json });
});

const $ = (selector) => page.locator(selector);
const label = (name) => page.getByLabel(name, { exact: true });
const go = async (route, ready) => {
  await page.goto(route);
  await $(ready).first().waitFor();
};
const routes = {
  "/": ".feature",
  "/trending": ".poster",
  "/popular": ".poster",
  "/movie": ".poster",
  "/tvshows": ".poster",
  "/people": ".poster",
  "/movie/details/1": ".identity",
  "/tv/details/2": ".identity",
  "/people/details/3": ".filmography",
  "/missing": "main h1",
};
try {
  for (const [route, ready] of Object.entries(routes)) {
    await go(route, ready);
    for (const width of [320, 360, 390, 430, 768, 844, 1024, 1280, 1440, 1920]) {
      await page.setViewportSize({ width, height: width === 844 ? 390 : 860 });
      const layout = await page.evaluate(() => {
        const clipped = [
          ...document.querySelectorAll(
            "h1,h2,h3,.feature,.preview,.identity,.controls,.poster,.synopsis",
          ),
        ].filter(
          (el) =>
            el.scrollWidth > el.clientWidth + 1 ||
            (getComputedStyle(el).overflowY !== "visible" && el.scrollHeight > el.clientHeight + 1),
        );
        const controls = [...document.querySelectorAll("button, select, a")].filter(
          (el) => el.offsetWidth && !el.closest(".media-rail,.filmography"),
        );
        const intersects = controls.some((el, i) =>
          controls.slice(i + 1).some((other) => {
            const a = el.getBoundingClientRect(),
              b = other.getBoundingClientRect();
            return (
              a.left < b.right - 1 &&
              a.right > b.left + 1 &&
              a.top < b.bottom - 1 &&
              a.bottom > b.top + 1
            );
          }),
        );
        return {
          overflow: document.documentElement.scrollWidth > innerWidth,
          clipped: clipped.map((el) => [
            el.className,
            el.scrollWidth - el.clientWidth,
            el.scrollHeight - el.clientHeight,
            getComputedStyle(el).overflow,
          ]),
          intersects,
        };
      });
      assert.deepEqual(
        layout,
        { overflow: false, clipped: [], intersects: false },
        route + " " + width + " " + JSON.stringify(layout),
      );
    }
    console.log("10 widths", route);
  }

  await go("/", ".feature");
  assert.equal(await page.evaluate(() => document.getAnimations().length), 0);
  await $(".poster .media-placeholder").first().waitFor();
  await label("Next feature").click();
  assert.equal(await $("h1").innerText(), "SERIES");
  await label("Previous feature").click();
  await Promise.all([
    page.waitForResponse((r) => r.url().endsWith("/trending/tv/day")),
    label("Trending category").selectOption("tv"),
  ]);
  await page.keyboard.press("/");
  const input = $('input[type="search"]');
  await input.fill("populated");
  await page.keyboard.press("Escape");
  await $("dialog").waitFor({ state: "detached" });
  await label("Open search").click();
  await input.fill("slow");
  await page.waitForTimeout(310);
  await input.fill("new");
  await page.waitForTimeout(800);
  assert.equal(await $(".search-results a").count(), 2);
  await label("Clear search").click();
  await input.fill("empty");
  await page.getByText("No matching results.").waitFor();
  await input.fill("new");
  await $(".search-results a").first().waitFor();
  await page.keyboard.press("ArrowDown");
  await page.keyboard.press("Enter");
  await page.waitForURL("**/tv/details/2");
  await page.getByText("No trailer available.").waitFor();
  await page.goBack();
  await $(".feature").waitFor();
  await page.goForward();
  await $(".identity").waitFor();
  await go("/movie/details/1", ".trailer-trigger");
  await $(".trailer-trigger").click();
  assert.match(await $("iframe").getAttribute("src"), /embed\/sample$/);
  assert.equal(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
  await page.keyboard.press("Escape");
  await $("dialog").waitFor({ state: "detached" });
  assert.equal(await $(".trailer-trigger:focus").count(), 1);
  assert.notEqual(await page.evaluate(() => getComputedStyle(document.body).overflow), "hidden");
  await $(".media-rail a").first().click();
  await page.waitForURL("**/tv/details/2");
  await go("/people/details/3", ".filmography");
  await label("Credit category").selectOption("tv");
  await $(".filmography a").first().click();
  await page.waitForURL("**/tv/details/2");

  await page.setViewportSize({ width: 390, height: 844 });
  await label("Open navigation").click();
  await page.keyboard.press("Escape");
  await $(".menu-trigger:focus").waitFor();
  await label("Open navigation").click();
  await $("dialog a[href='/trending']").click();
  await $(".poster").first().waitFor();
  await label("Category").selectOption("tv");
  await label("Duration").selectOption("week");
  await $(".poster").first().waitFor();
  assert(requests.includes("trending/tv/week"));
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await $(".poster").nth(20).waitFor();
  assert.equal(await $(".poster").count(), 21);
  for (const [route, option, expected] of [
    ["/movie", "upcoming", "movie/upcoming"],
    ["/tvshows", "top_rated", "tv/top_rated"],
    ["/popular", "tv", "tv/popular"],
  ]) {
    await go(route, ".poster");
    await label("Category").selectOption(option);
    await $(".poster").first().waitFor();
    assert(requests.includes(expected));
  }
  await page.getByText("Load more").click();
  await $(".poster").nth(20).waitFor();
  empty = true;
  await go("/people", ".status-message");
  empty = false;
  fail = true;
  await go("/", "[role=alert]");
  fail = false;
  await page.getByText("Try again").click();
  await $(".feature").waitFor();
  assert.deepEqual(errors, []);
  console.log(
    "Navigation, search races, filters, deduplication, infinite scroll, load more, retries, dialogs, keyboard, fallback art, related titles and reduced motion passed",
  );
} finally {
  await browser.close();
}
