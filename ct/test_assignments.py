import datetime as dt
import json
import unittest
from unittest.mock import patch
from pathlib import Path
from email.utils import formatdate

from ct import engine
from ct.assignments import assignment, beat_queries, editing_notes, pointers
from ct.authors import ACTIVE, author_for, roster
from ct.multisource import route, row
from ct.narratives import build_narratives
from ct.publish import validate, wire_detail
from ct.quality import review


class DeskTests(unittest.TestCase):
    def test_assignment_by_question(self):
        for title, expected in [
            ("Solana token liquidity falls", "wick"),
            ("Solana token governance vote", "boss"),
            ("Solana wallet adds signing permissions", "byte"),
            ("Solana governance vote on a reported exploit", "boss"),
            ("dYdX votes on perpetual settlement", "wick"),
            ("Timeline debate", "boss"),
        ]:
            self.assertEqual(route(title, "report")[1], expected)
        self.assertEqual(route("Solana token exploit", "report")[0], "rug-report")
        self.assertEqual(route("Liquidity SDK", "release")[1], "byte")

    def test_three_distinct_beats(self):
        self.assertEqual(set(ACTIVE), {"boss", "wick", "byte"})
        self.assertEqual(len(set(beat_queries(0))), 3)
        self.assertNotEqual(beat_queries(0), beat_queries(10800))
        self.assertIsNone(assignment("cope", "key", "text"))
        plan=assignment("boss", "key", "A vote on a proposal")
        self.assertIn("tally", plan["story_check"])
        self.assertFalse(plan["publication_allowed"])
        self.assertTrue(all(x["access"]=="manual-only" for x in plan["searches"]))

    def test_ledger_and_archive_only_byline(self):
        ledger=json.loads(Path("ct/approved.json").read_text(encoding="utf-8"))
        self.assertEqual(validate(ledger), ledger)
        self.assertIn("Seat open", roster([a for a in ledger if "headline" in a]))
        with self.assertRaises(ValueError):
            author_for(dict(author_id="cope",byline="Cope",topic="Timeline culture",slug="fresh-dispatch"))
        live=[a for a in ledger if a.get("updates", [{}])[-1].get("status") != "RETRACTED"]
        for story in live:
            if story.get("author_id")=="cope":
                self.assertEqual(author_for(story)["id"], "cope")
            if story["section"]!="breaking-trenches" or story["author_id"] not in ACTIVE:
                continue
            author=ACTIVE[story["author_id"]]
            output=wire_detail(story,live)
            self.assertIn(author["column"], output)
            self.assertNotIn(author["question"], output)

    def test_rss_without_social_links_stays_research(self):
        rss=("<rss><channel><item><title>Wallet permissions on Solana</title>"
             "<link>https://example.org/news?utm_source=x</link>"
             "<description>See https://docs.walletconnect.com/permissions</description>"
             "<pubDate>"+formatdate(engine.NOW-100,usegmt=True)+"</pubDate></item></channel></rss>")
        with patch.dict(engine.CFG,feeds={"Desk":"https://example.org/rss"},publications={}),patch.object(engine,"get",return_value=rss):
            rows=engine.reporting()
        self.assertEqual(rows[0]["url"],"https://example.org/news")
        self.assertFalse(engine.assess(rows,engine.NOW,[])["eligible"])
        item=build_narratives([],rows,engine.NOW)["narratives"][0]
        self.assertEqual(item["suggested_author"],"byte")
        self.assertIn("sign",item["assignment"]["story_check"])
        self.assertEqual(item["sources"][0]["pointers"][0]["access"],"referenced")
        self.assertFalse(item["publication_allowed"])
        self.assertIsNone(item["x_engagement"])

    def test_project_pointers(self):
        links=pointers("https://solana.com.evil.example/news https://github.com@bad.example/a "
                       "https://pump.fun/docs/fees?utm_source=abc https://pump.fun/docs/fees")
        self.assertEqual([x["url"] for x in links],["https://pump.fun/docs/fees"])
        self.assertIsNone(engine.report_row("Desk","https://example.org/a","Solana vote","",engine.NOW-260000))

    def test_two_headlines_can_have_one_origin(self):
        post=str(((engine.NOW-60)*1000-1288834974657)<<22)
        rows=[dict(title="Solana vote "+s,url="https://"+s+".example.org/a",stamp=engine.NOW-80,
                   source=s,posts={post:"example"}) for s in ["a","b"]]
        story=build_narratives([],rows,engine.NOW)["narratives"][0]
        self.assertTrue(story["assignment"]["check_common_origin"])
        self.assertEqual(story["sources"][0]["x_originals"][0]["access"],"referenced")
        self.assertFalse(story["independence_verified"])

    def test_market_snapshot_time_and_no_ticker_guess(self):
        mint="So11111111111111111111111111111111111111112"
        report=dict(url="https://example.org/market",token_refs=[])
        wick=dict(suggested_author="wick",sources=[report])
        pair=dict(chainId="solana",baseToken={"address":mint},pairAddress="1"*32,priceUsd="1")
        with patch.object(engine,"jsonget",return_value=[pair]) as fetch,patch.object(engine,"read_cache",return_value={"checked":123}):
            engine.attach_market_context([wick],[report])
            fetch.assert_not_called()
            report["token_refs"]=[mint]
            engine.attach_market_context([wick],[report])
            fetch.assert_called_once()
            self.assertEqual(wick["market_evidence"][0]["observed_at"],123)
            self.assertIsNone(wick["market_evidence"][0]["liquidity_usd"])

    def test_release_scope(self):
        source=next(s for s in engine.MULTI["automated"] if s["id"]=="solana-releases")
        item=dict(html_url="https://github.com/anza-xyz/agave/releases/tag/v1",tag_name="v1",published_at=engine.NOW-20)
        release=row(source,item,engine.NOW)
        self.assertFalse(release["release"]["deployment_verified"])
        self.assertIsNone(row(source,dict(item,html_url="https://github.com/unrelated/agave/releases/tag/v1"),engine.NOW))

    def test_jokes_and_voice(self):
        p={"kind":"EDITORIAL INTERPRETATION","text":"I wrote the explanation in ink before I checked the clock."}
        draft={"author_id":"boss","paragraphs":[p],"headline":"Test headline","share_text":"A different angle"}
        notes=editing_notes(draft,[dict(draft,slug="old-story")])
        self.assertTrue(any("old-story" in n for n in notes))
        self.assertTrue(any("question" in n for n in notes))
        self.assertTrue(any("constraint" in n for n in editing_notes(dict(draft,author_id="byte"),[])))
        self.assertFalse(editing_notes(dict(draft,author_id="wick"),[]))

    def test_repeated_scene_and_copied_share_line(self):
        def item(text):
            return dict(author_id="byte",share_text="The same title",headline="The same title",
                        paragraphs=[dict(kind="EDITORIAL INTERPRETATION",text=text)])
        notes=editing_notes(item("Byte built a box."),[item("Byte drew a chart."),item("Byte filed a ticket.")])
        self.assertTrue(any("writer's name" in n for n in notes))
        self.assertTrue(any("share line" in n for n in notes))

    def test_sole_x_citation_fails_even_if_mislabeled(self):
        url="https://x.com/example/status/2125182437063790806"
        source=dict(url=url,kind="primary",access="inspected",platform="news website",origin="post",observed="2026-12-01")
        pack=dict(author_id="boss",topic="Solana",event_date="2026-12-01",sources=[source])
        draft=dict(author_id="boss",topic="Solana",event_id="a",as_of="2026-12-01",status="DRAFT",
                   headline="Fixture headline",dek="An example for the evidence check.",angle="An example of a claim that needs an original source.",
                   share_text="A sample link",paragraphs=[
                   dict(kind="VERIFIED FACT",text="A claim attributed to a single social post.",sources=[url]),
                   dict(kind="EDITORIAL INTERPRETATION",text="Which word did the editor circle this time?"),
                   dict(kind="UNKNOWN",text="The result is still unconfirmed.")])
        result=review(draft,{"a":pack},dt.date(2026,12,1))
        self.assertTrue(any("outside X" in e for e in result["errors"]))
        self.assertFalse(result["publication_allowed"])
