import localFont from "next/font/local";

// Inter (SIL OFL 1.1, src/fonts/OFL.txt), variable on weight and optical size: the Grassfield session font.
export const inter = localFont({
  src: "../fonts/inter-latin-opsz-normal.woff2",
  variable: "--font-inter",
  weight: "100 900",
  display: "swap",
  fallback: ["Noto Sans", "system-ui", "sans-serif"],
});

// Fraunces (SIL OFL 1.1, src/fonts/OFL-Fraunces.txt) as the product sets it: weight 500, SOFT 50, WONK 0, the optical
// size following the size. The file holds only that cut (NOTICE.md says how it was made).
export const fraunces = localFont({
  src: "../fonts/fraunces-latin-500.woff2",
  variable: "--font-fraunces",
  weight: "500",
  display: "swap",
  fallback: ["Georgia", "Noto Serif", "serif"],
});
