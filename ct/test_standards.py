"""Synthetic fixtures only. No live calls, credentials or production article changes."""
import copy
import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path

from ct.desk import challenge, memory
from ct.editions import NOTICE, checksum
from ct.publish import publish, validate, wire_detail, SECTIONS
from ct.quality import build_report
from ct.release import prepare
from ct.standards import CHECKS, grade, priority, receipt


class DeskTests(unittest.TestCase):
    def setUp(self):
        day = "2026-12-01"
        stamp = day + "T12:00:00Z"
        self.now = dt.datetime.fromisoformat(stamp)
        url = "https://example.org/release"
        src = dict(url=url, access="inspected", kind="primary", platform="official documentation",
                   label="Fixture manual", note="Example entry", date=day, observed=day, origin="manual")
        self.pack = dict(id="fixture", topic="Platform updates", author_id="byte",
                         headline="Synthetic record", angle="Example only", event_date=day,
                         relevance=25, unknowns=["Does it ship?"], sources=[src])
        lead = "The test manual lists a new button for test accounts only."
        copy_fields = dict(author_id="byte", byline="Byte", topic=self.pack["topic"], artwork_id="block0-toll",
                           headline="A button for test accounts", dek="The sample manual limits the feature to tests.",
                           share_text="Which accounts can see the button?",
                           angle="A limited test leaves regular users on the existing interface.",
                           paragraphs=[dict(kind="VERIFIED FACT", text=lead, sources=[url]),
                                       dict(kind="EDITORIAL INTERPRETATION", text="The cat flap accepts cardboard cats only."),
                                       dict(kind="UNKNOWN", text="No rollout date for regular accounts is established.")])
        self.candidate = dict(copy_fields, slug="test-button", event_id="b"*64, section="breaking-trenches",
                              approval="AUTO_APPROVED", reviewer="HISSWIRE Editorial System",
                              published_at=stamp, reviewed_at=stamp, event_at=stamp,
                              sources=[dict(url=url, label=src["label"], kind="primary", access="inspected", observed_at=stamp)])
        del copy_fields["byline"]
        self.notes = dict(section="breaking-trenches", thread="test-button", chain="solana", project="example",
                          new_fact=lead, format="explainer", watch_next="Check the permissions table for regular users.",
                          check_on="2026-12-02", checks={k: True for k in CHECKS},
                          contribution="Compare the permission tiers.", reader_impact="Readers can identify their tier.",
                          alternative="The button might already be visible to all.",
                          x_search="Looked for the original test announcement.",
                          counter_status="NO_CONFLICT_FOUND", counter_source=url, counter_query="test button general availability",
                          counter_result="The eligibility table still lists only test accounts.",
                          claims={"1": [dict(text=lead, url=url)]},
                          proof={"1": {url: "Section 3, eligibility table"}},
                          ratings=dict(relevance=20, originality=14, impact=13, satire=4, follow_up=5))
        self.draft = dict(copy_fields, event_id="fixture", status="DRAFT", as_of=day, editorial=self.notes)
        self.sign()

    def sign(self):
        self.notes["cross_review"] = dict(by="boss", decision="PASS", receipt=receipt(self.draft, self.pack),
                                          challenge="Is this available to everyone?", resolution="Scope limited to test users.")

    def prepare(self):
        return prepare(self.draft, self.pack, self.candidate, [], self.now)

    def test_release_filters_private_notes_and_binds_final_copy(self):
        article = self.prepare()
        page = wire_detail(article, [article])
        self.assertIn(self.notes["watch_next"], page)
        for key in ("counter_query", "cross_review", "alternative", "ratings", "proof"):
            self.assertNotIn(key, json.dumps(article))
        self.assertNotIn(self.notes["counter_query"], page)
        article["dek"] += " Changed."
        with self.assertRaisesRegex(ValueError, "changed"):
            validate([article], self.now)

    def test_reviewer_copy_and_source_substitution(self):
        for target, key, value in [(self.candidate, "angle", "Different text after review."),
                                   (self.draft, "share_text", "Another plausible angle for sharing."),
                                   (self.notes["cross_review"], "by", "byte"),
                                   (self.candidate["sources"][0], "label", "Unreviewed source"),
                                   (self.pack["sources"][0], "note", "Revised after review")]:
            original = target[key]
            target[key] = value
            with self.assertRaises(ValueError):
                self.prepare()
            target[key] = original

    def test_score_never_resolves_a_contradiction_or_missing_fact(self):
        for key, value in [("counter_status", "DISPUTED"), ("proof", {}), ("new_fact", "Changed"),
                           ("checks", {}), ("format", "advertisement"), ("check_on", "2026-11-29")]:
            original = self.notes[key]
            self.notes[key] = value
            self.sign()
            with self.assertRaises(ValueError):
                self.prepare()
            self.notes[key] = original

    def test_missing_claim_and_unsupported_headline_number(self):
        self.notes["claims"]["1"][0]["text"] = "The test manual"
        self.sign()
        with self.assertRaisesRegex(ValueError, "Unmapped factual"):
            self.prepare()
        self.notes["claims"]["1"][0]["text"] = self.notes["new_fact"]
        self.draft["headline"] = self.candidate["headline"] = "A button for 400 accounts"
        self.sign()
        with self.assertRaisesRegex(ValueError, "Unmatched figure"):
            self.prepare()

    def test_update_preserves_publication_time_and_history(self):
        old = copy.deepcopy(self.prepare())
        change = [dict(status="UPDATED", at="2026-12-01T14:00:00Z",
                       reason="New test record.", change="Clarified test scope.")]
        self.candidate["updates"] = self.notes["updates"] = change
        self.candidate["reviewed_at"] = change[0]["at"]
        self.sign()
        now = self.now + dt.timedelta(hours=3)
        new = prepare(self.draft, self.pack, self.candidate, [old], now)
        self.assertEqual(new["published_at"], old["published_at"])
        with self.assertRaisesRegex(ValueError, "Preserve"):
            prepare(self.draft, self.pack, self.candidate, [new], now)

    def test_batch_and_predecessor(self):
        report = build_report([self.draft], [self.pack], self.now.date(), [self.prepare()])["drafts"][0]
        self.assertTrue(any("already covered" in i for i in report["preflight"]["blockers"]))
        self.assertTrue(any("previous dispatch" in i for i in report["preflight"]["blockers"]))
        self.assertFalse(report["publication_allowed"])

    def test_grades_unknown_attention_and_thresholds(self):
        src = self.pack["sources"][0]
        self.assertEqual([grade(dict(src, **delta)) for delta in [
            {"platform": "on-chain"}, {}, {"kind": "secondary", "independent": True}, {"platform": "X"},
            {"record": "screenshot"}, {"access": "referenced"}]], ["S", "A", "B", "C", "D", "D"])
        ratings = dict(relevance=20, originality=15, impact=15, satire=5, follow_up=5)
        score = priority(ratings, 2, 0)
        self.assertEqual((score["floor"], score["ceiling"]), (90, 100))
        self.assertIsNone(score["points"]["attention"])
        self.assertEqual(priority(ratings, 2, 0, 0)["ceiling"], 90)
        self.assertEqual(priority({}, 0, 20)["tier"], "ARCHIVE")

    def test_rug_independent_by_claim(self):
        a = self.prepare()
        a.update(section="rug-report", case_status="DOCUMENTED", right_of_reply="Response not yet available.")
        a["edition"]["format"] = "anatomy"
        for link, group, valid in [("https://mirror.example.org/page", 2, False),
                                   ("https://example.net/page", 1, False), ("https://example.net/page", 2, True)]:
            b = copy.deepcopy(a)
            b["sources"].append(dict(b["sources"][0], url=link))
            b["paragraphs"][0]["sources"].append(link)
            b["edition"]["origins"].append(group)
            b["edition"]["checksum"] = checksum(b)
            if valid:
                validate([b], self.now)
            else:
                with self.assertRaises(ValueError):
                    validate([b], self.now)

    def test_legacy_is_frozen_even_when_backdated(self):
        record = self.prepare()
        del record["edition"]
        with self.assertRaisesRegex(ValueError, "edition"):
            validate([record], self.now)

    def test_due_memory_and_resolution(self):
        article = self.prepare()
        report = memory([article], [], dt.date(2026, 12, 3))
        self.assertEqual(report["follow_up"][0]["status"], "DUE")
        self.assertIsNone(report["metrics"]["audience"])
        article["updates"] = [{"status": "RESOLVED"}]
        self.assertFalse(memory([article], [], dt.date(2026, 12, 3))["follow_up"])

    def test_counter_search_capped_and_untrusted(self):
        groups = [dict(title="Solana update", suggested_author=k, assignment={})
                  for k in ["byte", "byte", "wick", "boss"]]
        calls = []
        def fetch(url, ttl):
            calls.append(url)
            if len(calls) == 1:
                return dict(hits=[dict(url="https://example.com/news", title="Solana rollback", created_at_i=100)])
            return {} if len(calls) == 2 else {"hits": []}
        challenge(groups, fetch, 110, lambda: False)
        self.assertEqual(len(calls), 3)
        checks = [g["assignment"]["countersearch"] for g in groups if g["assignment"]]
        self.assertEqual([r["status"] for r in checks], ["LEADS_ONLY", "UNAVAILABLE", "NO_MATCH"])
        self.assertEqual(checks[0]["leads"][0]["status"], "LEAD_ONLY")
        self.assertTrue(all(r["review_required"] for r in checks))

    def test_correction_then_withdrawal(self):
        a = self.prepare()
        a["updates"] = [dict(status="CORRECTED", at="2026-12-01T13:00:00Z",
                             reason="An ambiguous <label>.", change="Clarified test scope.")]
        a["edition"]["checksum"] = checksum(a)
        validate([a], self.now + dt.timedelta(days=1))
        detail = wire_detail(a, [a])
        self.assertIn("ambiguous &lt;label&gt;", detail)
        self.assertIn("CORRECTED", detail)
        a["updates"].append(dict(a["updates"][0], status="RETRACTED", at="2026-12-01T14:00:00Z"))
        with self.assertRaises(ValueError):
            validate([a])
        notice = {k: a[k] for k in NOTICE}
        notice.update(approval="APPROVED", reviewer="Example editor", reviewed_at="2026-12-01T14:00:00Z")
        with tempfile.TemporaryDirectory() as folder:
            root = Path(folder)
            for section in SECTIONS:
                (root/section).mkdir()
                (root/section/"index.html").write_text("<!--APPROVED-START--><!--APPROVED-END--><!--ROSTER-START--><!--ROSTER-END-->")
            ledger = root/"ledger.json"
            ledger.write_text(json.dumps([notice]))
            self.assertEqual(publish(ledger, root), 0)
            wire = root/"breaking-trenches"
            for page in [wire/"index.html", wire/"archive/index.html"]:
                self.assertNotIn(a["slug"], page.read_text(encoding="utf-8"))
            tombstone = (wire/"articles/test-button/index.html").read_text(encoding="utf-8")
            self.assertIn("Article withdrawn", tombstone)
            self.assertNotIn(a["headline"], tombstone)
