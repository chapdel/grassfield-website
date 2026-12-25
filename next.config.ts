import type { NextConfig } from "next";

// Static export: the site is plain files, hostable on any static host (no server, no runtime).
const config: NextConfig = {
  output: "export",
  trailingSlash: true,
  images: { unoptimized: true },
  reactStrictMode: true,
  poweredByHeader: false,
  experimental: { globalNotFound: true }, // two root layouts: src/app/global-not-found.tsx is the whole 404 page
};

export default config;
