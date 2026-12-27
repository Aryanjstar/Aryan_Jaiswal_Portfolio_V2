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
  // The first three have a page of their own; the simple ones link to the file.
  const links = await page.locator(".stage-play, a.film").evaluateAll((a) => a.map((x) => x.getAttribute("href")!));
  expect(links).toEqual(["/studio/tonga-trailer", "/studio/ram-setu", "/studio/ellora", "/studio/lock.mp4", "/studio/fridge.mp4"]);
  for (const f of links) expect((await request.head(f.endsWith(".mp4") ? f : `${f}.mp4`)).status(), f).toBe(200);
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

test("a photo opens large, moves with buttons and arrow keys, and gives focus back", async ({ page }) => {
  await page.goto("/studio");
  const tile = page.getByRole("link", { name: /^Open photo: A fishing boat/ });
  await tile.click();
  const dialog = page.getByRole("dialog");
  await expect(dialog.getByRole("img")).toHaveAttribute("src", "/studio/day/kanyakumari-sunrise-boat-full.webp");
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog).toContainText("6:12 am, Rameshwaram");
  await page.keyboard.press("ArrowLeft");
  await expect(dialog).toContainText("6:01 am, Kanyakumari");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(tile).toBeFocused();
});

test("clips play only on screen, and one button pauses them", async ({ page }) => {
  await page.goto("/studio");
  const clip = page.locator('.day video[src*="birds-over"]');
  const paused = () => clip.evaluate((v: HTMLVideoElement) => v.paused);
  expect(await paused()).toBe(true);
  await clip.scrollIntoViewIfNeeded();
  await clip.evaluate((v) => v.scrollIntoView({ block: "center" }));
  await expect.poll(paused).toBe(false);
  await page.evaluate(() => scrollTo(0, 0));
  await expect.poll(paused).toBe(true);
  await clip.evaluate((v) => v.scrollIntoView({ block: "center" }));
  await expect.poll(paused).toBe(false);
  await page.getByRole("button", { name: "Pause the clips" }).click();
  await expect.poll(paused).toBe(true);
});

test("with reduced motion no clip starts until asked", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/studio");
  const clip = page.locator('.day video[src*="birds-over"]');
  await clip.evaluate((v) => v.scrollIntoView({ block: "center" }));
  await page.waitForTimeout(600);
  expect(await clip.evaluate((v: HTMLVideoElement) => v.paused)).toBe(true);
  await page.getByRole("button", { name: "Play the clips" }).click();
  await clip.evaluate((v) => v.scrollIntoView({ block: "center" }));
  await expect.poll(() => clip.evaluate((v: HTMLVideoElement) => v.paused)).toBe(false);
});

test("the full gallery groups its shots, steps from one group to the next, and gives focus back", async ({ page }) => {
  await page.goto("/studio");
  await page.getByRole("link", { name: "See all photos and clips", exact: true }).click();
  await expect(page).toHaveURL(/\/studio\/photos$/);
  await expect(page.locator(".day-title")).toHaveText(["Dawn", "Daylight", "Evening", "Temples and festivals at night", "The city after dark"]);
  await page.locator(".day").first().locator("li a").last().click();
  const dialog = page.getByRole("dialog");
  await expect(dialog).toContainText("Kanyakumari");
  await dialog.getByRole("button", { name: "Next" }).click();
  await expect(dialog).toContainText("Nandi Hills");
  await page.keyboard.press("Escape");
  await expect(page.locator(".day").nth(1).locator("li a").first()).toBeFocused();
});
