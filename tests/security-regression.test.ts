import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the editorial site does not reintroduce wallets, token actions or visitor profiling", () => {
  const home = readFileSync("app/page.tsx", "utf8");
  const header = readFileSync("app/components/site-header.tsx", "utf8");
  const layout = readFileSync("app/layout.tsx", "utf8");
  const privacy = readFileSync("app/privacy/page.tsx", "utf8");
  const terms = readFileSync("app/terms/page.tsx", "utf8");

  assert.doesNotMatch(home + header, /connect wallet|claim token|buy token|trade now/i);
  assert.doesNotMatch(layout, /AchievementToastHost|passport-store/);
  assert.match(privacy, /not used to create an identity or behavioural profile/i);
  assert.match(privacy, /does not operate a separate visitor analytics database/i);
  assert.match(terms, /Nothing on the site is financial, investment, legal, tax, accounting or technical-security advice/i);
});
