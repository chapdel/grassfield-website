import { $$ } from "./dom";

/** A radio group with its keys: one tab stop, the arrows choose. */
export function radios(root: HTMLElement, pick: (button: HTMLButtonElement, index: number) => void, signal: AbortSignal) {
  const all = $$<HTMLButtonElement>('[role="radio"]', root);
  const set = (i: number) => {
    all.forEach((b, j) => { b.setAttribute("aria-checked", String(j === i)); b.tabIndex = j === i ? 0 : -1; });
    pick(all[i]!, i);
  };
  all.forEach((b, i) => {
    b.tabIndex = b.getAttribute("aria-checked") === "true" ? 0 : -1;
    b.addEventListener("click", () => set(i), { signal });
    b.addEventListener("keydown", (e) => {
      const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[e.key];
      if (!step) return;
      e.preventDefault();
      const j = (i + step + all.length) % all.length;
      all[j]!.focus();
      set(j);
    }, { signal });
  });
}
