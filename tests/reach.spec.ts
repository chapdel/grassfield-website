import { expect, test } from "@playwright/test";
import fr from "../src/i18n/fr";
import en from "../src/i18n/en";
import { alive, dicts, jump, langs, paths, phone } from "./helpers";

// Every visitor reaches everything: with the keyboard, in a small window, without motion, without JavaScript, on paper.

for (const path of paths) {
  test(`fr /${path}: the keyboard never stops under a band`, async ({ page }) => {
    test.slow(); // one key press per control
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(`/fr/${path}`);
    await alive(page);
    const hidden: string[] = [];
    let last = "";
    for (let i = 0; i < 140; i++) {
      await page.keyboard.press("Tab");
      const now = await page.evaluate(() => new Promise<{ id: string; seen: boolean } | null>((done) => requestAnimationFrame(() => requestAnimationFrame(() => {
        const e = document.activeElement;
        if (!e || e === document.body) return done(null);
        const all = [...document.querySelectorAll("*")];
        const seen = [...e.getClientRects()].some((r) =>
          [0.12, 0.5, 0.88].some((x) => [0.06, 0.5, 0.9].some((y) => {
            const at = document.elementFromPoint(r.left + r.width * x, r.top + r.height * y);
            return !!at && (e.contains(at) || at.contains(e));
          })));
        done({ id: `${all.indexOf(e)} ${(e.getAttribute("aria-label") ?? e.textContent ?? "").trim().slice(0, 30)}`, seen });
      }))));
      if (!now) break; // the end of the page
      if (now.id === last) break;
      last = now.id;
      if (!now.seen) hidden.push(now.id);
    }
    expect(last).not.toBe("");
    expect(hidden).toEqual([]);
  });
}

// A phone upright with its bars, two lying down, a laptop with a tall browser, a page enlarged four times.
for (const [width, height] of [[375, 553], [740, 360], [844, 390], [1366, 625], [320, 256]] as const) {
  test(`${width} × ${height}: nothing is cut and the camera keeps its words`, async ({ page }) => {
    test.skip(phone(page), "these sizes do not depend on the device");
    test.slow();
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.setViewportSize({ width, height });
    for (const lang of langs) {
      for (const path of paths) {
        await page.goto(`/${lang}/${path}`);
        await alive(page);
        // a plateau clips what overflows it, so the page itself never looks too wide: ask each text and each control
        const cut = await page.$$eval("h1, h2 b, h3, h4, p, li, dt, dd, button, a, summary, code", (all) =>
          all
            .filter((e) => !e.closest('[aria-hidden="true"], [inert], .desk, dialog') && e.getClientRects().length)
            .map((e) => { const words = document.createRange(); words.selectNodeContents(e); return { e, r: words.getBoundingClientRect() }; })
            .filter(({ e, r }) => r.right > innerWidth + 1 || r.left < -1 || (e.scrollWidth > e.clientWidth + 2 && getComputedStyle(e).overflowX !== "visible"))
            .map(({ e }) => `${e.tagName} ${(e.textContent ?? "").slice(0, 40)}`));
        expect(cut, `/${lang}/${path}`).toEqual([]);
      }
      await page.goto(`/${lang}/`);
      await alive(page);
      for (let i = 0; i < 5; i++) {
        const cue = page.locator(".cue").nth(i);
        await page.evaluate((k) => {
          const [zoom, stage] = [document.querySelector<HTMLElement>("#zoom")!, document.querySelector<HTMLElement>(".stage")!];
          const top = zoom.getBoundingClientRect().top + scrollY - (parseFloat(getComputedStyle(stage).top) || 0);
          if (getComputedStyle(stage).position === "sticky") scrollTo({ top: top + ((zoom.offsetHeight - stage.offsetHeight) * k) / 4, behavior: "instant" });
          else document.querySelectorAll(".cue")[k]!.scrollIntoView({ block: "center", behavior: "instant" });
        }, i);
        await expect(cue).toHaveCSS("opacity", "1");
        // the words stay inside their strip, and no band lies over them
        const fits = await cue.evaluate((e) => {
          const strip = e.closest(".cues")!.getBoundingClientRect();
          return [...e.querySelectorAll("h3, p, button")].every((x) => { const r = x.getBoundingClientRect(); const at = document.elementFromPoint(r.left + 6, r.bottom - 4); return r.top >= strip.top - 1 && r.bottom <= strip.bottom + 1 && r.right <= innerWidth && !!at?.closest(".cues"); });
        });
        expect(fits, `${lang} cue ${i}`).toBe(true);
      }
      await page.locator("#layers").evaluate((e) => e.scrollIntoView({ block: "center", behavior: "instant" }));
      await expect(page.locator("#layers li").first()).toHaveCSS("opacity", "1");
    }
  });
}

test("the five layers land in a short window too", async ({ page }) => {
  await page.setViewportSize({ width: 740, height: 360 });
  await page.goto("/fr/");
  await alive(page);
  await jump(page, "layers");
  await expect(page.locator("#layers li").last()).toHaveCSS("opacity", "1");
});

test("the first page's memo never covers the title, even after a resize", async ({ page }) => {
  test.skip(phone(page), "a phone opens a window under the title");
  await page.emulateMedia({ reducedMotion: "reduce" });
  const covered = () => page.evaluate(() => {
    const memo = document.querySelector(".hero .win.memos")!.getBoundingClientRect(); // empty when it waits in the Dock
    return [...document.querySelectorAll(".hero h1, .hero > p")].some((e) => {
      const words = document.createRange();
      words.selectNodeContents(e);
      return [...words.getClientRects()].some((r) => memo.width > 0 && r.right > memo.left && r.left < memo.right && r.top + r.height * 0.75 > memo.top && r.top + r.height * 0.25 < memo.bottom);
    });
  });
  for (const lang of langs) {
    for (const [width, height] of [[1440, 900], [1200, 800], [1024, 768], [1280, 720], [1920, 1080]] as const) {
      await page.setViewportSize({ width, height });
      await page.goto(`/${lang}/`);
      await expect(page.locator(".hero .win.memos")).toBeAttached();
      expect(await covered(), `${lang} ${width} × ${height}`).toBe(false);
    }
    await page.setViewportSize({ width: 1100, height: 760 });
    await page.waitForTimeout(500); // the window's own movement
    expect(await covered(), `${lang} after a resize`).toBe(false);
  }
});

test("the keyboard works the drawn desktop: move, fold, lay out, close", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/");
  await alive(page);
  await jump(page, "try");
  const desk = page.locator("#desk-try");
  const sign = (app: string, i: number) => desk.locator(`.win.${app} .cap button`).nth(i);
  await sign("memos", 0).focus();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("#q")).toHaveText(en.home.gestures.tasks[1]![0]!);
  // put away: the keyboard goes to the icon, and the icon brings the window back
  await sign("files", 1).focus();
  await page.keyboard.press("Enter");
  await expect(desk.locator('.tile[data-app="files"]')).toBeFocused();
  await expect(desk.locator(".win.files")).toBeHidden();
  await page.keyboard.press("Enter");
  await expect(desk.locator(".win.files")).toBeVisible();
  // the layout menu takes the keyboard and gives it back
  await sign("files", 2).focus();
  await page.keyboard.press("Enter");
  await expect(desk.locator(".lay button").first()).toBeFocused();
  await page.keyboard.press("Escape");
  await expect(desk.locator(".lay")).toHaveCount(0);
  await expect(sign("files", 2)).toBeFocused();
  await sign("files", 0).focus();
  await page.keyboard.press("Enter");
  await expect(desk.locator('.tile[data-app="files"]')).toBeFocused();
});

test("Escape closes Search and Overview from the buttons that opened them", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/en/");
  await alive(page);
  await jump(page, "try");
  for (let i = 1; i <= 5; i++) {
    await page.locator("#show").click();
    if (i < 5) await expect(page.locator("#q")).toHaveText(en.home.gestures.tasks[i]![0]!);
  }
  await page.locator("#find").click();
  await expect(page.locator("#desk-try .panel")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#desk-try .panel")).toHaveCount(0);
  await page.locator("#see-all").click();
  await expect(page.locator("#desk-try")).toHaveClass(/\bov\b/);
  await page.keyboard.press("Escape");
  await expect(page.locator("#desk-try")).not.toHaveClass(/\bov\b/);
  expect(await page.$$eval("#desk-try .win", (all) => all.filter((e) => (e as HTMLElement).style.transform).length)).toBe(0);
});

test("a click on Zoom keeps the menu that rested open, and the right button drags nothing", async ({ page }) => {
  test.skip(phone(page), "no pointer to rest");
  await page.emulateMedia({ reducedMotion: "reduce" }); // no smooth scroll: it would carry the window away from the pointer
  await page.goto("/en/");
  await alive(page);
  await jump(page, "try");
  const zoom = page.locator("#desk-try .win.files .cap button").nth(2);
  await zoom.hover();
  await expect(page.locator("#desk-try .lay")).toBeVisible();
  await zoom.click();
  await expect(page.locator("#desk-try .lay")).toBeVisible();
  await page.keyboard.press("Escape");
  const memo = page.locator("#desk-try .win.memos");
  const before = (await memo.boundingBox())!;
  await page.mouse.move(before.x + 120, before.y + 20);
  await page.mouse.down({ button: "right" });
  await page.mouse.move(before.x + 40, before.y + 60, { steps: 4 });
  await page.mouse.up({ button: "right" });
  expect(await memo.boundingBox()).toEqual(before);
});

test("where the clipboard is refused, every Copy button selects its own command", async ({ page }) => {
  await page.addInitScript(() => { navigator.clipboard.writeText = () => Promise.reject(new Error("refused")); });
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  for (const [path, count] of [["", 2], ["download/", 5]] as const) {
    await page.goto(`/fr/${path}`);
    await alive(page);
    const buttons = page.locator("[data-copy]");
    await expect(buttons).toHaveCount(count);
    for (const b of await buttons.all()) {
      await page.evaluate(() => { getSelection()?.removeAllRanges(); scrollTo({ top: 0, behavior: "instant" }); });
      const command = await b.getAttribute("data-copy");
      await b.click();
      await expect(b).toHaveText(fr.site.selected);
      expect(await page.evaluate(() => getSelection()!.toString().trim())).toBe(command);
    }
  }
  expect(errors).toEqual([]);
});

test("the Menu is closed when the visitor comes back", async ({ page }) => {
  test.skip(!phone(page), "the bands are the menu on a large screen");
  await page.goto("/fr/");
  await alive(page);
  await page.locator("#menu-open").click();
  await page.locator('.sheet-pages a[href="/fr/faq/"]').click();
  await expect(page).toHaveURL(/\/fr\/faq\/$/);
  await page.goBack();
  await alive(page);
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("reduced motion: the camera cuts between its views instead of flying", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/");
  await alive(page);
  const views = await page.evaluate(async () => {
    const zoom = document.querySelector<HTMLElement>("#zoom")!;
    const seen = new Set<string>();
    const top = zoom.getBoundingClientRect().top + scrollY;
    for (let i = 0; i <= 60; i++) {
      scrollTo({ top: top + (zoom.offsetHeight * i) / 60 - innerHeight / 2, behavior: "instant" });
      await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
      seen.add(document.querySelector<HTMLElement>("#cam")!.style.transform);
    }
    return seen.size;
  });
  expect(views).toBeGreaterThan(1);
  expect(views).toBeLessThanOrEqual(fr.home.form.cues.length);
  // a cut, or a fade of at most 100 ms
  const longest = await page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => Number(a.effect?.getTiming().duration ?? 0))));
  expect(longest).toBeLessThanOrEqual(100);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  for (const lang of langs) {
    test(`${lang}: every word of the home page is there, and no button is dead`, async ({ page }) => {
      const { home, desk } = dicts[lang];
      await page.goto(`/${lang}/`);
      for (const [title] of home.form.cues) await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
      for (const [app, text] of Object.entries(home.day.seven)) {
        await expect(page.locator(".all7 dt", { hasText: desk.apps[app as keyof typeof home.day.seven] })).toBeVisible();
        await expect(page.locator(".all7 dd", { hasText: text })).toBeVisible();
      }
      await expect(page.locator(".run.flat", { hasText: home.trust.leaveSay })).toBeVisible();
      await expect(page.locator("#install .cmd code")).toBeVisible();
      await expect(page.locator("#pages a")).toHaveCount(paths.length - 1);
      expect(await page.locator("button:visible").allTextContents()).toEqual([]);
    });
  }
});

test("on paper: every sentence, every answer, no machinery", async ({ page }) => {
  await page.goto("/fr/");
  await alive(page);
  await page.emulateMedia({ media: "print" });
  for (const [title, text] of fr.home.form.cues) {
    await expect(page.locator(".cue", { hasText: title })).toHaveCSS("opacity", "1");
    await expect(page.locator(".cue p", { hasText: text })).toBeVisible();
  }
  await expect(page.locator("#layers li").first()).toHaveCSS("opacity", "1");
  await expect(page.locator(".all7 dd:visible")).toHaveCount(7);
  // a print is taken at once: anything still fading in would be missing from the paper
  await expect(page.locator(".cue").last()).toHaveCSS("transition-duration", "0s");
  await expect(page.locator("#layers li").first()).toHaveCSS("transition-duration", "0s");
  for (const gone of [".skip", "#menu-open", ".screen", "#show"]) await expect(page.locator(gone)).toBeHidden();
  await page.goto("/fr/faq/");
  const flat = await page.$$eval(".qa details p", (all) => all.filter((e) => e.getBoundingClientRect().height < 10).length);
  expect(flat).toBe(0);
});

test("forced colours: buttons have an edge and a choice shows", async ({ page }) => {
  await page.emulateMedia({ forcedColors: "active", reducedMotion: "reduce" });
  await page.goto("/fr/");
  await alive(page);
  expect(await page.locator("#show").evaluate((e) => parseFloat(getComputedStyle(e).borderTopWidth))).toBeGreaterThanOrEqual(1);
  const ground = (i: number) => page.locator("#way [role=radio]").nth(i).evaluate((e) => getComputedStyle(e).backgroundColor);
  expect(await ground(0)).not.toBe(await ground(1));
  expect(await ground(0)).not.toBe(await page.evaluate(() => getComputedStyle(document.querySelector(".plane")!).backgroundColor));
});

test("a wrong address gets a page of the site, in both languages, with ways out", async ({ page, request }) => {
  const answer = await page.goto("/fr/nowhere/");
  expect(answer!.status()).toBe(404);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText(fr.site.lost.h1);
  await expect(page.locator("main")).toContainText(en.site.lost.h1);
  await expect(page.locator(".band")).toHaveCount(3);
  await expect(page.locator('meta[name="robots"]').first()).toHaveAttribute("content", /noindex/);
  const links = await page.$$eval("main nav a", (all) => all.map((a) => a.getAttribute("href")!));
  expect(links).toHaveLength(langs.length * paths.length);
  for (const href of links) expect((await request.get(href)).status(), href).toBe(200);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});

test("every page shares with a picture that is described", async ({ request }) => {
  for (const lang of langs) {
    for (const path of paths) {
      const html = await (await request.get(`/${lang}/${path}`)).text();
      expect(html, `/${lang}/${path}`).toContain(`property="og:image:alt" content="${dicts[lang].site.ogAlt}"`);
    }
  }
});
