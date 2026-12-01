import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("all seven desk destinations have accessible link navigation in addition to the 3D hotspots", () => {
  const header = readFileSync("app/components/site-header.tsx", "utf8");
  const home = readFileSync("app/page.tsx", "utf8");
  const model = readFileSync("app/components/gazette-newsroom-3d.tsx", "utf8");
  const page = readFileSync("app/sections/[slug]/page.tsx", "utf8");
  const css = readFileSync("app/gazette.css", "utf8");

  assert.match(header, /aria-label="Editorial desks"/);
  assert.match(header, /aria-label="All editorial desks"/);
  assert.match(header, /aria-controls=\{menuId\}/);
  assert.match(header, /aria-expanded=\{menuOpen\}/);
  assert.match(header, /event\.key === "Escape"/);
  assert.match(model, /aria-label": "Enter "/);
  assert.match(model, /data-position/);
  assert.match(home, /aria-label="Interactive three-dimensional WEIRD newsroom/);
  assert.match(page, /aria-labelledby="desk-title"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /prefers-reduced-motion/);
});
