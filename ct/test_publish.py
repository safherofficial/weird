import copy
import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
from ct.publish import validate,publish,SECTIONS,safe_url
from ct.editions import checksum
from ct.engine import allowed_request
from ct.authors import AUTHORS, BY_ID, validate_registry

class PublicationGateTests(unittest.TestCase):
    def setUp(self):
        self.now=dt.datetime(2026,12,2,tzinfo=dt.timezone.utc)
        self.x="https://x.com/example/status/2125182437063790806"
        self.report="https://example.org/report"
        t="2026-11-25T10:00:00Z"
        self.article=dict(slug="test-case",section="rug-report",approval="APPROVED",reviewer="Test editor",reviewed_at=t,published_at=t,event_at=t,headline="An editorial test case",dek="Fictional test fixture, never a public story.",byline="Test editor",angle="Original editorial interpretation for an isolated test fixture.",event_id="a"*64,case_status="DISPUTED",right_of_reply="Response remains unavailable in this test fixture.",sources=[dict(url=self.x,label="Original fixture",observed_at=t),dict(url=self.report,label="Reporting fixture",observed_at=t)],paragraphs=[dict(kind="VERIFIED FACT",text="A source-backed fictional test statement.",sources=[self.x]),dict(kind="ATTRIBUTED STATEMENT",text="An explicitly attributed fixture statement.",sources=[self.report]),dict(kind="EDITORIAL INTERPRETATION",text="This is satire, not an evidentiary claim.")])
    def test_approved(self):
        self.assertEqual(validate([self.article],self.now),[self.article])
    def test_no_drafts(self):
        self.article["approval"]="UNDER REVIEW"
        with self.assertRaises(ValueError):validate([self.article],self.now)
    def test_sources_required(self):
        self.article["paragraphs"][0]["sources"]=[]
        with self.assertRaises(ValueError):validate([self.article],self.now)
    def test_exclude_manifest(self):
        self.article["section"]="manifest"
        with self.assertRaises(ValueError):validate([self.article],self.now)
    def test_duplicate(self):
        other=copy.deepcopy(self.article);other["slug"]="second-case";other["section"]="community"
        with self.assertRaises(ValueError):validate([self.article,other],self.now)
    def test_review_required_for_case(self):
        del self.article["right_of_reply"]
        with self.assertRaises(ValueError):validate([self.article],self.now)
    def test_safe_urls(self):
        for url in ["javascript:alert(1)","https://example.org@evil.test/", "http://example.org","https://example.org:8080/","https://example.org/\\evil"]:
            self.assertFalse(safe_url(url))
        self.assertTrue(allowed_request("https://publish.twitter.com/oembed"))
        self.assertFalse(allowed_request("https://127.0.0.1/"))
    def test_render_only_approved_and_escape(self):
        self.article["paragraphs"][0]["text"]="<script>alert(1)</script> fictional fixture"
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for section in SECTIONS:
                (root/section).mkdir()
                (root/section/"index.html").write_text("<!--APPROVED-START--><!--APPROVED-END-->"+("<!--ROSTER-START--><!--ROSTER-END-->" if section=="breaking-trenches" else ""))
            ledger=root/"approved.json"
            ledger.write_text(json.dumps([self.article]))
            self.assertEqual(publish(ledger,root),1)
            page=(root/"rug-report/index.html").read_text()
            self.assertNotIn("<script>",page);self.assertIn("&lt;script&gt;",page)
            self.assertNotIn("An editorial test case",(root/"community/index.html").read_text())

    def wire_fixture(self,slug="test-dispatch",suffix="one"):
        a=copy.deepcopy(self.article)
        a.update(section="breaking-trenches",slug=slug,topic="Launchpads",artwork_id="block0-toll",author_id="byte",byline="Byte",verdict="A fictional verdict used only in the test fixture.",event_id=("a" if suffix=="one" else "b")*64,headline="Editorial fixture "+suffix)
        a["paragraphs"][0]["text"]="A source-backed fictional test statement "+suffix+" </script><script>."
        return a

    def test_wire_pages_links_metadata_and_removal(self):
        from ct.publish import article_url,reading_minutes
        first=self.wire_fixture()
        second=self.wire_fixture("second-dispatch","two")
        second["published_at"]="2026-11-26T10:00:00Z"
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for section in SECTIONS:
                (root/section).mkdir()
                (root/section/"index.html").write_text("<!--APPROVED-START--><!--APPROVED-END-->"+("<!--ROSTER-START--><!--ROSTER-END-->" if section=="breaking-trenches" else ""))
            ledger=root/"approved.json"
            ledger.write_text(json.dumps([first,second]))
            self.assertEqual(publish(ledger,root),2)
            desk=(root/"breaking-trenches/index.html").read_text()
            self.assertEqual(desk.count("wire-card-lead"),1)
            self.assertLess(desk.index("Editorial fixture two"),desk.index("Editorial fixture one"))
            self.assertIn('href="articles/test-dispatch/"',desk)
            detail=root/"breaking-trenches/articles/test-dispatch/index.html"
            page=detail.read_text()
            self.assertIn('rel="canonical" href="'+article_url(first)+'"',page)
            self.assertIn('property="og:title"',page)
            self.assertIn("assets/social/story-test-dispatch.png",page)
            self.assertIn("DOWNLOAD SOCIAL CARD",page)
            self.assertIn("SHARE QUOTE ON X",page)
            self.assertIn("assets/artwork/block0-toll.svg",page)
            self.assertIn("Not a reconstruction",page)
            self.assertIn('name="twitter:card"',page)
            self.assertIn('application/ld+json',page)
            self.assertIn('href="../second-dispatch/"',page)
            self.assertIn('href="#source-1"',page)
            self.assertIn("What actually happened",page)
            self.assertIn("The Trenches Perspective",page)
            self.assertIn("THE CHIEF’S VERDICT",page)
            self.assertIn("The Receipts",page)
            self.assertIn("ABOUT THE AUTHOR",page)
            self.assertNotIn("ABOUT THE FICTIONAL AUTHOR",page)
            self.assertNotIn("fictional Editor-in-Chief",page)
            self.assertIn('href="../../#author-byte"',page)
            self.assertEqual(desk.count('class="cat-profile"'),4)
            self.assertIn('id="author-boss"',desk)
            self.assertNotIn("</script><script>",page)
            self.assertIn("twitter.com/intent/tweet?",page)
            self.assertGreaterEqual(reading_minutes(first),1)
            ledger.write_text("[]")
            self.assertEqual(publish(ledger,root),0)
            self.assertFalse(detail.exists())
            self.assertIn("No new edition", (root/"breaking-trenches/index.html").read_text())
            self.assertIn("No approved articles yet", (root/"breaking-trenches/archive/index.html").read_text())

    def test_wire_approval_and_optional_fields(self):
        a=self.wire_fixture()
        a["topic"]="Made up topic"
        with self.assertRaises(ValueError):validate([a],self.now)
        a["topic"]="Solana"
        a["approval"]="UNDER REVIEW"
        with self.assertRaises(ValueError):validate([a],self.now)

    def test_registered_author_and_beat(self):
        for changes in ({"author_id":"unknown"},{"byline":"Different Cat"},{"author_id":"wick","byline":"Wick"},{"reviewer":"Boss"}):
            a=self.wire_fixture()
            a.update(changes)
            with self.assertRaises(ValueError):validate([a],self.now)
        a=self.wire_fixture()
        self.assertEqual(validate([a],self.now),[a])
        self.assertEqual(len(BY_ID),4)
        bad=copy.deepcopy(AUTHORS);bad[0]["fur"]='"><script>'
        with self.assertRaises(ValueError):validate_registry(bad)

    def test_artwork_registry_and_safe_fallback(self):
        from ct.artwork import ARTWORK, artwork_for
        from ct.publish import wire_detail
        a=self.wire_fixture()
        self.assertTrue({'block0-toll','orderbook-circus','etf-green-arrow','plato-three-doors','wet-calendar-desk'}<=set(ARTWORK))
        self.assertEqual(artwork_for(a)["id"],"block0-toll")
        a["artwork_id"]="../secret"
        with self.assertRaises(ValueError):validate([a],self.now)
        del a["artwork_id"]
        self.assertIsNone(artwork_for(a))
        self.assertIn("wire-detail-art",wire_detail(a,[a]))
        self.assertIn("assets/social/story-test-dispatch.png",wire_detail(a,[a]))

    def test_reviewed_share_text_and_quote_budget(self):
        from ct.sharing import weight,fit,intent,verdict_tools,BUDGET
        from urllib.parse import parse_qs,urlsplit
        a=self.wire_fixture()
        a["share_text"]="Read the docs. Then panic."
        self.assertEqual(validate([a],self.now),[a])
        from ct.publish import wire_detail,article_url
        detail=wire_detail(a,[a])
        self.assertIn("Read the docs. Then panic.",detail)
        for text in ("https://example.org bad URL","😀"*150,"abc"):
            a["share_text"]=text
            with self.assertRaises(ValueError):validate([a],self.now)
        text=fit("🐈"*190)
        self.assertLessEqual(weight(text),BUDGET)
        url=article_url(a)
        self.assertEqual(parse_qs(urlsplit(intent("cat & receipts",url)).query)["text"],["cat & receipts"])
        a["verdict"]="x"*300
        self.assertNotIn("SHARE QUOTE ON X",verdict_tools(a,url))
        self.assertIn("COPY QUOTE",verdict_tools(a,url))

    def automated(self):
        a=self.wire_fixture()
        for key in ("case_status","right_of_reply"):
            a.pop(key)
        a.update(approval="AUTO_APPROVED",reviewer="HISSWIRE Editorial System")
        a["sources"]=[dict(a["sources"][1],kind="primary",access="inspected")]
        a["paragraphs"][0]["sources"]=[self.report]
        a["paragraphs"].append(dict(kind="UNKNOWN",text="The fictional test has no field observations."))
        a.update(share_text="A closer look at the synthetic fixture.",
                 edition=dict(thread="fixture",chain="solana",project="example",format="anatomy",
                              watch_next="Check the published release record for a change.",
                              check_on=None,follows=None,origins=[1],checked_by="boss"))
        a["edition"]["checksum"]=checksum(a)
        return a

    def test_automated_primary_source_without_x(self):
        a=self.automated()
        self.assertEqual(validate([a],self.now),[a])
        from ct.publish import wire_detail
        rendered=wire_detail(a,[a])
        self.assertNotIn("automated editorial checks",rendered)
        self.assertIn("The Receipts",rendered)

    def test_automated_rejects_unverified_content(self):
        def replace(path,value):
            a=self.automated()
            target=a
            for key in path[:-1]:
                target=target[key]
            target[path[-1]]=value
            return a
        for path,value in (
            (["sources",0,"url"],self.x),
            (["sources",0,"access"],"referenced"),
            (["sources",0,"kind"],"secondary"),
            (["paragraphs",1,"kind"],"ALLEGATION"),
            (["paragraphs",3,"kind"],"EDITORIAL INTERPRETATION"),
            (["section"],"rug-report"),
            (["private_notes"],"Never enter the public ledger"),
            (["sources",0,"internal_evidence"],"Never publish"),
            (["reviewer"],"Boss"),
            (["reviewed_at"],"2026-11-20T10:00:00Z"),
            (["sources",0,"observed_at"],"2026-11-20T10:00:00Z"),
        ):
            with self.subTest(path=path):
                with self.assertRaises(ValueError):
                    validate([replace(path,value)],self.now)

    def auto_rug(self):
        a=self.automated()
        cite="https://evidence.example.net/public-case"
        a.update(section="rug-report",slug="fixture-rug",event_id="c"*64,
                 case_status="DOCUMENTED",right_of_reply="Fixture response status: no public statement.")
        a["paragraphs"][0]["text"]="The synthetic primary records describe an observed fictional incident."
        a["sources"].append(dict(url=cite,label="Second fixture record",observed_at=a["reviewed_at"],
                                 kind="primary",access="inspected"))
        a["paragraphs"][0]["sources"].append(cite)
        a["edition"]["thread"]="fixture-rug"
        a["edition"]["origins"]=[1,2]
        a["edition"]["checksum"]=checksum(a)
        return a

    def test_automated_community_and_documented_rug_route_only_to_their_desks(self):
        community=self.automated()
        community.update(section="community",slug="fixture-community")
        community["edition"]["checksum"]=checksum(community)
        rug=self.auto_rug()
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for section in SECTIONS:
                (root/section).mkdir()
                (root/section/"index.html").write_text("<!--APPROVED-START--><!--APPROVED-END-->"+("<!--ROSTER-START--><!--ROSTER-END-->" if section=="breaking-trenches" else ""))
            ledger=root/"ledger.json"
            ledger.write_text(json.dumps([community,rug]))
            self.assertEqual(publish(ledger,root),2)
            desk=(root/"community/index.html").read_text()
            case=(root/"rug-report/index.html").read_text()
            self.assertIn('href="#fixture-community"',desk)
            self.assertNotIn("fixture-rug",desk)
            self.assertIn('href="#fixture-rug"',case)
            self.assertIn("DOCUMENTED",case)
            self.assertIn("NEWSROOM DISPATCH",case)
            self.assertNotIn("AUTOMATED EDITORIAL REVIEW",case)
            self.assertIn("By Byte",desk)
            self.assertNotIn("fixture-community",case)
            self.assertNotIn('fixture-rug',(root/"breaking-trenches/archive/index.html").read_text())
            self.assertNotIn('fixture-community',(root/"breaking-trenches/index.html").read_text())

    def test_automated_rug_blocks_weak_sources_accusations_and_pending_cases(self):
        for variant in ("status","allegation","one","same-host","unused","no-reply"):
            a=self.auto_rug()
            if variant=="status":
                a["case_status"]="DISPUTED"
            elif variant=="allegation":
                a["paragraphs"][1]["kind"]="ALLEGATION"
            elif variant=="one":
                a["sources"].pop();a["paragraphs"][0]["sources"].pop()
            elif variant=="same-host":
                url="https://www.example.org/second"
                a["sources"][1]["url"]=url
                a["paragraphs"][0]["sources"][1]=url
            elif variant=="unused":
                a["paragraphs"][0]["sources"].pop()
            else:
                del a["right_of_reply"]
            with self.subTest(variant=variant):
                with self.assertRaises(ValueError):validate([a],self.now)

    def test_historical_system_approval_preserves_provenance(self):
        record = self.automated()
        record["reviewer"] = "WEIRD Editorial System"
        record["edition"]["checksum"]=checksum(record)
        self.assertEqual(validate([record], self.now), [record])
        record["approval"] = "APPROVED"
        with self.assertRaises(ValueError):
            validate([record], self.now)

    def test_auto_no_desk_duplication_or_static_anchor_collision(self):
        other=self.automated();other.update(section="community",slug="fixture-community")
        other["edition"]["checksum"]=checksum(other)
        with self.assertRaisesRegex(ValueError,"across desks"):
            validate([self.automated(),other],self.now)
        with tempfile.TemporaryDirectory() as d:
            root=Path(d)
            for section in SECTIONS:
                (root/section).mkdir()
                (root/section/"index.html").write_text('<div id="fixture-community"></div><!--APPROVED-START--><!--APPROVED-END--><!--ROSTER-START--><!--ROSTER-END-->')
            ledger=root/"ledger.json";ledger.write_text(json.dumps([other]))
            with self.assertRaisesRegex(ValueError,"collides"):
                publish(ledger,root)

    def test_archive_approved_only_and_escape(self):
        from ct.archive import render_archive
        from ct.publish import SITE,wire_front
        a=self.wire_fixture()
        a["headline"]="A fictional <script> headline"
        page=render_archive([a],SITE)
        self.assertIn('href="../articles/test-dispatch/"',page)
        self.assertIn('data-author="byte"',page)
        self.assertIn('data-topic="Launchpads"',page)
        self.assertIn('data-date="2026-11-25"',page)
        self.assertIn("&lt;script&gt;",page)
        self.assertNotIn("<script> headline",page)
        self.assertIn("No approved articles yet",render_archive([],SITE))
        self.assertEqual(wire_front([a]*8).count('<article class="wire-card'),4)
