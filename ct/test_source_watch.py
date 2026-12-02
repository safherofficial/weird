import copy
import datetime as dt
import tempfile
import unittest
from pathlib import Path
from ct.source_watch import load,select,render,queue,write_page,ROOT

class SourceWatchTests(unittest.TestCase):
    def setUp(self):
        self.rows=load(ROOT/"source-watch.json")
        self.packs=load(ROOT/"review"/"evidence-packs.json")
        self.now=dt.date(2026,12,2)
    def test_curated_and_dated(self):
        rows=select(self.rows,self.packs,self.now)
        self.assertEqual(len(rows),2)
        r=next(r for r in rows if r["event_id"].startswith("pump-block0"))
        self.assertEqual(r["event_date"],"2026-11-25")
        self.assertEqual(r["checked_on"],"2026-12-02")
        self.assertEqual(r["review_due"],"2026-12-04")
        self.assertEqual(r["inspected"],4)
        self.assertEqual(r["origin_groups"],3)
        self.assertIn("Reddit",r["platforms"])
        self.assertFalse(r["needs_refresh"])
        self.assertIn("RECHECK DUE",render(select(self.rows,self.packs,dt.date(2026,12,4))))
        self.assertIn("Attention: unknown",render(rows))
    def test_invalid_selection(self):
        for field,value in (("event_id","bad-id"),("summary","Unreviewed fraud claim"),("checked_on","2026-12-03"),("metrics",{"likes":9})):
            rows=copy.deepcopy(self.rows);rows[0][field]=value
            with self.assertRaises(ValueError):select(rows,self.packs,self.now)
        rows=copy.deepcopy(self.rows);rows[0]["sources"][0]["url"]="https://example.org/unsupported"
        with self.assertRaises(ValueError):select(rows,self.packs,self.now)
    def test_no_draft_leak_and_escape(self):
        rows=copy.deepcopy(self.rows);rows[0]["title"]="Title <script>example</script>"
        markup=render(select(rows,self.packs,self.now))
        self.assertIn("&lt;script&gt;",markup)
        self.assertNotIn("<script>",markup)
        self.assertNotIn(self.packs[0]["angle"],markup)
        self.assertNotIn("score_floor",markup)
        self.assertIn("No curated source leads",render([]))
    def test_queue_matches_do_not_publish_or_recheck(self):
        rows=select(self.rows,self.packs,self.now)
        group=dict(id="fixture",title="Fixture only",match_basis="SINGLE_LEAD",latest_publication_at=1796238000,discovery_score=20,publication_allowed=False,sources=[{"url":"https://pump.fun/docs/fees?utm_source=x"}])
        result=queue(rows,dict(status="RESEARCH_ONLY",generated_at=1796238000,narratives=[group]))
        self.assertEqual(result["matched"][0]["watch_events"],["pump-block0-2026-11-25"])
        self.assertFalse(result["matched"][0]["publication_allowed"])
        self.assertEqual(result["pending"],[])
        self.assertEqual(next(r for r in rows if r["event_id"].startswith("pump-block0"))["checked_on"],"2026-12-02")
    def test_rebuild_replaces_old_cards(self):
        with tempfile.TemporaryDirectory() as d:
            page=Path(d)/"index.html"
            page.write_text("before<!--WATCH-START-->old<!--WATCH-END-->after")
            write_page(page,select(self.rows,self.packs,self.now))
            self.assertIn("watch-card",page.read_text())
            write_page(page,[])
            self.assertNotIn("watch-card",page.read_text())
            self.assertIn("before<!--WATCH-START-->",page.read_text())
