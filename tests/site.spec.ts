import { expect, type Locator, type Page, test } from "@playwright/test";
import { profile } from "../lib/profile";
import { projects, wet } from "../lib/projects";

/** Three.js has taken over from the flat letters. */
const afloat = (page: Page) => expect(page.locator("html")).toHaveAttribute("data-letters", "ready", { timeout: 15_000 });
const letter = (page: Page, name: string) => page.getByRole("navigation", { name: "Projects by letter" }).getByRole("link", { name });
const row = (page: Page, name: string) => page.locator("#work").getByRole("link", { name, exact: true });

async function expectCase(page: Page, { name, slug }: (typeof projects)[number]) {
  await expect(page).toHaveURL(`/work/${slug}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(name);
  // The colour that covered the screen is gone again.
  await expect(page.locator("body > div[aria-hidden]")).toHaveCount(0);
}

for (const project of projects) {
  test(`${project.name} opens from its letter and from the list`, async ({ page, isMobile }) => {
    await page.goto("/");
    await afloat(page);
    const open = async (link: ReturnType<typeof letter>) => (isMobile ? link.tap() : link.click());
    await open(letter(page, project.name));
    await expectCase(page, project);
    await page.goBack();
    await afloat(page);
    await open(row(page, project.name));
    await expectCase(page, project);
  });
}

test("the letters work from the keyboard", async ({ page }) => {
  await page.goto("/");
  await letter(page, projects[0].name).focus();
  for (const { name } of projects.slice(1, 4)) {
    await page.keyboard.press("Tab");
    await expect(letter(page, name)).toBeFocused();
  }
  await page.keyboard.press("Enter");
  await expectCase(page, projects[3]);
});

test("each letter sinks into its place beside its project", async ({ page }) => {
  await page.goto("/");
  await afloat(page);
  const canvas = page.locator("body > canvas, canvas.fixed");
  for (const i of [0, 4, 7]) {
    const slot = page.locator(`[data-to="${i}"]`);
    await slot.evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
    await page.waitForTimeout(1500);
    // Pause everything else that moves, then see whether hiding the 3D layer changes what is in the slot.
    const box = (await slot.boundingBox())!;
    const clip = { x: box.x + box.width * 0.2, y: box.y + box.height * 0.2, width: box.width * 0.6, height: box.height * 0.6 };
    await canvas.evaluate((el) => (el.style.visibility = "hidden"));
    const empty = await page.screenshot({ clip });
    await canvas.evaluate((el) => (el.style.visibility = ""));
    // A slot full of letter compresses very differently from plain water.
    const full = await page.screenshot({ clip });
    expect(Math.abs(full.length - empty.length)).toBeGreaterThan(400);
  }
});

test("flat letters stand in when the browser has no 3D", async ({ page }) => {
  await page.addInitScript(() => {
    const real = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (this: HTMLCanvasElement, kind: string, ...rest: unknown[]) {
      return kind.startsWith("webgl") ? null : (real as (...a: unknown[]) => unknown).call(this, kind, ...rest);
    } as typeof real;
  });
  await page.goto("/");
  await page.waitForTimeout(2500);
  await expect(page.locator("html")).not.toHaveAttribute("data-letters", "ready");
  await expect(page.locator("[data-from] .glyph").first()).toHaveCSS("opacity", "1");
  await letter(page, projects[1].name).click();
  await expectCase(page, projects[1]);
});

test("reduced motion shows flat letters and opens projects at once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.waitForTimeout(500);
  await expect(page.locator("html")).not.toHaveAttribute("data-letters", "ready");
  await expect(page.locator("[data-from] .glyph")).toHaveCount(8);
  await letter(page, projects[2].name).click();
  await expectCase(page, projects[2]);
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

test("the intro photo survives a trip into the pond", async ({ page }) => {
  await page.goto("/");
  await afloat(page);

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

test("the letters float below the headline, not over it", async ({ page }) => {
  await page.goto("/");
  const title = (await page.getByRole("heading", { level: 1 }).boundingBox())!;
  const photo = (await page.getByAltText("Jezerwel Griño, smiling").boundingBox())!;
  const name = (await page.locator('[data-from="0"]').boundingBox())!;
  expect(name.y).toBeGreaterThan(title.y + title.height);
  expect(name.y).toBeGreaterThan(photo.y + photo.height);
  // Half in the air, half in the water, and all of it on the first screen.
  const surface = (await page.locator(".water-deep").boundingBox())!.y + 30;
  const last = (await page.locator('[data-from="7"]').boundingBox())!;
  expect(surface).toBeGreaterThan(last.y);
  expect(surface).toBeLessThan(last.y + last.height);
  expect(last.y + last.height).toBeLessThan(page.viewportSize()!.height);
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

/** How much of an area of the pond is painted in exactly this colour, and the middle of it on screen. */
const painted = (page: Page, hex: string, area: { x: number; y: number; width: number; height: number }) =>
  page.locator(".water > canvas").evaluate(
    (c: HTMLCanvasElement, { hex, area }) => {
      const scale = c.width / c.clientWidth;
      const top = c.getBoundingClientRect().top;
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
      const { data, width } = c.getContext("2d")!.getImageData(area.x * scale, (area.y - top) * scale, area.width * scale, area.height * scale);
      let n = 0, x = 0, y = 0;
      for (let i = 0; i < data.length; i += 4) {
        if (data[i + 3] < 250) continue; // faded, because it is behind words
        if (Math.abs(data[i] - r) + Math.abs(data[i + 1] - g) + Math.abs(data[i + 2] - b) > 3) continue;
        n++;
        x += (i / 4) % width;
        y += Math.floor(i / 4 / width);
      }
      return { n: n / scale ** 2, x: area.x + x / n / scale, y: area.y + y / n / scale };
    },
    { hex, area },
  );
const schoolLink = (page: Page, skill: string) => page.getByRole("list", { name: `Projects that used ${skill}` }).getByRole("link");
const present = async (page: Page, link: Locator, slug: string) =>
  (await painted(page, wet(projects.find((p) => p.slug === slug)!).body, (await link.boundingBox())!)).n;

test("the float shows where you are and takes you anywhere in the pond", async ({ page }) => {
  await page.goto("/");
  const float = page.getByRole("button", { name: /Open the map/ });
  await expect(float).toHaveCount(0);
  await page.locator("#experience").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await expect(float).toHaveAccessibleName(/^Experience, \d+ metres down/);

  const map = page.getByRole("navigation", { name: "Map of the page" });
  await float.click();
  await expect(map.getByRole("link")).toHaveCount(8);
  await expect(map.getByRole("link", { name: "Experience" })).toHaveAttribute("aria-current", "location");
  await page.keyboard.press("Escape");
  await expect(map).toBeHidden();

  for (const [name, id] of [["Skills", "skills"], ["Projects", "work"], ["Take Floyd apart", "floyd"]]) {
    await float.click();
    await map.getByRole("link", { name }).click();
    await expect(map).toBeHidden();
    await expect.poll(() => page.locator(`#${id}`).evaluate((el) => Math.abs(el.getBoundingClientRect().top) < innerHeight * 0.3), { timeout: 10_000 }).toBe(true);
    await expect(float).toHaveAccessibleName(new RegExp(`^${name},`));
  }
  // It leaves before it could cover the contact links.
  await page.evaluate(() => scrollTo({ top: document.body.scrollHeight, behavior: "instant" }));
  await expect(float).toHaveCount(0);
});

test("the keyboard never lands behind the float", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#proof").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.locator("#proof ~ ul a").first().focus();
  for (let i = 0; i < 25; i++) {
    await page.keyboard.press("Tab");
    const hidden = await page.evaluate(() => {
      const el = document.activeElement!;
      const float = document.querySelector(".depth[data-shown] .depth-float")?.getBoundingClientRect();
      if (!float || el.closest(".depth")) return "";
      const r = el.getBoundingClientRect();
      const covered = r.height < 100 && r.bottom > float.top && r.top < float.bottom && r.right > float.left && r.left < float.right;
      return covered ? el.textContent : "";
    });
    expect(hidden).toBe("");
  }
});

test("a skill calls over the fish of the projects that used it", async ({ page }) => {
  await page.goto("/");
  await page.locator("#skills").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  const skill = (name: string) => page.getByRole("button", { name, exact: true });
  // Only skills with a project behind them can be pressed.
  await expect(skill("Jest")).toHaveCount(0);
  await expect(skill("Java")).toHaveCount(0);

  await skill("TypeScript").click();
  await expect(schoolLink(page, "TypeScript")).toHaveText(["Amihan", "Floyd", "AMLIG", "ProdukTa", "TipPost", "MathBounty"]);
  await expect.poll(() => present(page, schoolLink(page, "TypeScript").nth(1), "floyd"), { timeout: 15_000 }).toBeGreaterThan(250);

  // The first school closes above this one, and the pressed skill stays under the finger.
  await skill("Supabase").evaluate((el) => el.scrollIntoView({ block: "center", behavior: "instant" }));
  const before = (await skill("Supabase").boundingBox())!.y;
  await skill("Supabase").click();
  await expect(schoolLink(page, "TypeScript")).toHaveCount(0);
  await expect(schoolLink(page, "Supabase")).toHaveText(["Amihan", "ProdukTa"]);
  expect(Math.abs((await skill("Supabase").boundingBox())!.y - before)).toBeLessThan(2);
  await schoolLink(page, "Supabase").first().click();
  await expectCase(page, projects[1]);
});

test("under reduced motion the called fish are simply there", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.locator("#skills").evaluate((el) => el.scrollIntoView({ behavior: "instant" }));
  await page.getByRole("button", { name: "Rust", exact: true }).click();
  await expect.poll(() => present(page, schoolLink(page, "Rust"), "impact-80")).toBeGreaterThan(250);
});

test("a fish tells its name and opens its project", async ({ page, isMobile }) => {
  await page.goto("/");
  const pond = page.locator(".water > canvas");
  // Open water between two sections, where no words hide the fish.
  await page.locator("#work").evaluate((el) => scrollTo({ top: el.getBoundingClientRect().top + scrollY - innerHeight * 0.3, behavior: "instant" }));
  const hold = (on: boolean) => page.evaluate((on) => dispatchEvent(new CustomEvent("pond:pause", { detail: on })), on);
  let found: { project: (typeof projects)[number]; x: number; y: number } | undefined;
  // They swim where they like, so hold them still now and then until one is well clear of every link and word.
  for (let look = 0; look < 12 && !found; look++) {
    await hold(false);
    await page.waitForTimeout(900);
    await hold(true);
    await page.waitForTimeout(700);
    for (const project of projects) {
      if (wet(project).body === "#ffffff") continue; // every fish has white eyes
      const at = await painted(page, wet(project).body, { x: 0, y: 0, ...page.viewportSize()! });
      if (at.n < 300) continue;
      const free = await page.evaluate(
        ({ x, y }) =>
          [[0, 0], [-32, 0], [32, 0], [0, -32], [0, 32]].every(([dx, dy]) => {
            const el = document.elementFromPoint(x + dx, y + dy);
            return el?.closest(".water-deep") && !el.closest("a, button, [data-toy], [data-quiet]");
          }),
        at,
      );
      if (free) found = { project, ...at };
    }
  }
  expect(found, "a fish in open water").toBeTruthy();
  const { project, x, y } = found!;
  const before = await pond.evaluate((c: HTMLCanvasElement) => c.toDataURL());
  if (isMobile) await page.touchscreen.tap(x, y);
  else await page.mouse.move(x, y, { steps: 3 });
  await expect.poll(() => pond.evaluate((c: HTMLCanvasElement) => c.toDataURL())).not.toBe(before);
  await expect(page.locator(".water-deep")).toHaveCSS("cursor", "pointer");
  await expect(page).toHaveURL("/");
  if (isMobile) await page.touchscreen.tap(x, y);
  else await page.mouse.click(x, y);
  await expectCase(page, project);
});

test("a wrong address gets a page with a way back", async ({ page }) => {
  const response = await page.goto("/work/nothing-here");
  expect(response?.status()).toBe(404);
  await page.getByRole("link", { name: "See the projects" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("likes to build stuff");
});
