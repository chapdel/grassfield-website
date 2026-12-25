import type { Page } from "@playwright/test";
import fr from "../src/i18n/fr";
import en from "../src/i18n/en";

export const dicts = { fr, en };
export const langs = ["fr", "en"] as const;
export const paths = ["", "desktop/", "apps/", "security/", "os/", "faq/", "download/", "legal/"];
export const phone = (page: Page) => page.viewportSize()!.width <= 900;

export function collectErrors(page: Page) {
  const errors: string[] = [];
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (m) => m.type() === "error" && errors.push(m.text()));
  page.on("requestfailed", (r) => errors.push(`request failed: ${r.url()}`));
  return errors;
}

export async function scrollThrough(page: Page) {
  await page.evaluate(async () => {
    for (let y = 0; y < document.body.scrollHeight; y += 600) {
      window.scrollTo({ top: y, behavior: "instant" });
      await new Promise((r) => setTimeout(r, 25));
    }
  });
}

/** The page's scenes run (the reading line has its first value) and its fonts are there. */
export const alive = async (page: Page) => {
  await page.waitForFunction(() => !!document.querySelector<HTMLElement>("header.band")?.style.getPropertyValue("--p"));
  await page.evaluate(() => document.fonts.ready.then(() => new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)))));
};
export const jump = (page: Page, id: string) => page.evaluate((i) => document.getElementById(i)!.scrollIntoView({ behavior: "instant" }), id);
