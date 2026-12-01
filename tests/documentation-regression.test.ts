import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("README and Brand Voice describe the seven-desk editorial release, not the retired product", () => {
  const readme = readFileSync("README.md", "utf8");
  const voice = readFileSync("docs/BRAND_VOICE.md", "utf8");
  const sitemap = readFileSync("app/sitemap.ts", "utf8");

  for (const name of ["BREAKING TRENCHES", "KOL WATCH", "THE RUG REPORT", "LAUNCHPAD CONFESSIONAL", "BAGHOLDER DIARIES", "MARKET CIRCUS", "THE DEGEN FILES"]) {
    assert.ok(readme.includes(name), "README must include " + name);
    assert.ok(voice.includes(name), "Brand Voice must include " + name);
  }
  assert.match(readme, /GitHub Pages/);
  assert.match(readme, /Blender/);
  assert.match(voice, /Facts need sources/);
  assert.match(voice, /Composite.*labelled/i);
  assert.doesNotMatch(readme + voice + sitemap, /Department Passport|thirteen numbered operational divisions|99% CLUB/i);
});
