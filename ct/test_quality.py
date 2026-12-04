import datetime as dt
import unittest
from ct.quality import build_report, review

class EditorialQualityTests(unittest.TestCase):
    def setUp(self):
        self.now=dt.date(2026,12,2)
        self.url="https://example.org/manual"
        self.pack={"id":"synthetic-release","topic":"Platform updates","author_id":"byte","event_date":"2026-12-01",
                   "sources":[{"url":self.url,"access":"inspected","kind":"primary","observed":"2026-12-02","origin":"manual","platform":"official documentation"}]}
        self.draft={"event_id":self.pack["id"],"status":"DRAFT","as_of":"2026-12-02","topic":self.pack["topic"],
                    "author_id":"byte","headline":"A synthetic platform fixture",
                    "dek":"This fictional example exists only to exercise the validator.",
                    "angle":"This invented example tests the distinction between prose and release evidence.",
                    "share_text":"A fictional release validator example.",
                    "paragraphs":[{"kind":"VERIFIED FACT","text":"The test manual describes an imaginary interface.","sources":[self.url]},
                                  {"kind":"EDITORIAL INTERPRETATION","text":"In the fictional newsroom, the menu ordered lunch."},
                                  {"kind":"UNKNOWN","text":"The synthetic fixture makes no claim about real deployments."}]}
    def inspect(self):
        return review(self.draft,{self.pack["id"]:self.pack},self.now)
    def test_primary_without_x_is_not_held(self):
        r=self.inspect()
        self.assertEqual(r["errors"],[])
        self.assertEqual(r["holds"],[])
        self.assertFalse(r["publication_allowed"])
        self.assertTrue(any("No original X status" in s for s in r["warnings"]))
    def test_uninspected_primary_is_not_evidence(self):
        self.pack["sources"][0]["access"]="referenced"
        self.assertTrue(any("inspected primary" in s for s in self.inspect()["errors"]))
    def test_unknown_source_and_forged_decision(self):
        self.draft["reviewer"]="Boss"
        self.draft["paragraphs"][0]["sources"]=["https://example.org/other"]
        errors=self.inspect()["errors"]
        self.assertTrue(any("Unsupported draft" in s for s in errors))
        self.assertTrue(any("unknown or repeated source" in s for s in errors))
    def test_opening_cannot_be_satire(self):
        self.draft["paragraphs"].reverse()
        self.assertTrue(any("Lead with" in s for s in self.inspect()["errors"]))
    def test_future_and_milestone(self):
        self.draft["as_of"]="2026-12-03"
        self.assertTrue(self.inspect()["errors"])
        self.pack["follow_up_date"]="2026-12-02"
        self.assertTrue(any("milestone" in s for s in self.inspect()["holds"]))
    def test_empty_batch_never_approves(self):
        self.assertEqual(build_report([],[],self.now)["drafts"],[])
