import { expect, test } from "@playwright/test";

const SITE = "https://aryanjaiswal.in";
const PAGES = ["/", "/about", "/studio", "/projects", "/resume", "/notesbyaryan", "/colophon", "/now", "/work/argus-autoloop", "/work/enterprise-integrations", "/work/production-infra", "/work/aura", "/work/the-wedding-home"];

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
    expect(await meta("og:image"), p).toMatch(/opengraph-image/);
    expect(await meta("twitter:image"), p).toMatch(/opengraph-image/);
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
  for (const p of PAGES) expect(xml).toContain(`<loc>${p === "/" ? SITE : SITE + p}</loc>`);
  for (const [, d] of xml.matchAll(/<lastmod>(.*?)<\/lastmod>/g)) expect(d).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});
