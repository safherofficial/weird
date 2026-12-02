import copy
import datetime as dt
import json
import tempfile
import unittest
from pathlib import Path
from ct.publish import validate,publish,SECTIONS,safe_url
from ct.engine import allowed_request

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
                (root/section/"index.html").write_text("<!--APPROVED-START--><!--APPROVED-END-->")
            ledger=root/"approved.json"
            ledger.write_text(json.dumps([self.article]))
            self.assertEqual(publish(ledger,root),1)
            page=(root/"rug-report/index.html").read_text()
            self.assertNotIn("<script>",page);self.assertIn("&lt;script&gt;",page)
            self.assertNotIn("An editorial test case",(root/"community/index.html").read_text())
