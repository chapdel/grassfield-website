// The few helpers the scenes share.
export const $ = <E extends Element = HTMLElement>(selector: string, root: ParentNode = document) => {
  const found = root.querySelector<E>(selector);
  if (!found) throw new Error(`no ${selector} in the page`);
  return found;
};
export const $$ = <E extends Element = HTMLElement>(selector: string, root: ParentNode = document) => [...root.querySelectorAll<E>(selector)];

export const el = <E extends HTMLElement = HTMLElement>(html: string) => {
  const t = document.createElement("template");
  t.innerHTML = html.trim();
  return t.content.firstElementChild as E;
};

/** Sets left, top, width… in px. */
export const px = (e: HTMLElement, box: Partial<Record<"left" | "top" | "width" | "height", number>>) => {
  for (const [k, v] of Object.entries(box)) e.style.setProperty(k, `${v}px`);
};

/** Writes a text only when it changes, so a live region says nothing at load. */
export const say = (e: HTMLElement, text: string) => { if (e.textContent !== text) e.textContent = text; };

/** Reduce Motion: every movement becomes a fade of at most 100 ms, or nothing. */
export const calm = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** One band at a time and a Menu: phones and short windows. The same query is in globals.css. */
export const compact = () => matchMedia("(max-width: 900px), (max-height: 640px)").matches;

export const clamp = (v: number, min: number, max: number) => Math.max(min, Math.min(max, v));

/** The product's Sprout: a panel or a window grows from where it was asked for. */
export const sprout = (e: Element, delay = 0) =>
  calm()
    ? e.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 100, fill: "backwards" })
    : e.animate([{ transform: "scale(.85)", opacity: 0 }, { opacity: 1, offset: 0.35 }, { transform: "none", opacity: 1 }], { duration: 350, delay, fill: "backwards", easing: "cubic-bezier(.5,1.86,.7,1)" });

/** Runs once, when the element is mostly in view. */
export const whenSeen = (e: Element, threshold: number, run: () => void, signal: AbortSignal) => {
  const io = new IntersectionObserver((es) => {
    if (!es.some((x) => x.isIntersecting)) return;
    io.disconnect();
    run();
  }, { threshold });
  io.observe(e);
  signal.addEventListener("abort", () => io.disconnect());
};
