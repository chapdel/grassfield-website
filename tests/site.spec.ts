import { expect, test, type Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import fr from "../src/i18n/fr";
import en from "../src/i18n/en";
import { published } from "../src/lib/published";

const dicts = { fr, en };
const langs = ["fr", "en"] as const;
const paths = ["", "desktop/", "apps/", "security/", "os/", "faq/", "download/", "legal/"];
const phone = (page: Page) => page.viewportSize()!.width <= 900;

function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("requestfailed", (r) => errors.push(`request failed: ${r.url()}`));
  return errors;
}

async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 25));
    }
  });
}

/** The page's scenes run: the reading line has its first value. */
const alive = (page: Page) => page.waitForFunction(() => !!document.querySelector<HTMLElement>("header.band")?.style.getPropertyValue("--p"));
const jump = (page: Page, id: string) => page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: "instant" }), id);

for (const lang of langs) {
  for (const path of paths) {
    test.describe(`${lang} /${path}`, () => {
      test("renders without errors, overflow or broken images", async ({ page }) => {
        const errors = collectErrors(page);
        await page.goto(`/${lang}/${path}`);
        await expect(page.locator("html")).toHaveAttribute("lang", lang);
        await expect(page.getByRole("heading", { level: 1 })).toHaveCount(1);
        await alive(page);
        await scrollThrough(page);
        const broken = await page.$$eval("img", (imgs) => imgs.filter((i) => i.getClientRects().length > 0 && (!i.complete || i.naturalWidth === 0)).map((i) => i.src));
        expect(broken).toEqual([]);
        expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
        expect(errors).toEqual([]);
      });

      test("has no accessibility violation", async ({ page }) => {
        test.slow(); // axe reads every node of the page
        await page.emulateMedia({ reducedMotion: "reduce" });
        await page.goto(`/${lang}/${path}`);
        await alive(page);
        const { violations } = await new AxeBuilder({ page: page as unknown as ConstructorParameters<typeof AxeBuilder>[0]["page"] }).analyze();
        expect(violations.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
      });

      test("headings never skip a level and every target is 24 px", async ({ page }) => {
        await page.goto(`/${lang}/${path}`);
        const levels = await page.$$eval("h1,h2,h3,h4", (hs) => hs.filter((h) => !h.closest("[aria-hidden]")).map((h) => Number(h.tagName[1])));
        for (let i = 1; i < levels.length; i++) expect(levels[i]! - levels[i - 1]!).toBeLessThanOrEqual(1);
        const small = await page.$$eval("a,button,summary", (els) =>
          els
            // a link inside a sentence and the drawn windows' signs (they have the double click and the Dock) are exempt
            .filter((e) => !e.closest("p, .win, [inert]") && e.getClientRects().length)
            .map((e) => ({ name: e.getAttribute("aria-label") ?? e.textContent, box: e.getBoundingClientRect() }))
            .filter(({ box }) => box.width < 24 || box.height < 24)
            .map(({ name, box }) => `${name} ${Math.round(box.width)}x${Math.round(box.height)}`),
        );
        expect(small).toEqual([]);
      });

      test("goes to the same page in the other language", async ({ page }) => {
        const other = lang === "fr" ? "en" : "fr";
        await page.goto(`/${lang}/${path}`);
        await page.locator(`header a[hreflang="${other}"]`).click();
        await expect(page).toHaveURL(new RegExp(`/${other}/${path}$`));
      });
    });
  }
}

test("root picks the visitor's language", async ({ browser }) => {
  for (const [locale, lang] of [["en-US", "en"], ["fr-FR", "fr"], ["de-DE", "fr"]] as const) {
    const ctx = await browser.newContext({ locale });
    const page = await ctx.newPage();
    await page.goto("/");
    await expect(page).toHaveURL(new RegExp(`/${lang}/$`));
    await ctx.close();
  }
});

test("a band brings its plateau, and every plateau stays one step away", async ({ page }) => {
  await page.goto("/fr/");
  await alive(page);
  if (phone(page)) {
    await page.locator("#menu-open").click();
    const menu = page.getByRole("dialog");
    await expect(menu.locator(".sheet-bands a")).toHaveCount(6);
    await menu.locator('a[href="#trust"]').click();
    await expect(menu).toBeHidden();
  } else {
    await page.locator('.band a[href="#trust"]').click();
  }
  await expect(page.locator("#trust h3").first()).toBeInViewport();
  await expect(page.locator('.band a[href="#trust"]')).toHaveAttribute("aria-current", "true");
  await expect(page.locator('.band.last [data-copy]')).toBeInViewport(); // Install is always in reach
});

test("the Menu closes with its button and with Escape, and reaches every page", async ({ page }) => {
  test.skip(!phone(page), "the bands are the menu on a large screen");
  await page.goto("/en/");
  await alive(page);
  for (const close of [() => page.locator("#menu-close").click(), () => page.keyboard.press("Escape")]) {
    await page.locator("#menu-open").click();
    await expect(page.getByRole("dialog")).toBeVisible();
    await close();
    await expect(page.getByRole("dialog")).toBeHidden();
  }
  await page.locator("#menu-open").click();
  await expect(page.locator(".sheet-pages a")).toHaveCount(paths.length - 1);
  await page.locator('.sheet-pages a[href="/en/apps/"]').click();
  await expect(page).toHaveURL(/\/en\/apps\/$/);
});

test("the desktop answers to the hands: five tasks, none of them explained", async ({ page }) => {
  await page.goto("/en/");
  await alive(page);
  await jump(page, "try");
  const task = (i: number) => expect(page.locator("#q")).toHaveText(en.home.gestures.tasks[i]![0]!);
  await task(0);
  const memo = page.locator("#desk-try .win.memos .bar .ti");
  const box = (await memo.boundingBox())!;
  await page.mouse.move(box.x + 8, box.y + 8);
  await page.mouse.down();
  await page.mouse.move(box.x - 30, box.y + 50, { steps: 6 });
  await page.mouse.up();
  await task(1);
  // "Show me" finishes the others
  for (const i of [2, 3, 4]) {
    await page.locator("#show").click();
    await task(i);
  }
  await page.locator("#show").click();
  await expect(page.locator("#more")).toBeVisible();
  await expect(page.locator("#score")).toHaveAttribute("aria-label", `5 ${en.home.gestures.score}`);
  await expect(page.locator("#score .ok")).toHaveCount(1);
  await expect(page.locator("#score .aid")).toHaveCount(4);
});

test("the day, the ways in and out, and the tiling move with the visitor", async ({ page }) => {
  await page.goto("/en/");
  await alive(page);
  await page.locator("#tiers .tier").nth(1).focus();
  await page.keyboard.press("Enter");
  await expect(page.locator("#tiers .tier").nth(1)).toHaveAttribute("aria-pressed", "true");
  await page.locator('#line7 [data-app="store"]').focus();
  await expect(page.locator("#app-name")).toHaveText(en.desk.apps.store);
  await page.locator("#calm").click();
  await expect(page.locator("#calm")).toHaveAttribute("aria-checked", "true");
  await page.locator("#way [role=radio]").nth(1).click();
  await expect(page.locator("#way-command")).toHaveText("bash grassfield-install.sh --uninstall");
  await page.locator("#tl").click();
  await expect(page.locator("#tl")).toHaveAttribute("data-n", "1");
});

test("each sound plays from this site and draws its relief", async ({ page }) => {
  await page.goto("/fr/");
  await alive(page);
  const buttons = page.locator("#sounds button");
  await expect(buttons).toHaveCount(6);
  const asked = page.waitForRequest(/\/sounds\/meadow\.mp3$/);
  await buttons.first().click();
  await asked;
  await expect(page.locator("#relief path")).toHaveAttribute("d", /^M0 100Q/);
});

test("reduced motion: the camera cuts between its views instead of flying", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/fr/");
  await alive(page);
  await jump(page, "form");
  await expect(page.locator(".cue.on")).toHaveCount(1);
  // a cut, or a fade of at most 100 ms
  const longest = await page.evaluate(() => Math.max(0, ...document.getAnimations().map((a) => Number(a.effect?.getTiming().duration ?? 0))));
  expect(longest).toBeLessThanOrEqual(100);
});

test.describe("without JavaScript", () => {
  test.use({ javaScriptEnabled: false });
  test("every word of the home page is there, and the pages are linked", async ({ page }) => {
    await page.goto("/fr/");
    for (const [title] of fr.home.form.cues) await expect(page.getByRole("heading", { name: title, exact: true })).toBeVisible();
    await expect(page.locator("#install .cmd code")).toBeVisible();
    await expect(page.locator("#pages a")).toHaveCount(paths.length - 1);
    await expect(page.locator("#show")).toBeHidden();
  });
});

test("answers open, and are described for search engines", async ({ page }) => {
  await page.goto("/fr/faq/");
  const first = page.locator(".qa details").first();
  await first.locator("summary").click();
  await expect(first.locator("p")).toBeVisible();
  const data = JSON.parse((await page.locator('script[type="application/ld+json"]').textContent()) ?? "{}");
  expect(data["@type"]).toBe("FAQPage");
  expect(data.mainEntity.length).toBe(await page.locator(".qa details").count());
});

// The published install (grassfield ADR-0043 IN3, docs/install.md): the one-liner first, the download-check-run form
// below it, the script's --uninstall as the way back. Written out here, not read from release.ts, so a slip there fails.
const script = "https://packages.grassfield.site/install/grassfield-install.sh";
const commands = {
  oneLine: `curl -fsSL ${script} | bash`,
  checked: `curl -fsSLO ${script}\ncurl -fsSLO ${script}.sha256\nsha256sum -c grassfield-install.sh.sha256 && bash grassfield-install.sh`,
  uninstall: "bash grassfield-install.sh --uninstall",
};
const longDate = (locale: string) => new Intl.DateTimeFormat(locale, { dateStyle: "long", timeZone: "UTC" }).format(new Date(published.date));

for (const lang of langs) {
  test(`${lang}: the Install page gives the beta's script, what it needs, how to check it and the way back`, async ({ page, context }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]);
    await page.goto(`/${lang}/download/`);
    await alive(page);
    const t = dicts[lang].download;
    const release = page.locator(".release");
    await expect(release).toContainText(published.version);
    await expect(release).toContainText(t.beta);
    await expect(release).toContainText(longDate(lang === "fr" ? "fr-FR" : "en-GB"));
    await expect(page.locator("#before")).toContainText("Omarchy 4.6");
    await expect(page.locator("#before")).toContainText("x86_64");
    for (const pkg of ["grassfield-desktop", "grassfield-compositor", "grassfield-store", "grassfield-login-themes", "grassfield-icons", "grassfield-wallpapers", "grassfield-hold", "grassfield-keyring"]) {
      await expect(page.locator("#packages dt code", { hasText: pkg })).toHaveCount(1);
    }
    for (const option of ["--dry-run", "--session grassfield|omarchy", "--without-login-themes", "--no-snapshot", "--yes", "--uninstall"]) {
      await expect(page.locator("#during dt code", { hasText: option })).toHaveCount(1);
    }
    await expect(page.locator("#fingerprint")).toContainText("E492 1A38 2C34 9308 BAA5");
    // ADR-0043 IN8: the script's SHA-256 on the site, next to the download-check-run form (the 1.0.0-rc13 render, 2026-12-11)
    await expect(page.locator("#sha256")).toHaveText("eda7ef21 23b3b6fa 27b832c3 b1471d65 5c4c5de6 477953d7 044b745f c4095131");
    await expect(page.locator('a[href="https://packages.grassfield.site/grassfield-signing-key.asc"]')).toBeVisible();

    for (const [place, expected] of [["#top", commands.oneLine], ["#check", commands.checked], ["#uninstall", commands.uninstall]] as const) {
      const copy = page.locator(`${place} [data-copy]`);
      await copy.click();
      await expect(copy).toHaveText(dicts[lang].site.copied);
      expect(await page.evaluate(() => navigator.clipboard.readText())).toBe(expected);
    }
  });
}

test("no page says the release is still to come", async ({ page }) => {
  for (const path of ["", "os/", "download/", "faq/"]) {
    for (const lang of langs) {
      await page.goto(`/${lang}/${path}`);
      await expect(page.locator("main")).not.toContainText(/pas encore publi|arrive bientôt|bientôt disponible|not released yet|coming soon|in testing|en test\b/i);
    }
  }
});

test("the site loads nothing from other origins and sets no cookies", async ({ page, context }) => {
  const foreign: string[] = [];
  page.on("request", (r) => {
    const u = new URL(r.url());
    if (!["localhost", "127.0.0.1"].includes(u.hostname) && !u.protocol.startsWith("data")) foreign.push(r.url());
  });
  for (const path of ["/fr/", "/fr/desktop/", "/en/download/"]) {
    await page.goto(path);
    await scrollThrough(page);
  }
  expect(foreign).toEqual([]);
  expect(await context.cookies()).toEqual([]);
  expect(await page.evaluate(() => localStorage.length)).toBe(0);
});

test("a content security policy runs each page's own inline scripts and refuses any other", async ({ page }) => {
  const errors = collectErrors(page);
  for (const path of ["/fr/", "/en/faq/", "/fr/desktop/"]) {
    await page.goto(path);
    await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
    await alive(page);
  }
  await page.goto("/missing/");
  await expect(page.locator('meta[http-equiv="Content-Security-Policy"]')).toHaveCount(1);
  expect(errors.filter((e) => !e.includes("404"))).toEqual([]);
  const injected = await page.evaluate(() => {
    const s = document.createElement("script");
    s.textContent = "document.documentElement.dataset.injected = '1'";
    document.head.append(s);
    return document.documentElement.dataset.injected ?? null;
  });
  expect(injected).toBeNull();
});

test("no banned product name in the site's text", () => {
  const banned = ["Finder", "Spotlight", "Mission Control", "Launchpad", "Stage Manager", "Quick Look", "Siri", "iCloud", "macOS", "Mac OS", "Apple", "Liquid Glass", "Tahoe", "Golden Gate", "AirDrop", "AirPlay", "Exposé", "Time Machine", "Handoff", "Sidecar", "FaceTime", "Safari", "Keychain", "Retina", "Touch ID", "Aqua", "Cupertino", "Sequoia", "Sonoma", "SF Pro", "SF Symbols", "San Francisco", "Night Shift", "True Tone", "Notification Center", "Dashboard", "Continuity", "Ventura", "Monterey", "Big Sur", "Catalina", "Mojave", "Split View", "Control Center", "Hot Corners?", "Spaces", "Centre de contrôle", "Centre de notifications", "Coins actifs"];
  const pattern = new RegExp(`(?<![\\p{L}\\p{N}])(?:${banned.join("|")})(?![\\p{L}\\p{N}])`, "iu");
  const words = (v: unknown): string[] => (typeof v === "string" ? [v] : Array.isArray(v) ? v.flatMap(words) : v && typeof v === "object" ? Object.values(v).flatMap(words) : []);
  expect([...words(fr), ...words(en)].filter((t) => pattern.test(t) || /(?<!\w)Mac(?!\w)/.test(t))).toEqual([]);
});
