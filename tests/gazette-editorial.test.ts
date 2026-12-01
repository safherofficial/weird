import assert from "node:assert/strict";
import { test } from "node:test";
import { sections, getDesk, getRelatedDesks } from "../app/sections/sections-data";

test("the seven new editorial desks are unique, complete and linked to one another", () => {
  assert.equal(sections.length, 7);
  assert.equal(new Set(sections.map((desk) => desk.slug)).size, 7);
  assert.equal(new Set(sections.map((desk) => desk.name)).size, 7);

  for (const desk of sections) {
    assert.equal(desk.number.length, 2);
    assert.match(desk.slug, /^[a-z0-9-]+$/);
    assert.ok(desk.name.length > 4);
    assert.ok(desk.deck.length > 70, desk.name + " needs a useful introduction");
    assert.ok(desk.mission.length > 180, desk.name + " needs an editorial mandate");
    assert.equal(desk.coverage.length, 3);
    assert.equal(desk.formats.length, 3);
    assert.equal(desk.specimen.paragraphs.length, 3);
    assert.ok(desk.specimen.headline.length > 20);
    assert.ok(desk.specimen.closing.length > 25);
    assert.equal(desk.standards.length, 3);
    assert.ok(desk.related.length >= 2);
    assert.ok(desk.related.every((slug) => slug !== desk.slug && sections.some((item) => item.slug === slug)));
    assert.match(desk.specimen.label, /FICTIONAL|SATIRICAL|ILLUSTRATIVE|COMPOSITE/i);
    assert.equal(getDesk(desk.slug)?.slug, desk.slug);
    assert.ok(getRelatedDesks(desk).length >= 2);
  }
  assert.equal(getDesk("old-project-route"), undefined);
});

test("each desk has its own editorial territory and explicit evidence boundaries", () => {
  assert.deepEqual(sections.map((desk) => desk.name), [
    "BREAKING TRENCHES", "KOL WATCH", "THE RUG REPORT", "LAUNCHPAD CONFESSIONAL",
    "BAGHOLDER DIARIES", "MARKET CIRCUS", "THE DEGEN FILES"
  ]);
  assert.ok(getDesk("breaking-trenches")?.standards.some((rule) => /timestamp/i.test(rule.description)));
  assert.ok(getDesk("kol-watch")?.coverage.some((line) => /disclosure/i.test(line)));
  assert.ok(getDesk("the-rug-report")?.standards.some((rule) => /fraud|theft|rug pull/i.test(rule.description)));
  assert.ok(getDesk("launchpad-confessional")?.coverage.some((line) => /bonding curves/i.test(line)));
  assert.ok(getDesk("bagholder-diaries")?.standards.some((rule) => /permission/i.test(rule.description)));
  assert.ok(getDesk("market-circus")?.standards.some((rule) => /trading signals/i.test(rule.description)));
  assert.ok(getDesk("the-degen-files")?.standards.some((rule) => /wallets are not people/i.test(rule.title)));
});
