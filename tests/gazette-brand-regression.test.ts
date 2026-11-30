import assert from "node:assert/strict";
import { existsSync, readFileSync } from "node:fs";
import { test } from "node:test";

const read = (path: string) => readFileSync(path, "utf8");

test("WEIRD homepage is the Trenches Gazette and keeps the existing editorial routes", () => {
  const home = read("app/page.tsx");
  const header = read("app/components/department-header.tsx");
  const footer = read("app/components/department-footer.tsx");
  const layout = read("app/layout.tsx");
  const cat = read("app/components/gazette-cat.tsx");
  const styles = read("app/gazette.css");
  const divisions = read("app/divisions.ts");

  assert.match(home, /THE TRENCHES/);
  assert.match(home, /HAVE A/);
  assert.match(home, /WEIRD/);
  assert.match(home, /departmentGroups\.map/);
  assert.match(home, /<strong>{departments\.length}<\/strong><span>DIVISIONS<\/span>/);
  assert.match(home, /<strong>{departments\.length}<\/strong><span>PUBLIC DESTINATIONS<\/span>/);

  assert.match(header, /THE TRENCHES GAZETTE/);
  assert.match(header, /THE READER PASS/);
  assert.match(footer, /WEIRD PRESS/);
  assert.match(layout, /WEIRD — THE TRENCHES GAZETTE/);
  assert.match(layout, /gazette\.css/);
  assert.doesNotMatch(layout, /token is confirmed/i);

  for (const role of ["editor", "shill", "professor", "bagholder"]) {
    assert.ok(cat.includes('"' + role + '"'), "The newsroom cast must include " + role);
  }
  assert.match(cat, /radialGradient/);
  assert.match(styles, /gazette-staff-grid/);
  assert.match(styles, /prefers-reduced-motion/);

  for (const route of [
    "/daily-office",
    "/stories",
    "/daily-office/onchain",
    "/archives",
    "/club",
    "/passport",
  ]) {
    assert.ok(home.includes('href="' + route + '"'), "The front page must retain " + route);
  }
  assert.ok(existsSync("app/daily-office/page.tsx"));
  assert.ok(existsSync("app/daily-office/onchain/page.tsx"));
  assert.ok(existsSync("app/archives/page.tsx"));
  assert.ok(divisions.includes("GOVERNANCE ACCOUNTABILITY OFFICE"));
});
