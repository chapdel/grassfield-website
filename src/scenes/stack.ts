import { $, $$, calm, compact } from "./dom";

// The stack's moving parts: the reading line under each band, the bands that rise under the pointer, the phone's Menu and
// the Copy buttons.
export function mountStack(words: { copied: string; selected: string }, signal: AbortSignal) {
  const stack = $(".stack");
  const bands = $$(".band", stack);
  const planes = $$(".plane", stack);
  const last = bands.length - 1;
  let top: number[] = [];
  let tall: number[] = [];
  let bottom: number[] = [];
  let current = 0;
  let asked = 0;

  const measure = () => {
    const styles = bands.map((b) => getComputedStyle(b));
    top = styles.map((c) => parseFloat(c.top));
    bottom = styles.map((c) => parseFloat(c.bottom)); // NaN on a phone, where only the last band waits at the bottom
    tall = bands.map((b) => b.offsetHeight);
  };
  // The part of the screen a plateau has for itself, between the bands above and below.
  const from = (i: number) => top[i]! + tall[i]!;
  const to = (i: number) => (i === last ? innerHeight : compact() ? innerHeight - tall[last]! : innerHeight - bottom[i + 1]! - tall[i + 1]!);

  const read = () => {
    asked = 0;
    const box = planes.map((p) => p.getBoundingClientRect());
    current = 0;
    box.forEach((r, i) => { if (r.top <= from(i) + 40) current = i; });
    bands.forEach((b, i) => {
      const room = box[i]!.height - (to(i) - from(i));
      const p = i !== current ? 0 : room < 5 ? 1 : Math.min(1, Math.max(0, (from(i) - box[i]!.top) / room));
      b.style.setProperty("--p", String(p));
      b.classList.toggle("stuck", i > current && Math.abs(b.offsetTop - scrollY - (innerHeight - bottom[i]! - tall[i]!)) < 2);
      b.querySelector("h2 a")?.setAttribute("aria-current", String(i === current));
    });
    bands[last]!.classList.toggle("up", box[last]!.top < 130);
  };

  const again = () => { measure(); read(); };
  addEventListener("scroll", () => { stack.classList.add("moving"); asked ||= requestAnimationFrame(read); }, { passive: true, signal });
  addEventListener("pointermove", () => stack.classList.remove("moving"), { passive: true, signal });
  addEventListener("resize", again, { signal });
  again();
  void document.fonts?.ready.then(again);

  // Menu: the whole stack at once, one tap goes there. The jump happens under the sheet, so the page never flies past.
  const sheet = $<HTMLDialogElement>("#menu");
  $("#menu-open").addEventListener("click", (e) => {
    e.preventDefault();
    $$<HTMLAnchorElement>(".sheet-bands a", sheet).forEach((a) => a.setAttribute("aria-current", String(a.hash === `#${planes[current]!.id}`)));
    sheet.showModal();
    if (!calm()) $$(".sheet-bands a", sheet).forEach((a, i) => a.animate([{ transform: `translateY(${60 + i * 34}px)`, opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 300, easing: "cubic-bezier(.32,.72,0,1)" }));
  }, { signal });
  $("#menu-close").addEventListener("click", () => sheet.close(), { signal });
  sheet.addEventListener("click", (e) => {
    if (!(e.target as Element).closest('a[href^="#"]')) return;
    const root = document.documentElement.style;
    root.scrollBehavior = "auto";
    sheet.close();
    setTimeout(() => { root.scrollBehavior = ""; }, 120);
  }, { signal });
  addEventListener("resize", () => { if (!compact() && sheet.open) sheet.close(); }, { signal });
  addEventListener("pagehide", () => sheet.close(), { signal }); // Back must not show the page under an open Menu

  $$<HTMLButtonElement>("[data-copy]", stack).forEach((b) => {
    const label = b.textContent;
    b.addEventListener("click", async () => {
      const command = b.closest(".cmd");
      try {
        await navigator.clipboard.writeText(b.dataset.copy!);
        b.textContent = words.copied;
      } catch {
        // No clipboard here: select the command so the visitor's own copy key works.
        const code = command?.querySelector("code") ?? $("#install .cmd code");
        code.scrollIntoView({ block: "center" });
        getSelection()?.selectAllChildren(code);
        b.textContent = words.selected;
      }
      command?.classList.add("did");
      setTimeout(() => { b.textContent = label; command?.classList.remove("did"); }, 2200);
    }, { signal });
  });
}
