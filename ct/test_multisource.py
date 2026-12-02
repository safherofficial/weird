import json
import unittest
from pathlib import Path
from ct.multisource import canonical,collect,row,request_urls,validate_registry
from ct.engine import allowed_request
class MultiSourceTests(unittest.TestCase):
    def setUp(self):
        self.now=1796238000
        self.cfg=json.loads(Path("ct/sources.json").read_text())
    def test_allowed_hosts_and_manual(self):
        validate_registry(self.cfg)
        for host in ("api.stackexchange.com","api.github.com","hn.algolia.com"):self.assertTrue(allowed_request("https://"+host+"/"))
        self.assertFalse(allowed_request("https://reddit.com/"))
        self.assertFalse(allowed_request("https://www.google.com/"))
        for s in self.cfg["automated"]:
            self.assertLessEqual(len(request_urls(s,self.now,"full")),s["max_requests"])
    def test_canonical(self):
        self.assertEqual(canonical("https://EXAMPLE.org/p?x=3&utm_source=t#fragment"),"https://example.org/p?x=3")
        for u in ("javascript:alert(1)","https://127.0.0.1/","https://example.org@bad.org/","http://example.org/","https://example.org:8080/"):self.assertIsNone(canonical(u))
    def test_freshness_metrics_and_route(self):
        s=self.cfg["automated"][0]
        item={"title":"Solana token exploit allegation","link":"https://solana.stackexchange.com/questions/1","creation_date":self.now-100,"score":0}
        r=row(s,item,self.now)
        self.assertEqual(r["status"],"LEAD_ONLY");self.assertIsNone(r["x_engagement"]);self.assertEqual(r["metrics"],{"stack_question_score":0});self.assertEqual(r["suggested_section"],"rug-report")
        item["creation_date"]=self.now-72*3600-1;self.assertIsNone(row(s,item,self.now))
    def test_backoff_dedupe_and_failure(self):
        cfg=dict(self.cfg,automated=self.cfg["automated"][:2])
        calls=[]
        def fetch(url,ttl):
            calls.append(url)
            return {"items":[{"title":"Solana token question","link":"https://solana.stackexchange.com/questions/1","creation_date":self.now-100},{"title":"Solana token question","link":"https://solana.stackexchange.com/questions/1?utm_source=x","creation_date":self.now-100}],"backoff":60}
        result=collect(cfg,fetch,self.now,"full",lambda:False)
        self.assertEqual(len(result["leads"]),1);self.assertEqual(len(calls),1)
        self.assertEqual(result["sources"][1]["status"],"BACKOFF")
        self.assertTrue(any(x["provider"]=="Reddit" for x in result["search_links"]))
        fail=collect(cfg,lambda *a:{},self.now,"full",lambda:False)
        self.assertEqual(fail["leads"],[]);self.assertEqual(fail["sources"][0]["status"],"UNAVAILABLE")
    def test_release_is_not_published_article(self):
        s=self.cfg["automated"][2]
        r=row(s,{"name":"Agave v1","html_url":"https://github.com/anza-xyz/agave/releases/tag/v1","published_at":"2026-12-01T10:00:00Z","prerelease":False},self.now)
        self.assertIsNotNone(r);self.assertEqual(r["suggested_author"],"byte");self.assertEqual(r["metrics"],{})
