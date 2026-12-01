import { existsSync } from "node:fs";
import type { NextConfig } from "next";

// App Router hydration emits inline bootstrap scripts. A per-request nonce requires
// request-time rendering; keep existing static pages prerenderable, allow inline
// script elements, block inline event-handler attributes, and never enable eval.
const contentSecurityPolicy = [
  "default-src 'self'",
  "base-uri 'self'",
  "object-src 'none'",
  "frame-ancestors 'none'",
  "form-action 'self'",
  "script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' https://ajax.googleapis.com",
  "script-src-attr 'none'",
  "worker-src 'self' blob:",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob: https://safherofficial.github.io",
  "font-src 'self' data:",
  "connect-src 'self' https://safherofficial.github.io",
  "frame-src 'none'",
  "manifest-src 'self'",
  "upgrade-insecure-requests",
].join("; ");

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async rewrites() {
    if (!existsSync("public/newsroom-home.html")) return [];
    const sections = ["breaking-trenches", "kol-watch", "rug-report", "investigations", "archives", "community", "editorial"];
    return { beforeFiles: [
      { source: "/", destination: "/newsroom-home.html" },
      ...sections.map(name => ({ source: "/" + name, destination: "/" + name + "/index.html" })),
    ], afterFiles: [], fallback: [] };
  },
  async headers() {
    return [
      {
        source: "/:path*",
        headers: [
          {
            key: "Content-Security-Policy",
            value: contentSecurityPolicy,
          },
        ],
      },
    ];
  },
};

export default nextConfig;
