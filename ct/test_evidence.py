import copy
import datetime as dt
import json
import unittest
from pathlib import Path
from ct.evidence import build_brief,validate,url_key
class EvidenceTests(unittest.TestCase):
    def setUp(self):
        self.packs=json.loads(Path("ct/review/evidence-packs.json").read_text())
        self.now=dt.date(2026,12,2)
    def test_partial_score_and_chronology(self):
        brief=build_brief(self.packs,self.now)
        p=next(x for x in brief["events"] if x["id"].startswith("pump-block0"))
        self.assertEqual(p["event_age_days"],7)
        self.assertEqual(p["window"],"HISTORICAL_OR_FOLLOW_UP")
        self.assertEqual(p["evidence_age_days"],0)
        self.assertIsNone(p["score_components"]["attention"])
        self.assertEqual(p["score_ceiling"]-p["score_floor"],30)
        self.assertFalse(p["publication_allowed"])
        self.assertFalse(p["direct_x_verified"])
        self.assertFalse(p["independence_verified"])
    def test_duplicate_x_and_bad_dates(self):
        self.assertEqual(url_key("https://twitter.com/Pumpfun/status/2125719336228937841?s=20"),url_key("https://x.com/pumpfun/status/2125719336228937841"))
        p=copy.deepcopy(self.packs[0]);s=copy.deepcopy(p["sources"][0]);s["url"]="https://twitter.com/Pumpfun/status/2125719336228937841?s=20";p["sources"].append(s)
        with self.assertRaises(ValueError):validate([p],self.now)
        p=copy.deepcopy(self.packs[0]);p["sources"][0]["observed"]="2026-12-03"
        with self.assertRaises(ValueError):validate([p],self.now)
    def test_provenance_not_independence(self):
        p=next(x for x in build_brief(self.packs,self.now)["events"] if x["id"].startswith("pump-orderbook"))
        self.assertEqual(p["declared_origin_groups"],1)
        self.assertEqual(p["score_components"]["evidence"],10)
        self.assertEqual(p["inspected_platforms"],["news website"])
    def test_exact_matching_only(self):
        b=build_brief(self.packs,self.now,[{"url":"https://pump.fun/docs/fees?utm_source=x","source_id":"fixture"},{"url":"https://example.org/pump-fees","source_id":"fixture"}])
        p=next(x for x in b["events"] if x["id"].startswith("pump-block0"))
        self.assertEqual(len(p["matching_automatic_leads"]),1)
    def test_reject_unverified_metrics(self):
        p=copy.deepcopy(self.packs[0]);p["sources"][0]["metrics"]={"likes":100000}
        with self.assertRaises(ValueError):validate([p],self.now)

    def test_reddit_crosspost_same_origin(self):
        p=next(x for x in build_brief(self.packs,self.now)["events"] if x["id"].startswith("pump-block0"))
        self.assertIn("Reddit",p["inspected_platforms"])
        pair=[s for s in p["sources"] if s["origin"]=="pumpdata-block0-study"]
        self.assertEqual(len(pair),2)
        self.assertFalse(p["independence_verified"])
        self.assertIsNone(p["score_components"]["attention"])
