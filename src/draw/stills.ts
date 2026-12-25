import type { Phase } from "@/lib/product";
import { art } from "./art";
import { capsuleHtml, feedHtml, icon, layoutHtml, menuHtml, windowHtml, type App, type Words } from "./windows";

// Still pictures of the desktop for the inner pages, drawn on the server from the same parts as the home page's scenes.
const row: App[] = ["files", "memos", "preview", "activity", "screenshot", "settings", "store"];

const dock = (open: Partial<Record<App, number>>, className = "") =>
  `<div class="dock ${className}">${row.map((a) => `<span class="tile" style="--w:${[0, 25, 50, 70][open[a] ?? 0]}%">${icon(a)}<i></i></span>`).join("")}</div>`;
const screen = (phase: Phase, id: string, inside: string) => `<div class="desk full ${phase}"><div class="wall">${art(phase, id)}</div>${inside}</div>`;
const menu = (t: Words) => menuHtml(t).replace('<span class="clock">', `$&${t.lock.time}`);

/** Each takes the words and returns a whole drawing; pages.css places its parts. */
export const stills = {
  desktop: (t: Words) =>
    screen("day", "sd", menu(t)
      + windowHtml("files", t, "sd1", "", "left:6%;top:58px;width:min(620px,88%);height:62%")
      + windowHtml("preview", t, "sd2", "on roomy", "left:36%;top:22%;width:460px;height:56%")
      + `<div class="corner roomy">${feedHtml(t)}</div>` + dock({ files: 1, preview: 1, store: 1 })),

  /** One window is in its half; the other is about to take the second, from the menu of its Zoom sign. */
  windows: (t: Words) =>
    screen("dawn", "sw", menu(t)
      + windowHtml("files", t, "sw1", "", "left:8px;top:34px;width:calc(50% - 12px);height:calc(100% - 42px)")
      + '<div class="ghost" style="left:calc(50% + 4px);top:34px;width:calc(50% - 12px);height:calc(100% - 42px);opacity:1"></div>'
      + `<div class="placing">${windowHtml("preview", t, "sw2", "on", "inset:0")}${layoutHtml("right")}</div>`),

  /** The three forms of the Dock: on its line, on a shelf of Mist, on nothing. */
  docks: (names: string[]) =>
    (["horizon", "shelf", "air"] as const).map((form, i) => `<figure>${screen((["day", "evening", "dawn"] as const)[i]!, `sk${i}`, dock({ files: 1, memos: 3, activity: 2, settings: 1 }, form === "shelf" ? "shelf mist" : form))}<figcaption>${names[i]}</figcaption></figure>`).join(""),

  overview: (t: Words) => {
    const desktops = (["day", "dawn", "evening"] as const).map((p, i) => `<div class="${i ? "" : "cur"}">${art(p, `sn${i}`, 320, 200)}${t.desktops[i]}</div>`).join("");
    const windows = ([["files", 570, 318], ["memos", 290, 178], ["preview", 480, 330]] as [App, number, number][])
      .map(([a, w, h], i) => `<div class="spot ${i === 1 ? "roomy" : ""}" style="flex:${w} 1 0">${windowHtml(a, t, `so${i}`, "on", `width:${w}px;height:${h}px`)}</div>`).join("");
    return screen("day", "so", `${menu(t)}<div class="veil"></div><div class="names">${desktops}</div><div class="spots">${windows}</div>`).replace("desk full", "desk full ov");
  },

  search: (t: Words) => {
    const results = t.results.map(([a, name, kind], i) => `<p${i ? "" : ' class="sel"'}>${icon(a as App)}${name}<span>${kind}</span></p>`).join("");
    const tiles = t.quick.map((name, i) => `<span class="${i < 2 ? "on" : ""}"><i></i>${name}</span>`).join("");
    return screen("evening", "ss", `${menu(t)}<div class="panel mist still-panel"><span class="in">${t.typed}</span>${results}</div><div class="quick mist roomy">${tiles}<u style="--v:72%"></u><u style="--v:45%"></u></div>`);
  },

  /** What waits in the Feed, beside the screen once it is locked. */
  calm: (t: Words): string => `<div>${screen("night", "sc", `${menu(t)}<div class="corner">${feedHtml(t)}</div>`)}</div><div>${stills.lock(t)}</div>`,

  lock: (t: Words) =>
    `<div class="desk full lockscreen"><div class="wall">${art("evening", "sl")}</div><div class="dim"></div><p class="date">${t.lock.date}</p><p class="hour">${t.lock.time}</p><div class="who"><span>${t.lock.name[0]}</span><b>${t.lock.name}</b><em>${t.lock.field}</em></div></div>`,

  ask: (t: Words) =>
    screen("dawn", "sa", `${menu(t)}<div class="ask-sheet"><b>${t.ask.title}</b><p>${t.ask.body}</p><em>${t.lock.field}</em><div><span>${t.ask.cancel}</span><span class="go">${t.ask.allow}</span></div></div>`),

  /** A file shows itself over its window: Glance. */
  glance: (t: Words) => `${windowHtml("files", t, "ag", "").replace('data-file="morning"', '$& class="sel"')}<div class="glance">${art("dawn", "agl")}</div>`,

  /** The six papers of Memos; one is folded to its bar. */
  papers: (t: Words) =>
    papers.map(([paper, strip], i) => {
      const text = t.papers[i]!;
      return `<div class="paper p${i}" style="--paper:${paper};--strip:${strip}"><div class="bar">${capsuleHtml(t)}${i === 2 ? `<span class="ti">${text}</span>` : ""}</div>${i === 2 ? "" : `<p>${text}</p>`}</div>`;
    }).join(""),

  /** The Viewer on a PDF: thumbnails, a page, and every place where the word is. */
  pdf: (t: Words) => {
    const lines = (n: number) => Array.from({ length: n }, (_, i) => `<i style="--w:${[96, 88, 93, 71, 97, 84, 90, 62][i % 8]}%"></i>`).join("");
    const mark = `<p>${lines(1)}<mark>${t.pdf.find}</mark></p>`;
    const page = `<div class="page"><b>${t.pdf.heading}</b>${lines(3)}${mark}<span>${art("dawn", "ap", 640, 260)}</span>${lines(2)}${mark}${lines(4)}</div>`;
    const thumbs = [1, 2, 3].map((n) => `<span${n === 1 ? ' class="sel"' : ""}><i></i><i></i><i></i>${n}</span>`).join("");
    return windowHtml("preview", t, "apv", "on")
      .replace(/<span class="ti">[^<]*<\/span>/, `<span class="ti">${t.pdf.title}</span><span class="find">${t.pdf.find}</span>`)
      .replace(/<div class="bd">[\s\S]*$/, `<div class="bd"><div class="thumbs">${thumbs}</div>${page}</div></div>`);
  },
};

// memos.*Paper and memos.*Strip in the product's tokens: Gold, Sage, Lichen, Lake, Earth, Light.
const papers = [["#F2E1B6", "#F0DDAC"], ["#BCCFC3", "#B0C6B7"], ["#DEE6E1", "#D6DFDA"], ["#C7D2DB", "#AFBECB"], ["#E7D4CF", "#DBBEB6"], ["#F4F7F2", "#E7EDE6"]];
