import datetime as dt
import unittest
from ct.engine import assess, refs, social, CFG

def stamp(day):
    return int(dt.datetime(2026,11,day,18,tzinfo=dt.timezone.utc).timestamp())

class DeskTests(unittest.TestCase):
    def setUp(self):
        self.links="https://x.com/blknoiz06/status/2125182437063790806 https://x.com/BullpenFi/status/2125267130870272331 https://x.com/lookonchain/status/2125166373362102312"
        posts=refs(self.links,stamp(24))
        self.rows=[dict(source="Coindaro",stamp=stamp(24),posts=posts,niche=True,incident=True),
                   dict(source="The Block",stamp=stamp(24)-3600,posts={k:v for k,v in posts.items() if v=="blknoiz06"},niche=True,incident=True)]
    def test_historical_selection(self):
        result=assess(self.rows,stamp(24),CFG["handles"])
        self.assertTrue(result["eligible"])
        self.assertIsNone(result["social_score"])
    def test_archive_cannot_resurface(self):
        self.assertFalse(refs(self.links,stamp(30)))
        self.assertFalse(assess(self.rows,stamp(30),CFG["handles"])["eligible"])
    def test_one_publisher_repeated(self):
        self.assertFalse(assess(self.rows[:1]*4,stamp(24),CFG["handles"])["eligible"])
    def test_market_only(self):
        for row in self.rows:row.update(niche=False,posts={})
        self.assertFalse(assess(self.rows,stamp(24),CFG["handles"])["eligible"])
    def test_unknown_vs_zero(self):
        self.assertEqual(social([None]*6),(None,0))
        self.assertEqual(social([0]*6),(0,100))
        self.assertEqual(social([100,0,0,0,0,0]),(25,100))

    def test_draft_cycle_never_publishes(self):
        import json, os, tempfile
        from pathlib import Path
        from unittest.mock import patch
        from ct import engine
        page="github-pages/breaking-trenches/index.html"
        template=Path(page).read_text()
        rows=[dict(r,title=t,url="https://example.org/"+str(i)) for i,(r,t) in enumerate(zip(self.rows,["Creator coin wallet disputed","Platform responds to reported transfers"]))]
        def embed(url,ttl):
            from urllib.parse import unquote
            actor=unquote(url).split("twitter.com/")[-1].split("/")[0]
            return {"author_url":"https://twitter.com/"+actor,"html":"<p>Statement for this integration test.</p>"}
        with tempfile.TemporaryDirectory() as folder, patch.object(engine,"NOW",stamp(24)),patch.object(engine,"discovery",return_value=self.rows[0]["posts"]),patch.object(engine,"reporting",return_value=rows),patch.object(engine,"jsonget",side_effect=embed):
            cwd=os.getcwd()
            try:
                os.chdir(folder)
                Path("ct").mkdir()
                fixture=Path("ct/evidence-fixture.json")
                fixture.write_text("[]")
                Path(".ct-cache").mkdir()
                Path(page).parent.mkdir(parents=True)
                Path(page).write_text(template)
                archive=Path(".ct-cache/drafts.json")
                engine.run(evidence_path=fixture)
                first=archive.read_bytes()
                self.assertEqual(json.loads(Path(".ct-cache/editorial-briefs.json").read_text())["events"],[])
                self.assertEqual(json.loads(Path(".ct-cache/narratives.json").read_text())["status"],"RESEARCH_ONLY")
                self.assertEqual(len(json.loads(first)),1)
                self.assertIn("Statement for this integration test",first.decode())
                self.assertEqual(Path(page).read_text(),template)
                self.assertEqual(json.loads(first)[0]["status"],"UNDER REVIEW")
                self.assertEqual(json.loads(first)[0]["section"],"rug-report")
                engine.run(evidence_path=fixture)
                self.assertEqual(archive.read_bytes(),first)
            finally:os.chdir(cwd)
