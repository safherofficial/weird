import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { test } from "node:test";

test("the not-found page returns visitors to the redesigned newsroom", () => {
  const page = readFileSync("app/not-found.tsx", "utf8");
  const css = readFileSync("app/gazette.css", "utf8");
  assert.match(page, /SiteHeader/);
  assert.match(page, /SiteFooter/);
  assert.match(page, /THIS STORY/);
  assert.match(page, /DOESN'T EXIST/);
  assert.match(page, /href="\/"/);
  assert.match(page, /href="\/#desks"/);
  assert.match(css, /not-found-page/);
});
