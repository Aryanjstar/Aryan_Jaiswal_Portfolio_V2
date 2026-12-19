import { expect, test, type Page } from "@playwright/test";

// DESIGN.md §8 catalog: every interactive item has a focus and a touch path, works in both themes,
// and respects reduced motion. (I1 and I6 are hidden by D-22.)

// Budget for the two actions that do real work after a key press (client navigation, View Transition theme swap).
const SLOW_WEBKIT_MS = 15_000;

const pseudoOpacity = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el, "::after").opacity);
const bg = (page: Page, sel: string) => page.locator(sel).first().evaluate((el) => getComputedStyle(el).backgroundColor);

for (const scheme of ["light", "dark"] as const) {
  test.describe(`keyboard (${scheme})`, () => {
    test.use({ colorScheme: scheme, viewport: { width: 1440, height: 900 } });

    test("I2 greeting + I5 status tooltip show on keyboard focus", async ({ page }) => {
      await page.goto("/");
      await page.keyboard.press("Tab"); // switch to keyboard modality
      await page.locator(".greeting-trigger").focus();
      await expect.poll(() => page.locator(".greeting-tip").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
      await page.locator(".status-pill").focus();
      await expect.poll(() => pseudoOpacity(page, ".status-pill")).toBe("1");
    });

    test("I8 experience bullet highlights when its case-study link has focus", async ({ page }) => {
      await page.goto("/");
      await page.keyboard.press("Tab");
      await page.locator(".exp-bullet .exp-cs").first().focus();
      await expect.poll(() => page.locator(".exp-bullet:has(.exp-cs:focus)").evaluate((el) => getComputedStyle(el).boxShadow)).not.toBe("none");
    });

    test("I11 project preview docks on keyboard focus", async ({ page }) => {
      await page.goto("/");
      await page.keyboard.press("Tab");
      await page.locator(".proj-link").nth(1).focus();
      await expect(page.locator(".preview-card")).toHaveClass(/is-on/);
    });

    test("I12 spec focus lights its places; Esc clears", async ({ page }) => {
      await page.goto("/");
      const before = await bg(page, '[data-place~="argus"]');
      await page.locator('.spec[data-spec="python"]').focus();
      await expect.poll(() => bg(page, '[data-place~="argus"]')).not.toBe(before);
      await page.keyboard.press("Escape");
      await expect(page.locator('.spec[data-spec="python"]')).not.toBeFocused();
    });

    test("I14 ⌘K palette: open, filter, Enter navigates, Esc restores focus", async ({ page }) => {
      await page.goto("/");
      await expect(page.getByRole("button", { name: /switch to (dark|light) theme/i })).toBeVisible(); // hydrated
      const trigger = page.getByRole("button", { name: /open command palette \(command k\)/i });
      await trigger.focus();
      await page.keyboard.press("Enter");
      const dialog = page.getByRole("dialog", { name: "Command palette" });
      await expect(dialog).toBeVisible();
      await page.keyboard.press("Escape");
      await expect(dialog).toBeHidden();
      await expect(trigger).toBeFocused();
      await page.keyboard.press("ControlOrMeta+k");
      await expect(dialog).toBeVisible();
      await page.keyboard.type("wedding");
      await page.keyboard.press("Enter");
      // A real client navigation (fetch + render). Emulated WebKit at 3x on a busy CI runner can need 5-8 s; the
      // same timings were measured on main, so the budget is widened rather than the assertion changed.
      await expect(page).toHaveURL(/\/work\/the-wedding-home$/, { timeout: SLOW_WEBKIT_MS });
    });

    test("I15 theme toggle works from the keyboard", async ({ page }) => {
      await page.goto("/");
      const before = await page.locator("html").getAttribute("data-theme");
      await page.getByRole("button", { name: /switch to (dark|light) theme/i }).focus();
      await page.keyboard.press("Enter");
      // The swap runs inside a View Transition, which first snapshots the page: slow in emulated WebKit under load.
      await expect(page.locator("html")).not.toHaveAttribute("data-theme", before ?? "", { timeout: SLOW_WEBKIT_MS });
    });

    test("I17 copy email toast is announced, then leaves", async ({ page, context, browserName }) => {
      if (browserName === "chromium") await context.grantPermissions(["clipboard-read", "clipboard-write"]);
      await page.goto("/");
      await expect(page.getByRole("button", { name: /switch to (dark|light) theme/i })).toBeVisible();
      await page.getByRole("button", { name: /copy email address/i }).first().press("Enter");
      const toast = page.getByRole("status").filter({ hasText: "Copied" });
      await expect(toast).toBeVisible();
      await expect(toast).toBeHidden({ timeout: 4000 });
    });

    test("I18 clicking a diagram stage jumps to its build-log step and lights the stage", async ({ page }) => {
      await page.goto("/work/production-infra");
      await page.locator('.stage-node[data-stage="ec2-discovery"]').click();
      await expect(page).toHaveURL(/#step-ec2-discovery$/);
      await expect.poll(() => bg(page, '.stage-node[data-stage="ec2-discovery"]')).toBe("rgb(0, 113, 227)");
    });

    test("I21 typing “ship” toggles debug mode", async ({ page }) => {
      await page.goto("/");
      await page.locator("body").click({ position: { x: 5, y: 400 } });
      await page.keyboard.type("ship");
      await expect(page.locator("html")).toHaveAttribute("data-debug", "");
      await page.keyboard.type("ship");
      await expect(page.locator("html")).not.toHaveAttribute("data-debug", "");
    });
  });
}

test.describe("touch", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("I2 tap pins the greeting; I7 tap pins a highlight; scope notes visible without hover", async ({ page }) => {
    await page.goto("/");
    await page.locator(".greeting-trigger").tap();
    await expect(page.locator(".greeting")).toHaveAttribute("data-pinned", "true");
    const card = page.locator(".hl-card").first();
    await card.scrollIntoViewIfNeeded();
    await expect(card.locator(".hl-note")).toBeVisible();
    await card.tap();
    await expect(card).toHaveAttribute("aria-pressed", "true");
  });

  test("I12 tap pins a spec (focus), I19 music card buttons reachable, ⌘K opens from the search icon", async ({ page }) => {
    await page.goto("/");
    // On phones the spec groups are disclosures (D-58): open the group, then the same check as before.
    await page.getByRole("button", { name: /^Cloud & DevOps/ }).tap();
    await page.locator('.spec[data-spec="docker"]').tap();
    await expect(page.locator('.spec[data-spec="docker"]')).toBeFocused();
    await page.getByRole("button", { name: "Open command palette", exact: true }).tap();
    await expect(page.getByRole("dialog", { name: "Command palette" })).toBeVisible();
    await page.goto("/notesbyaryan");
    await expect(page.getByRole("link", { name: /watch on instagram/i }).first()).toBeVisible();
  });
});

test.describe("phone layout (D-58)", () => {
  test.use({ viewport: { width: 390, height: 844 }, hasTouch: true, isMobile: true });

  test("the homepage stays short, and Show more opens its items", async ({ page }) => {
    await page.goto("/");
    // 26.9 screens before D-58, about 14.3 after; fail if it creeps back up.
    expect(await page.evaluate(() => document.documentElement.scrollHeight)).toBeLessThan(15 * 844);
    expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBe(390);

    const list = page.locator("section", { has: page.getByRole("heading", { name: "Built on the side." }) }).locator("[data-more]");
    const more = list.getByRole("button", { name: /^Show \d+ more/ });
    await more.scrollIntoViewIfNeeded();
    await expect(more).toHaveAttribute("aria-expanded", "false");
    const extra = list.locator("li[data-more-extra]");
    expect(await extra.count()).toBeGreaterThan(0);
    await expect(extra.first()).toBeHidden();
    await more.tap();
    await expect(list.getByRole("button", { name: /^Show less/ })).toHaveAttribute("aria-expanded", "true");
    for (const li of await extra.all()) await expect(li).toBeVisible();
  });

  test("swipe galleries show where you are", async ({ page }) => {
    await page.goto("/");
    const row = page.locator("#work-tiles");
    await row.scrollIntoViewIfNeeded();
    const count = page.locator("#work-tiles + .m-count");
    await expect(count).toContainText("1 / 5");
    await row.evaluate((el) => el.scrollTo({ left: el.scrollWidth, behavior: "instant" }));
    await expect(count).toContainText("5 / 5");
  });
});

test.describe("desktop trim (D-61)", () => {
  test.use({ viewport: { width: 1440, height: 900 } });

  test("Exotel shows five bullets, then Show 5 more opens the rest", async ({ page }) => {
    await page.goto("/");
    const list = page.locator("#work [data-more]").first();
    const more = list.getByRole("button", { name: "Show 5 more" });
    await more.scrollIntoViewIfNeeded();
    const desk = list.locator("[data-more-desk]");
    const phoneOnly = list.locator("[data-more-extra]:not([data-more-desk])");
    expect(await phoneOnly.count()).toBeGreaterThan(0);
    for (const el of await phoneOnly.all()) await expect(el).toBeVisible();
    await expect(desk.first()).toBeHidden();
    await more.click();
    await expect(list.getByRole("button", { name: "Show less" })).toHaveAttribute("aria-expanded", "true");
    for (const el of await desk.all()) await expect(el).toBeVisible();
  });

  test("How I ship: every step becomes active as it is scrolled to", async ({ page }) => {
    await page.goto("/");
    const steps = page.locator(".ship-step");
    const n = await steps.count();
    for (let i = 0; i < n; i++) {
      await steps.nth(i).evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(steps.nth(i)).not.toHaveClass(/ship-dim/);
    }
  });

  test("spec icons come from the cached sprite", async ({ page, request }) => {
    await page.goto("/");
    const href = await page.locator("#specs svg use").first().getAttribute("href");
    expect(href).toMatch(/^\/icons\/specs\.svg\?v=\w+#/);
    const res = await request.get(href!.split("#")[0]);
    expect(res.ok()).toBe(true);
    expect(res.headers()["content-type"]).toContain("image/svg+xml");
    expect(await res.text()).toContain(`id="${href!.split("#")[1]}"`);
  });

  for (const scheme of ["light", "dark"] as const) {
    test(`the page scrollbar follows the ${scheme} theme`, async ({ page }) => {
      await page.emulateMedia({ colorScheme: scheme });
      await page.goto("/");
      const sc = await page.evaluate(() => getComputedStyle(document.documentElement).scrollbarColor);
      expect(sc).toBe(scheme === "light" ? "rgb(193, 193, 198) rgb(255, 255, 255)" : "rgb(85, 85, 90) rgb(18, 18, 20)");
    });
  }
});

test.describe("globe (D-59)", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("click names the country, Enter names the one in front, Esc clears", async ({ page }) => {
    await page.goto("/");
    await page.locator("#contact").scrollIntoViewIfNeeded();
    const globe = page.locator(".globe-box");
    await globe.scrollIntoViewIfNeeded();
    const live = page.locator(".globe-box [aria-live]");
    // At rest (no spin under reduced motion) the point in front is in southern India.
    const box = (await globe.boundingBox())!;
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await expect(live).toHaveText(/^India, [\d,]+ km from Bangalore$/);
    await expect(page.locator(".globe-chip")).toContainText("India");
    await page.keyboard.press("Escape");
    await expect(live).toHaveText("");
    await globe.focus();
    await page.keyboard.press("Enter");
    await expect(live).toHaveText(/^India, /);
    await page.keyboard.press("Escape");
    await expect(live).toHaveText("");
  });
});

test.describe("reduced motion", () => {
  test.use({ reducedMotion: "reduce", viewport: { width: 1440, height: 900 } });

  test("loops stop, typing and counting are skipped", async ({ page }) => {
    await page.goto("/notesbyaryan");
    expect(await page.locator(".vinyl-disc").evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    expect(await page.locator(".music-float").first().evaluate((el) => getComputedStyle(el).animationName)).toBe("none");
    await page.goto("/");
    await page.locator(".terminal").scrollIntoViewIfNeeded();
    await expect(page.locator(".terminal")).toContainText("open to new roles");
    await expect(page.locator(".hl-card").first()).toContainText("10+");
    // Key-phrase highlight is invisible at rest (it only sweeps in on hover).
    expect(await page.locator(".marker").first().evaluate((el) => getComputedStyle(el).backgroundSize)).toBe("0% 100%");
    expect(await page.locator(".status-dot").first().evaluate((el) => getComputedStyle(el, "::after").animationName)).toBe("none");
  });
});

test("no `transition: all` and no ease-in in the shipped CSS", async ({ page, request }) => {
  await page.goto("/");
  const hrefs = await page.locator('link[rel="stylesheet"]').evaluateAll((ls) => ls.map((l) => (l as HTMLLinkElement).href));
  const css = (await Promise.all(hrefs.map(async (h) => (await request.get(h)).text()))).join("\n");
  expect(css).not.toMatch(/transition:\s*all/);
  expect(css).not.toMatch(/(^|[\s,:])ease-in(?!-out)[\s;,)]/);
});

test("looping sections pause when offscreen", async ({ page }) => {
  await page.goto("/");
  await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
  await expect(page.locator("section.spot")).toHaveAttribute("data-paused", "");
});
