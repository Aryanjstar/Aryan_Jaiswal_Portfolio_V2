import { expect, test } from "@playwright/test";

test("a film plays over the page, downloads nothing before that, and gives focus back", async ({ page }) => {
  const films: string[] = [];
  page.on("request", (r) => /\/studio\/(?!cable).*\.mp4/.test(r.url()) && films.push(r.url()));
  await page.goto("/studio");
  await page.waitForLoadState("networkidle");
  expect(films).toEqual([]);
  const film = page.getByRole("link", { name: /Ram Setu/ });
  await film.click();
  await expect(page.getByRole("dialog")).toBeVisible();
  const player = page.locator("dialog video");
  await expect(player).toHaveAttribute("src", "/studio/ram-setu.mp4");
  await expect.poll(() => player.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(0);
  await page.getByRole("button", { name: "Close" }).click();
  await expect(player).toHaveCount(0);
  await expect(film).toBeFocused();
});

test("documentaries come before the simple films, and every film file exists", async ({ page, request }) => {
  await page.goto("/studio");
  const files = await page.locator('a[href^="/studio/"][href$=".mp4"]').evaluateAll((a) => a.map((x) => x.getAttribute("href")!));
  expect(files).toEqual(["tonga-trailer", "ram-setu", "ellora", "lock", "fridge"].map((f) => `/studio/${f}.mp4`));
  for (const f of files) expect((await request.head(f)).status(), f).toBe(200);
});

test("the opening clip stops by itself within 5 seconds, and reduced motion gets the still", async ({ page }) => {
  await page.goto("/studio");
  const clip = page.locator(".stage-clip");
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.duration)).toBeLessThan(5);
  expect(await clip.evaluate((v: HTMLVideoElement) => v.loop)).toBe(false);
  await page.emulateMedia({ reducedMotion: "reduce" });
  await expect(clip).toBeHidden();
  await expect(page.locator(".stage-still")).toBeVisible();
});
