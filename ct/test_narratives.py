import unittest
from ct.narratives import build_narratives,HOUR
class NarrativeTests(unittest.TestCase):
    now=1796238000
    def lead(self,title,url,platform="Hacker News",age=1,metrics=None):
        return dict(title=title,url=url,published_at=self.now-age*HOUR,platform=platform,source_id=platform,source_kind="search",metrics=metrics or {})
    def test_related_and_unrelated(self):
        rows=[self.lead("Pump.fun block0 fee activation proposal","https://example.org/a"),self.lead("Pumpfun block zero fee activation proposal","https://other.org/b","Stack Exchange"),self.lead("Pump.fun orderbook perpetual interface","https://other.org/c"),self.lead("Solana memecoin launch","https://other.org/d"),self.lead("Solana memecoin launch","https://other.org/e")]
        out=build_narratives(rows,[],self.now)["narratives"]
        self.assertEqual(len(out),4)
        g=next(x for x in out if x["source_count"]==2)
        self.assertEqual(g["match_basis"],"SIMILAR_TOPIC_UNVERIFIED")
        self.assertFalse(g["publication_allowed"])
        self.assertIsNone(g["attention_score"])
        self.assertEqual(g["records_24h"],2)
        self.assertFalse(g["independence_verified"])
    def test_canonical_repost_and_age(self):
        rows=[self.lead("Pump.fun fee proposal","https://example.org/a",age=1),self.lead("Pump.fun fee proposal","https://example.org/a?utm_source=x","Stack Exchange",age=30),self.lead("Pump.fun fee proposal","https://other.org/old",age=73)]
        g=build_narratives(rows,[],self.now)["narratives"][0]
        self.assertEqual(g["source_count"],1)
        self.assertEqual(g["records_24h"],0)
        self.assertEqual(g["records_72h"],1)
        self.assertEqual(len(g["observed_platforms"]),2)
    def test_shared_x_reference_is_not_independence(self):
        post=str(((self.now-3600)*1000-1288834974657)<<22)
        reports=[dict(title=t,url="https://"+host+"/story",stamp=self.now-100,source=host,posts={post:"example"}) for t,host in [("A reported announcement","one.org"),("Another headline","two.org")]]
        g=build_narratives([],reports,self.now)["narratives"][0]
        self.assertEqual(g["match_basis"],"SHARED_X_REFERENCE")
        self.assertEqual(g["distinct_hosts"],2)
        self.assertFalse(g["independence_verified"])
    def test_empty_and_unknown_metrics(self):
        self.assertEqual(build_narratives([],[],self.now)["narratives"],[])
        g=build_narratives([self.lead("Solana token","https://example.org/a",metrics={"hn_points":0,"likes":900})],[],self.now)["narratives"][0]
        self.assertEqual(g["sources"][0]["metrics"],{"hn_points":0})
        self.assertIsNone(g["x_engagement"])
