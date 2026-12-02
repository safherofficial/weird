import copy
import datetime as dt
import unittest
from ct.quality import ROOT,read,build_report
class EditorialQualityTests(unittest.TestCase):
    def setUp(self):
        self.now=dt.date(2026,12,2)
        self.packs=read(ROOT/"review"/"evidence-packs.json")
        self.drafts=read(ROOT/"review"/"quality-drafts.json")
    def report(self,drafts=None,date=None):
        return build_report(self.drafts if drafts is None else drafts,self.packs,date or self.now)["drafts"]
    def test_real_drafts_unapproved(self):
        rows=self.report()
        self.assertGreaterEqual(len(rows),5)
        self.assertEqual({d['author_id'] for d in self.drafts},{'boss','wick','byte','cope'})
        for r in rows:
            self.assertEqual(r["errors"],[])
            self.assertFalse(r["publication_allowed"])
            self.assertIsNone(r["quality_score"])
            self.assertTrue(r["manual_checklist"])
        self.assertTrue(any("No verified-fact" in s for s in rows[1]["holds"]))
    def test_uninspected_primary_not_verified(self):
        d=copy.deepcopy(self.drafts[1]);d["paragraphs"][0]["kind"]="VERIFIED FACT"
        self.assertTrue(any("inspected primary" in s for s in self.report([d])[0]["errors"]))
    def test_no_fake_approval_or_unknown_source(self):
        d=copy.deepcopy(self.drafts[0]);d["reviewer"]="Boss";d["paragraphs"][0]["sources"]=["https://example.org/fake"]
        self.assertTrue(any("Unsupported draft" in s for s in self.report([d])[0]["errors"]))
        self.assertTrue(any("unknown or repeated source" in s for s in self.report([d])[0]["errors"]))
    def test_future_and_stale(self):
        d=copy.deepcopy(self.drafts[0]);d["as_of"]="2026-12-03"
        self.assertTrue(self.report([d])[0]["errors"])
        self.assertTrue(any("milestone" in s for s in self.report(date=dt.date(2026,12,4))[0]["holds"]))
    def test_satire_cannot_lead_and_duplicate(self):
        d=copy.deepcopy(self.drafts[0]);d["paragraphs"][0],d["paragraphs"][4]=d["paragraphs"][4],d["paragraphs"][0]
        self.assertTrue(any("Lead with" in s for s in self.report([d])[0]["errors"]))
        self.assertTrue(self.report([d,d])[1]["errors"])

    def test_december_edition_source_limits(self):
        rows=self.report()
        self.assertTrue(any("referenced rather than" in s for s in rows[0]["holds"]))
        for r in rows[2:]:
            self.assertTrue(any("No original X status" in s for s in r["holds"]))
            if r["event_id"]=="sol-name-copy-2026-12-02":
                self.assertTrue(any("No verified-fact" in s for s in r["holds"]))
            else:
                self.assertFalse(any("No verified-fact" in s for s in r["holds"]))
            self.assertFalse(r["publication_allowed"])
            self.assertEqual(r["errors"],[])
        p=next(p for p in self.packs if p["id"]=="sol-etf-split-2026-12-01")
        self.assertEqual(len({s["origin"] for s in p["sources"]}),1)

    def test_all_edition_art_registered(self):
        from ct.artwork import artwork_for
        for d in self.drafts:
            a=artwork_for(d)
            self.assertIsNotNone(a)
            self.assertIn("Editorial illustration",a["caption"])
            self.assertTrue((ROOT.parent/"github-pages"/"assets"/"artwork"/(a["id"]+".svg")).is_file())

    def test_final_source_review(self):
        rows=self.report()
        for ident in ("sol-etf-split-2026-12-01","wet-calendar-disagreement-2026-12-02"):
            row=next(r for r in rows if r["event_id"]==ident)
            self.assertFalse(any("No verified-fact" in s for s in row["holds"]))
            self.assertTrue(any("No original X status" in s for s in row["holds"]))
        p=next(p for p in self.packs if p["id"]=="wet-calendar-disagreement-2026-12-02")
        self.assertEqual(next(s for s in p["sources"] if "tokenomist.ai" in s["url"])["access"],"unavailable")
