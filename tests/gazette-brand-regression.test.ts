import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

test("WEIRD homepage makes the Blender newsroom the seven-desk navigation", () => {
  const home = read("app/page.tsx");
  const model = read("app/components/gazette-newsroom-3d.tsx");
  const header = read("app/components/site-header.tsx");
  const footer = read("app/components/site-footer.tsx");
  const css = read("app/gazette.css");
  assert.match(home, /GazetteNewsroom3D/);
  assert.match(home, /A NEWSROOM FOR THE THINGS/);
  assert.match(home, /SEVEN DESKS/);
  assert.match(home, /sections\.map/);
  assert.match(home, /id="office"/);
  assert.match(model, /weird-trenches-gazette\.glb/);
  assert.match(model, /slot: "hotspot-" \+ destination\.number/);
  assert.equal((model.match(/slug: "/g) ?? []).length, 7);
  assert.match(header, /sections\.map/);
  assert.match(footer, /sections\.map/);
  assert.match(css, /\.gazette-office-hotspot/);
  assert.match(css, /\.gazette-desk-grid/);
  assert.match(css, /prefers-reduced-motion/);
  for (const slug of ["breaking-trenches", "kol-watch", "the-rug-report", "launchpad-confessional", "bagholder-diaries", "market-circus", "the-degen-files"]) {
    assert.ok(model.includes('slug: "' + slug + '"'), "3D model must route to " + slug);
  }
});
