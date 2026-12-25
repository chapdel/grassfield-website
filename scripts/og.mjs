// Renders public/og.png (1200 × 630) from the built site's home page. Run after `npm run build`: node scripts/og.mjs
import { spawn } from "node:child_process";
import { chromium } from "@playwright/test";

const server = spawn("node", ["scripts/serve.mjs", "4399"], { stdio: "ignore" });
await new Promise((r) => setTimeout(r, 500));
try {
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1600, height: 840 }, deviceScaleFactor: 0.75, reducedMotion: "reduce" });
  await page.goto("http://localhost:4399/en/", { waitUntil: "networkidle" });
  // the name, the title, the Dock and the stack: no links and no button, the image is about the product
  await page.addStyleTag({ content: "header nav, header .lang, .band .btn { display: none !important } .band.last h2 span { margin-right: 0 !important }" });
  // the memo invites a visitor to fold it: a picture shows an ordinary one
  await page.locator(".hero .memo").evaluate((e) => { e.textContent = "Call Awa back before 6\nBread, mangoes, coffee\nTickets to Bafoussam"; });
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map((i) => i.decode().catch(() => {}))]));
  await page.waitForTimeout(400);
  await page.screenshot({ path: "public/og.png" });
  await browser.close();
} finally {
  server.kill();
}
