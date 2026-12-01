import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";
import { sections } from "../app/sections/sections-data";

test("SEO metadata and sitemap expose only the seven new editorial destinations", () => {
  const layout = readFileSync("app/layout.tsx", "utf8");
  const sitemap = readFileSync("app/sitemap.ts", "utf8");
  const page = readFileSync("app/sections/[slug]/page.tsx", "utf8");
  const config = readFileSync("next.config.ts", "utf8");

  assert.match(layout, /WEIRD — THE TRENCHES GAZETTE/);
  assert.match(layout, /metadataBase/);
  assert.match(page, /generateStaticParams/);
  assert.match(page, /generateMetadata/);
  assert.match(sitemap, /sections\.map/);
  assert.match(sitemap, /\/privacy\//);
  assert.match(sitemap, /\/terms\//);
  assert.match(config, /output: "export"/);
  assert.equal(sections.length, 7);
  assert.doesNotMatch(sitemap, /daily-office|passport|audit|simulator|museum|club/i);
});
