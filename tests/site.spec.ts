import { expect, type Page, test } from "@playwright/test";
import { profile } from "../lib/profile";
import { projects } from "../lib/projects";

const caption = (page: Page) => page.locator('[data-caption="shown"]');
const cover = (page: Page, name: string) => page.locator(".cover:not([inert])").and(page.getByLabel(`${name} case study`));

async function expectOpen(page: Page, name: string) {
  await expect(caption(page).getByRole("heading")).toHaveText(name);
  await expect(cover(page, name)).toBeInViewport({ ratio: 0.9 });
}

projects.forEach(({ name, slug }, index) => {
  test(`${name} opens by pointer and leads to its case study`, async ({ page, isMobile }) => {
    await page.goto("/");
    await expectOpen(page, projects[0].name);
    // A phone shows only the neighbours of the open box, so walk along the shelf.
    for (const step of isMobile ? projects.slice(1, index + 1) : [projects[index]]) {
      const spine = page.getByRole("button", { name: `Show ${step.name}` });
      await (isMobile ? spine.tap() : spine.click());
      await expectOpen(page, step.name);
    }
    await (isMobile ? cover(page, name).tap() : cover(page, name).click());
    await expect(page).toHaveURL(`/work/${slug}`);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  });
});

test("arrow keys move along the shelf and Enter opens the case study", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: `Show ${projects[0].name}` }).focus();
  for (const { name } of projects.slice(1)) {
    await page.keyboard.press("ArrowRight");
    await expectOpen(page, name);
    await expect(page.getByRole("button", { name: `Show ${name}` })).toBeFocused();
  }
  await page.keyboard.press("ArrowRight");
  await expectOpen(page, projects.at(-1)!.name);
  await page.keyboard.press("ArrowLeft");
  await expectOpen(page, projects.at(-2)!.name);
  await page.keyboard.press("Tab");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(`/work/${projects.at(-2)!.slug}`);
});

test("a swipe moves one box without opening it", async ({ page, isMobile }) => {
  test.skip(!isMobile, "touch only");
  await page.goto("/");
  const box = (await cover(page, projects[0].name).boundingBox())!;
  const touch = await page.context().newCDPSession(page);
  const y = box.y + box.height / 2;
  const at = (x: number) => [{ x, y }];
  await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: at(250) });
  for (const x of [220, 180, 140, 100]) await touch.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: at(x) });
  await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
  await expectOpen(page, projects[1].name);
  await expect(page).toHaveURL("/");
});

test("reduced motion switches boxes without a transition", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "Next project" }).click();
  await expectOpen(page, projects[1].name);
  const running = await page.evaluate(() => document.getAnimations().filter((a) => a.effect?.getTiming().duration !== 0 && (a.effect as KeyframeEffect).target?.closest(".shelf")).length);
  expect(running).toBe(0);
});

for (const path of ["/", ...projects.map((p) => `/work/${p.slug}`)]) {
  test(`${path} loads cleanly, fits the screen and links correctly`, async ({ page, request }) => {
    const problems: string[] = [];
    page.on("console", (m) => m.type() === "error" && problems.push(m.text()));
    page.on("pageerror", (e) => problems.push(e.message));
    page.on("response", (r) => r.status() >= 400 && problems.push(`${r.status()} ${r.url()}`));
    await page.goto(path);

    const broken = await page.evaluate(async () => {
      const images = [...document.images];
      images.forEach((i) => (i.loading = "eager"));
      await Promise.all(images.map((i) => i.decode().catch(() => {})));
      return images.filter((i) => !i.naturalWidth).map((i) => i.src);
    });
    expect(broken).toEqual([]);

    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);

    const hrefs = await page.locator("a").evaluateAll((all) => all.map((a) => a.getAttribute("href")!));
    for (const href of new Set(hrefs.filter((h) => h.startsWith("/")))) {
      expect((await request.get(href)).status(), href).toBe(200);
    }
    const project = projects.find((p) => path.endsWith(`/${p.slug}`));
    const expected = [`mailto:${profile.email}`, profile.github, profile.linkedin, profile.resume, ...(project?.links.map((l) => l.href) ?? [])];
    expect(hrefs).toEqual(expect.arrayContaining(expected));
    expect(problems).toEqual([]);
  });
}
