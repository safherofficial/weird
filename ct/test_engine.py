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
