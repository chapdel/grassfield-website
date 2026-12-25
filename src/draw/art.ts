import { phases, type Phase } from "@/lib/product";

// The product's own wallpaper: its tokens and the geometry of GrassfieldArtwork.qml, as an SVG string. The same function
// draws on the server and in the scenes. `id` names the gradients and must be unique in the page.
export function art(phase: Phase, id: string, W = 1600, H = 1000): string {
  const { sky, sun, at, hills } = phases[phase];
  const [x, y, r] = at as [number, number, number];
  const hill = (color: string, base: number, amp: number, shift: number) => {
    const p = (px: number, k: number) => `${W * px} ${Math.round(H * (base + amp * k) * 10) / 10}`;
    const s = (d: number) => -Math.sin(shift + d);
    return `<path fill="${color}" d="M0 ${H}L${p(0, s(0))}C${p(0.18, -2)} ${p(0.34, 1)} ${p(0.5, s(2))}S${p(0.84, 0.8)} ${p(1, s(4))}V${H}Z"/>`;
  };
  const relief: [number, number, number][] = [[0.62, 0.1, 0], [0.72, 0.09, 1.3], [0.82, 0.08, 2.6], [0.92, 0.06, 3.9]];
  const stop = (offset: number, color: string, alpha = 1) => `<stop offset="${offset}" stop-color="${color}" stop-opacity="${alpha}"/>`;
  return (
    `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMax slice" aria-hidden="true"><defs>` +
    `<linearGradient id="${id}" x2="0" y2="1">${stop(0, sky[0]!)}${stop(0.55, sky[1]!)}${stop(0.78, sky[2]!)}</linearGradient>` +
    `<radialGradient id="${id}s">${stop(0, sun)}${stop(0.35, sun, 0.55)}${stop(1, sun, 0)}</radialGradient></defs>` +
    `<rect width="${W}" height="${H}" fill="url(#${id})"/><circle cx="${W * x}" cy="${H * y}" r="${H * r}" fill="url(#${id}s)"/>` +
    `${relief.map(([b, a, s], i) => hill(hills[i]!, b, a, s)).join("")}</svg>`
  );
}
