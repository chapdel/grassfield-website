import type { Dict } from "@/i18n";
import { icon, type App } from "@/draw/windows";
import { $, $$, calm, clamp, compact, el, px, say, sprout, whenSeen } from "./dom";
import { Desk } from "./desk";
import { onWidth } from "./hero";

// Five things to do, and nobody says how: the visitor finds out that their hands already know this desktop.
export function mountGestures(d: Dict["desk"], t: Dict["home"]["gestures"], signal: AbortSignal) {
  const root = $("#desk-try");
  $$(":scope > .win, :scope > .dock", root).forEach((e) => e.remove()); // the server's still picture
  const desk = new Desk(root, d, ["files", "memos", "preview", "activity", "settings", "store"], (it, w) => {
    const k = it.wins.length;
    return [clamp(60 + k * 90, 6, Math.max(6, root.clientWidth - w - 10)), 44 + k * 26];
  }, signal);

  const seed = () => {
    desk.clear();
    desk.overview(false);
    desk.wins.forEach((w) => w.el.remove());
    desk.wins = [];
    const [W, H, wide] = [root.clientWidth, root.clientHeight, !compact()];
    const files = desk.open("files", wide ? [W * 0.24, 52] : [W * 0.05, 38], true).el;
    desk.open("memos", wide ? [W * 0.62, H * 0.3] : [Math.min(W * 0.2, W - desk.size("memos")[0] - 8), H * 0.42], true);
    files.style.height = `${Math.min(files.offsetHeight, desk.dock.offsetTop - files.offsetTop - 14)}px`;
  };
  const documents = () => desk.open("files", undefined, true);

  // What finishes each task of the dictionary, and how "Show me" does it.
  const goals: [string, () => void][] = [
    ["move memos", () => {
      const e = desk.open("memos", undefined, true).el;
      px(e, { left: Math.max(8, e.offsetLeft - root.clientWidth * 0.12), top: e.offsetTop + 30 });
      desk.did("move", "memos");
    }],
    ["fold files", () => desk.fold(documents())],
    ["open files", () => { const w = desk.get("files"); if (w?.min) desk.restore(w); else desk.did("open", "files"); }],
    ["left files", () => desk.put(documents(), "left")],
    ["look morning", () => { documents(); desk.pick($('[data-file="morning"]', root)); desk.look(); }],
  ];
  const segments = $$("#score i");
  const [question, hint, show, more] = [$("#q"), $("#hint"), $("#show"), $("#more")];
  let done: ("ok" | "aid" | undefined)[] = [];
  let at = 0; // the current task, goals.length once all are done, -1 between two
  let helped = false;
  let timer: ReturnType<typeof setTimeout>;

  const ask = () => {
    at = goals.findIndex((_, i) => !done[i]);
    if (at < 0) at = goals.length;
    const end = at === goals.length;
    const own = done.filter((x) => x === "ok").length;
    clearTimeout(timer);
    say(question, !end ? t.tasks[at]![0]! : own === goals.length ? t.endAll : own > 2 ? `${own} ${t.endMost}` : t.endSome);
    say(hint, end ? t.endHint : at ? "" : t.nobody);
    show.textContent = end ? t.again : t.show;
    more.hidden = !end;
    segments.forEach((s, i) => { s.className = done[i] ?? ""; });
    $("#score").setAttribute("aria-label", `${done.filter(Boolean).length} ${t.score}`);
    if (!end) timer = setTimeout(() => { hint.textContent = t.tasks[at]?.[1] ?? ""; }, at ? 7000 : 12000);
    root.querySelector(".key")?.remove();
    if (at === 4 && matchMedia("(hover: none)").matches) { // a phone has no Space bar
      const key = el(`<button type="button" class="key">${d.space}</button>`);
      key.onclick = () => { if (desk.selected?.isConnected) desk.look(); else hint.textContent = t.pickFirst; };
      root.append(key);
    }
  };
  desk.did = (what, who) => {
    if (goals[at]?.[0] !== `${what} ${who}`) return;
    done[at] = helped ? "aid" : "ok";
    helped = false;
    at = -1;
    setTimeout(ask, 500);
  };
  show.addEventListener("click", () => {
    if (at === goals.length) { done = []; seed(); ask(); return; }
    if (at < 0) return;
    desk.clear();
    desk.overview(false);
    helped = true;
    goals[at]![1]();
  }, { signal });

  const find = () => {
    const rows = d.results.map(([app, name, kind], i) => `<p${i ? "" : ' class="sel"'}>${icon(app as App)}${name}<span>${kind}</span></p>`).join("");
    const panel = el(`<div class="panel mist"><span class="in"></span>${rows}</div>`);
    root.append(panel);
    panel.style.transformOrigin = "50% 0";
    sprout(panel);
    [...d.typed].forEach((c, i) => setTimeout(() => { $(".in", panel).textContent += c; }, calm() ? 0 : 260 + i * 130));
  };
  $("#see-all").addEventListener("click", () => { desk.clear(); desk.overview(!root.classList.contains("ov")); }, { signal });
  $("#find").addEventListener("click", () => { desk.clear(); desk.overview(false); find(); }, { signal });
  // Esc works from the buttons above the desktop too.
  $(".ask").addEventListener("keydown", (e) => { if (e.key === "Escape") desk.escape(); }, { signal });
  root.addEventListener("pointerdown", (e) => {
    if (!(e.target as Element).closest(".panel, .look, .key")) $$(".panel, .look", root).forEach((x) => x.remove());
  }, { signal });

  seed();
  ask();
  clearTimeout(timer!); // the first hint waits until the visitor is here
  whenSeen($(".ask"), 0.9, ask, signal);
  question.parentElement!.setAttribute("aria-live", "polite"); // from now on: what is written at load is not news
  onWidth(() => desk.keepInside(), signal);
  signal.addEventListener("abort", () => clearTimeout(timer));
}
