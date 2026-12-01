import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { sections } from "../app/sections/sections-data";

test("the seven editorial pages are static and the homepage is an immersive Blender scene", () => {
  const route = readFileSync("app/sections/[slug]/page.tsx", "utf8");
  const home = readFileSync("app/page.tsx", "utf8");
  const overlay = readFileSync("app/components/newsroom-overlay.tsx", "utf8");
  const model = readFileSync("app/components/gazette-newsroom-3d.tsx", "utf8");
  const sitemap = readFileSync("app/sitemap.ts", "utf8");

  assert.equal(sections.length, 7);
  assert.match(route, /export const dynamicParams = false/);
  assert.match(route, /generateStaticParams/);
  assert.match(home, /gazette-home-immersive/);
  assert.match(home, /NewsroomOverlay/);
  assert.doesNotMatch(home, /SiteHeader|SiteFooter|gazette-desk-card/);
  assert.match(overlay, /sections\.map/);
  assert.match(model, /weird-trenches-gazette\.glb/);
  assert.match(sitemap, /sections\.map/);
  assert.ok(existsSync("public/assets/weird-trenches-gazette.glb"));\n  assert.ok(existsSync("public/assets/weird-chief-cat.glb"));
  assert.ok(existsSync("app/privacy/page.tsx"));
  assert.ok(existsSync("app/terms/page.tsx"));
});
