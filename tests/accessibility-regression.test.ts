import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("all seven desk destinations have accessible navigation as well as 3D hotspots", () => {
  const header = readFileSync("app/components/site-header.tsx", "utf8");
  const home = readFileSync("app/page.tsx", "utf8");
  const overlay = readFileSync("app/components/newsroom-overlay.tsx", "utf8");
  const model = readFileSync("app/components/gazette-newsroom-3d.tsx", "utf8");
  const page = readFileSync("app/sections/[slug]/page.tsx", "utf8");
  const css = readFileSync("app/gazette.css", "utf8");

  assert.match(header, /aria-label="Editorial desks"/);
  assert.match(header, /aria-label="All editorial desks"/);
  assert.match(header, /aria-controls=\{menuId\}/);
  assert.match(header, /aria-expanded=\{menuOpen\}/);
  assert.match(overlay, /aria-label="Seven editorial desks"/);
  assert.match(overlay, /aria-controls=\{menuId\}/);
  assert.match(overlay, /aria-expanded=\{menuOpen\}/);
  assert.match(overlay, /event\.key === "Escape"/);
  assert.match(home, /aria-labelledby="newsroom-title"/);
  assert.match(overlay, /<h1 id="newsroom-title">/);
  assert.match(model, /aria-label": "Enter "/);
  assert.match(model, /data-position/);
  assert.match(model, /"touch-action": "none"/);
  assert.match(page, /aria-labelledby="desk-title"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
});
