import { expect, test } from "@playwright/test";

import { FILMS_IN_SEARCH } from "../content/studio";

const SITE = "https://aryanjaiswal.in";
const PAGES = ["/", "/about", "/studio", "/studio/photos", "/studio/tonga-trailer", "/studio/ram-setu", "/studio/ellora", "/projects", "/resume", "/notesbyaryan", "/colophon", "/now", "/work/argus-autoloop", "/work/enterprise-integrations", "/work/production-infra", "/work/aura", "/work/the-wedding-home"];

test("every page has its own canonical, share title, share URL and image", async ({ page }) => {
  const titles = new Set<string>();
  for (const p of PAGES) {
    await page.goto(p);
    const url = p === "/" ? SITE : SITE + p;
    const meta = (k: string) => page.locator(`meta[property="${k}"], meta[name="${k}"]`).first().getAttribute("content");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", url);
    expect(await meta("og:url"), p).toBe(url);
    expect(await meta("og:title"), p).toBe(await page.title());
    expect(await meta("twitter:title"), p).toBe(await page.title());
    // A film is shared with its own cover; every other page with a drawn card.
    const image = p.startsWith("/studio/") ? /\/studio\/.+\.webp/ : /opengraph-image/;
    expect(await meta("og:image"), p).toMatch(image);
    expect(await meta("twitter:image"), p).toMatch(image);
    expect(await meta("og:description"), p).toBe(await meta("description"));
    expect(await page.title(), p).toContain("Aryan Jaiswal");
    await expect(page.locator("h1")).toHaveCount(1);
    titles.add(await page.title());
  }
  expect(titles.size).toBe(PAGES.length);
});

test("structured data: one person, linked by id, and never the private Instagram", async ({ page }) => {
  await page.goto("/about");
  const blocks = (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
  const person = blocks.flatMap((b) => b["@graph"] ?? []).find((n) => n["@type"] === "Person");
  expect(person["@id"]).toBe(`${SITE}/#person`);
  expect(person.sameAs).toContain("https://www.instagram.com/notesbyaryan/");
  expect(blocks.find((b) => b["@type"] === "ProfilePage").mainEntity["@id"]).toBe(person["@id"]);
  expect(await page.content()).not.toMatch(/instagram\.com\/aryanjstar/i);
});

test("sitemap lists every page with a real date", async ({ request }) => {
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of PAGES.filter((p) => FILMS_IN_SEARCH || !p.startsWith("/studio/"))) expect(xml).toContain(`<loc>${p === "/" ? SITE : SITE + p}</loc>`);
  for (const [, d] of xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

test("photos and films are described for image and video search", async ({ page, request }) => {
  const ld = async () => (await page.locator('script[type="application/ld+json"]').allTextContents()).map((t) => JSON.parse(t));
  const xml = await (await request.get("/sitemap.xml")).text();
  for (const p of ["/studio", "/studio/photos"]) {
    await page.goto(p);
    await expect(page.locator('meta[name="robots"]')).toHaveAttribute("content", /max-image-preview:large/);
    const photos = (await ld()).flatMap((b) => b["@graph"] ?? []).filter((n) => n["@type"] === "ImageObject");
    expect(photos.length).toBe(await page.locator(".day img").count());
    for (const photo of photos) {
      expect(photo.creator.name).toBe("Aryan Jaiswal");
      expect(photo.license).toBe(`${SITE}/studio/photos#licence`);
      expect(xml).toContain(`<image:loc>${photo.contentUrl}</image:loc>`);
    }
    // Every page copy and every full file exists.
    const files = await page
      .locator(".day a, .day img, .day video")
      .evaluateAll((els) => els.flatMap((e) => [e.getAttribute("href"), e.getAttribute("src"), e.getAttribute("poster"), ...(e.getAttribute("srcset") ?? "").split(", ").map((c) => c.split(" ")[0])]).filter((f): f is string => !!f));
    const states = await Promise.all([...new Set(files)].map(async (f) => `${(await request.head(f)).status()} ${f}`));
    expect(states.filter((x) => !x.startsWith("200"))).toEqual([]);
  }
  for (const f of ["tonga-trailer", "ram-setu", "ellora"]) {
    await page.goto(`/studio/${f}`);
    const film = (await ld()).find((n) => n["@type"] === "VideoObject");
    for (const k of ["name", "description", "uploadDate", "duration"]) expect(film[k], `${f} ${k}`).toBeTruthy();
    for (const u of [film.thumbnailUrl[0], film.contentUrl]) expect((await request.head(u.replace(SITE, ""))).status(), u).toBe(200);
    expect(xml.includes(film.contentUrl), f).toBe(FILMS_IN_SEARCH);
    const robots = page.locator('meta[name="robots"]').first();
    await expect(robots).toHaveAttribute("content", FILMS_IN_SEARCH ? /max-video-preview/ : /noindex/);
  }
});

test("the photo licence, the old addresses and /favicon.ico that Google asks for all answer", async ({ page, request }) => {
  await page.goto("/studio/photos");
  await expect(page.locator("#licence")).toContainText("© Aryan Jaiswal");
  const icon = await request.get("/favicon.ico");
  expect(icon.status()).toBe(200);
  expect([...(await icon.body()).subarray(0, 4)]).toEqual([0, 0, 1, 0]);
  for (const [from, to] of [["/experience", "/#work"], ["/Aryan_Resume.pdf", "/resume/Aryan-Jaiswal-Resume.pdf"]]) {
    const res = await request.get(from, { maxRedirects: 0 });
    expect(res.status(), from).toBe(308);
    expect(res.headers().location, from).toBe(to);
  }
});
