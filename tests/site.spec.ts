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

/** The boxes fall in when the page loads. Wait until the open one stands on the dock. */
async function landed(page: Page) {
  const box = page.locator(".box").first();
  await expect.poll(() => box.evaluate((el: HTMLElement) => el.style.animationName + el.style.getPropertyValue("--lift"))).toBe("none");
}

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
  await landed(page);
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

test("the feeder runs its cycle and the pond moves until paused", async ({ page }) => {
  await page.goto("/");
  const pond = page.locator(".water > canvas");
  const picture = () => pond.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const pellets = () =>
    pond.evaluate((c: HTMLCanvasElement) => {
      const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
      let n = 0;
      for (let i = 0; i < data.length; i += 4) if (data[i] === 233 && data[i + 1] === 184 && data[i + 2] === 114) n++;
      return n;
    });
  expect(await pellets()).toBe(0);
  await page.getByRole("button", { name: "Feed the fish" }).first().click();
  await expect(page.getByRole("button", { name: "Feeding" })).toBeVisible();
  await expect.poll(pellets).toBeGreaterThan(20);
  await expect(page.getByRole("button", { name: "Feed the fish" })).toHaveCount(2, { timeout: 10_000 });
  await expect.poll(pellets, { timeout: 20_000 }).toBe(0);

  await page.getByRole("button", { name: "Pause the fish" }).first().click();
  await page.waitForTimeout(1000);
  const before = await picture();
  await page.waitForTimeout(300);
  expect(await picture()).toBe(before);
});

test("reduced motion keeps the fish still and hides the feeder", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await expect(page.getByRole("button", { name: /Feed the fish|Push me in/ })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /Take the bait/ })).toHaveCount(0);
  await expect(page.locator("[data-letter]")).toHaveCount(0);
  const picture = () => page.locator(".water > canvas").evaluate((c: HTMLCanvasElement) => c.toDataURL());
  const before = await picture();
  await page.waitForTimeout(400);
  expect(await picture()).toBe(before);
});

test("the boxes land and the intro photo survives a trip into the pond", async ({ page }) => {
  await page.goto("/");
  await expectOpen(page, projects[0].name);
  await landed(page);

  const photo = page.getByAltText("Jezerwel Griño, smiling");
  const home = await photo.boundingBox();
  await page.getByRole("button", { name: "Push me in" }).click();
  await expect(photo).toBeHidden();
  await expect(photo).toBeVisible();
  await expect.poll(() => photo.boundingBox(), { timeout: 10_000 }).toEqual(home);
  await expect(page.locator("body > i")).toHaveCount(0);
});

test("the finger fires fish food and the letters stay one heading", async ({ page }) => {
  await page.goto("/");
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(page.getByRole("heading", { name: "Hire me." })).toBeInViewport();
  const letter = page.locator("[data-letter]").first();
  await letter.click();
  await page.getByRole("button", { name: "Fire fish food" }).click();
  await expect
    .poll(() =>
      page.locator(".water > canvas").evaluate((c: HTMLCanvasElement) => {
        const { data } = c.getContext("2d")!.getImageData(0, 0, c.width, c.height);
        for (let i = 0; i < data.length; i += 4) if (data[i] === 233 && data[i + 1] === 184 && data[i + 2] === 114) return true;
        return false;
      }),
    )
    .toBe(true);
});

test("the Hire me letters never cover the section above and always land", async ({ page }) => {
  await page.goto("/");
  const letters = page.locator("[data-letter]");
  await expect(letters).toHaveCount(7);
  // Letters that are showing above the top edge of their own section, sampled on every frame.
  await page.evaluate(() => {
    const seen = { strays: 0 };
    Object.assign(window, { seen });
    const footer = document.querySelector<HTMLElement>("#contact")!;
    const clips = getComputedStyle(footer).overflowY === "clip";
    const look = () => {
      const edge = footer.getBoundingClientRect().top;
      for (const l of document.querySelectorAll<HTMLElement>("[data-letter]")) {
        if (!clips && getComputedStyle(l).visibility === "visible" && l.getBoundingClientRect().top < edge) seen.strays++;
      }
      requestAnimationFrame(look);
    };
    look();
  });
  const go = (selector: string) => page.locator(selector).evaluate((el) => el.scrollIntoView({ block: "end", behavior: "instant" }));
  await go("section:has(> h2:text-is('Skills'))");
  await page.waitForTimeout(500);
  await expect(letters.first()).toBeHidden();
  // Leave halfway through the fall, then come back.
  await go("#contact");
  await page.waitForTimeout(250);
  await go("section:has(> h2:text-is('Skills'))");
  await page.waitForTimeout(300);
  await go("#contact");
  await expect
    .poll(() => letters.evaluateAll((all) => all.every((l) => getComputedStyle(l).visibility === "visible" && Math.abs(new DOMMatrix(getComputedStyle(l).transform).f) < 1)))
    .toBe(true);
  expect(await page.evaluate(() => (window as unknown as { seen: { strays: number } }).seen.strays)).toBe(0);
});

test("scrolling takes Floyd apart in 3D and ends by feeding the pond", async ({ page }) => {
  // A busy page reports "hidden" and "visible" in one go. Always do that here, so nothing can rely on the first.
  await page.addInitScript(() => {
    const Real = IntersectionObserver;
    window.IntersectionObserver = class extends Real {
      constructor(tell: IntersectionObserverCallback, options?: IntersectionObserverInit) {
        super((entries, self) => tell([{ ...entries[0], isIntersecting: false }, ...entries], self), options);
      }
    };
  });
  await page.goto("/");
  await page.evaluate(() => {
    Object.assign(window, { fed: 0 });
    addEventListener("pond:drop", () => (window as unknown as { fed: number }).fed++);
  });
  const feeder = page.locator(".feeder");
  const go = (to: number) =>
    feeder.evaluate((el, to) => {
      const box = el.getBoundingClientRect();
      scrollTo({ top: scrollY + box.top + to * (box.height - innerHeight), behavior: "instant" });
    }, to);
  await go(0);
  await expect(feeder).toHaveAttribute("data-state", "ready", { timeout: 15_000 });
  for (const [to, title] of [
    [0.05, "Lift the lid"],
    [0.4, "Find the brain"],
    [0.55, "Watch the auger"],
    [0.97, "Feed the pond"],
  ] as const) {
    await go(to);
    await expect(feeder.getByRole("heading", { level: 3 })).toHaveText([title]);
  }
  await expect.poll(() => page.evaluate(() => (window as unknown as { fed: number }).fed), { timeout: 15_000 }).toBeGreaterThan(2);
});

test("Floyd falls back to a picture when the 3D model cannot load", async ({ page }) => {
  await page.route("**/floyd.glb", (route) => route.abort());
  await page.goto("/work/floyd");
  const feeder = page.locator(".feeder");
  await feeder.scrollIntoViewIfNeeded();
  await expect(feeder.getByRole("img")).toHaveAttribute("src", "/work/floyd-iso.webp", { timeout: 15_000 });
  await expect(feeder.getByRole("heading", { level: 3 })).toHaveCount(4);
});

test("Floyd stays still under reduced motion, with every caption showing", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/work/floyd");
  const feeder = page.locator(".feeder");
  await feeder.scrollIntoViewIfNeeded();
  await expect(feeder).toHaveAttribute("data-state", "ready", { timeout: 15_000 });
  await expect(feeder.getByRole("heading", { level: 3 })).toHaveCount(4);
});

test("the first screen stays readable while the boxes fall", async ({ page }) => {
  await page.goto("/");
  const title = page.getByRole("heading", { level: 1 });
  for (let i = 0; i < 12; i++) {
    const clear = await title.evaluate((el) => {
      const r = el.getBoundingClientRect();
      return [0.1, 0.5, 0.9].every((y) => el.contains(document.elementFromPoint(r.x + 30, r.y + r.height * y)));
    });
    expect(clear).toBe(true);
    await page.waitForTimeout(60);
  }
});

test("large text on a small phone does not push the page sideways", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 720 });
  await page.goto("/");
  await page.addStyleTag({ content: "html { font-size: 20px }" });
  await expect.poll(() => page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("tugging the bait opens the resume", async ({ page, isMobile }) => {
  await page.goto("/");
  const bait = page.getByRole("link", { name: /Take the bait/ });
  if (isMobile) return expect(bait).toHaveCount(0);
  await page.locator("#contact").scrollIntoViewIfNeeded();
  await expect(bait).toBeInViewport({ ratio: 1 });
  await expect.poll(async () => { const a = await bait.boundingBox(); await page.waitForTimeout(150); const b = await bait.boundingBox(); return Math.abs(a!.y - b!.y); }).toBeLessThan(0.5);
  const box = (await bait.boundingBox())!;
  const opened = page.waitForEvent("popup");
  await page.mouse.move(box.x + 20, box.y + 50);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, box.y + 190, { steps: 8 });
  await page.mouse.up();
  await opened;
});

test("the keyboard answers typing and touch", async ({ page, isMobile }) => {
  await page.goto("/");
  const board = page.getByRole("group", { name: /Impact 80 keyboard/ });
  await board.scrollIntoViewIfNeeded();
  const key = board.locator('[data-key="KeyK"]');
  if (isMobile) await key.tap();
  else {
    await board.focus();
    const top = await page.evaluate(() => scrollY);
    await page.keyboard.press("Space");
    await expect(page.getByText("That was Space")).toBeVisible();
    expect(await page.evaluate(() => scrollY)).toBe(top);
    await page.keyboard.press("k");
  }
  await expect(page.getByText("That was K, wired to row 3, column 8")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(board).not.toBeFocused();
});

test("the contract stops every cheat", async ({ page }) => {
  await page.goto("/");
  const result = page.getByRole("status");
  const attempt = (name: string) => page.getByRole("button", { name }).click();
  for (const [name, text] of [
    ["Tip your own post", "CannotLikeOwnPost()"],
    ["Tip Ana nothing", "ZeroAmount()"],
    ["Tip a post that isn’t there", "PostNotFound(99)"],
    ["Tip Ana’s post", "Ana got 0.0001 ETH"],
    ["Tip Ana’s post", "AlreadyLiked(1)"],
  ]) {
    await attempt(name);
    await expect(result).toContainText(text);
  }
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

test("keyboard visitors can skip the menu and see where they are", async ({ page }) => {
  await page.goto("/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
  await page.getByRole("button", { name: "Show Floyd" }).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("button", { name: "Show Impact 80" })).toBeFocused();
  await expect(page.getByRole("button", { name: "Show Impact 80" })).toHaveAttribute("aria-pressed", "true");
});

test("both fish controls agree, and feeding wakes paused fish", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Pause the fish" }).first().click();
  await expect(page.getByRole("button", { name: "Let the fish swim" })).toHaveCount(2);
  await page.getByRole("button", { name: "Feed the fish" }).first().click();
  await expect(page.getByRole("button", { name: "Pause the fish" })).toHaveCount(2);
  await expect(page.getByRole("button", { name: "Spinning up" })).toBeVisible();
});

test("the feeder turns without dragging", async ({ page }) => {
  await page.goto("/work/floyd");
  const feeder = page.locator(".feeder");
  await feeder.scrollIntoViewIfNeeded();
  await expect(feeder).toHaveAttribute("data-state", "ready", { timeout: 15_000 });
  await feeder.evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY + 10, behavior: "instant" }));
  await page.waitForTimeout(600);
  const before = await feeder.locator("canvas").screenshot();
  await page.getByRole("button", { name: "Turn the feeder right" }).click();
  await page.waitForTimeout(700);
  expect(before.equals(await feeder.locator("canvas").screenshot())).toBe(false);
});

test("a wrong address gets a page with a way back", async ({ page }) => {
  const response = await page.goto("/work/nothing-here");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "See the projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("fish feeder");
});
