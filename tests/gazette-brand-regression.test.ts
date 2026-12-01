import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

test("WEIRD homepage is a full-bleed Blender newsroom with seven editorial destinations", () => {
  const home = read("app/page.tsx");
  const model = read("app/components/gazette-newsroom-3d.tsx");
  const overlay = read("app/components/newsroom-overlay.tsx");
  const css = read("app/gazette.css");

  assert.match(home, /GazetteNewsroom3D/);
  assert.match(home, /NewsroomOverlay/);
  assert.match(home, /gazette-home-immersive/);
  assert.match(home, /id="newsroom-scene"/);
  assert.doesNotMatch(home, /SiteHeader|SiteFooter|gazette-desk-grid|gazette-editorial-contract/);
  assert.match(overlay, /sections\.map/);
  assert.match(overlay, /Open editorial index/);
  assert.match(overlay, /aria-expanded=\{menuOpen\}/);
  assert.match(overlay, /event\.key === "Escape"/);
  assert.match(model, /weird-trenches-gazette\.glb/);
  assert.match(model, /"touch-action": "none"/);
  assert.equal((model.match(/slug: "/g) ?? []).length, 7);
  assert.ok(css.includes(".gazette-home-immersive {"));
  assert.ok(css.includes(".gazette-immersive-scene {"));
  assert.ok(css.includes("body:has(.gazette-home-immersive)"));
  assert.match(css, /\.gazette-office-hotspot/);
  assert.match(css, /prefers-reduced-motion/);

  for (const slug of ["breaking-trenches", "kol-watch", "the-rug-report", "launchpad-confessional", "bagholder-diaries", "market-circus", "the-degen-files"]) {
    assert.ok(model.includes('slug: "' + slug + '"'), "3D model must route to " + slug);
  }
});
