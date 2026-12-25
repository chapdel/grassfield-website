import { sounds } from "@/lib/sounds";
import { $, $$, calm } from "./dom";

// Each alert sound draws its own loudness as a relief on the line.
const relief = (loudness: readonly number[]) => {
  const first = loudness[0]!;
  const p = [0, first * 0.35, first * 0.8, ...loudness, 0];
  const n = p.length - 1;
  let d = "M0 100";
  for (let i = 1; i < n; i++) d += `Q${((i / n) * 1000).toFixed(1)} ${(100 - p[i]! * 0.97).toFixed(1)} ${(((i + 0.5) / n) * 1000).toFixed(1)} ${(100 - (p[i]! + p[i + 1]!) * 0.485).toFixed(1)}`;
  return `${d}L1000 100Z`;
};

export function mountOrigin(signal: AbortSignal) {
  const hill = $<SVGSVGElement>("#relief");
  const buttons = $$("#sounds button");
  let audio: HTMLAudioElement | undefined;
  buttons.forEach((b) => b.addEventListener("click", () => {
    const { seconds, loudness } = sounds[b.dataset.sound as keyof typeof sounds];
    audio?.pause();
    audio = new Audio(`/sounds/${b.dataset.sound}.mp3`);
    audio.play().catch(() => {}); // no sound here: the relief still shows
    buttons.forEach((x) => x.classList.toggle("play", x === b));
    $("path", hill).setAttribute("d", relief(loudness));
    hill.getAnimations().forEach((a) => a.cancel());
    if (calm()) { hill.style.transform = "none"; return; }
    hill.animate(
      [
        { transform: "none", clipPath: "inset(0 100% 0 0)" },
        { transform: "none", clipPath: "inset(0 0 0 0)", offset: 0.4 },
        { transform: "none", clipPath: "inset(0 0 0 0)", offset: 0.72, easing: "cubic-bezier(.4,0,1,1)" },
        { transform: "scaleY(0)", clipPath: "inset(0 0 0 0)" },
      ],
      { duration: Math.max(seconds * 1000, 420) * 2.5 },
    ).onfinish = () => b.classList.remove("play");
  }, { signal }));
  signal.addEventListener("abort", () => audio?.pause());
}
