"""Render human-reviewed, source-linked articles into the build output only."""
import argparse
import datetime as dt
import hashlib
import html
import json
import re
from pathlib import Path
from urllib.parse import urlsplit

SECTIONS = ("breaking-trenches", "rug-report", "community")
STATUSES = ("DOCUMENTED", "UNDER REVIEW", "DISPUTED", "INCONCLUSIVE", "CORRECTED", "CLOSED")
KINDS = ("VERIFIED FACT", "ATTRIBUTED STATEMENT", "ALLEGATION", "EDITORIAL INTERPRETATION", "UNKNOWN")
MARKER = re.compile(r"<!--APPROVED-START-->[\s\S]*?<!--APPROVED-END-->")
SLUG = re.compile(r"[a-z0-9][a-z0-9-]{2,99}\Z")
HEX = re.compile(r"[0-9a-f]{64}\Z")
POST = re.compile(r"https://(?:www\.)?(?:x|twitter)\.com/[A-Za-z0-9_]{1,15}/status/\d{15,20}(?:[?#].*)?\Z")

def require(condition, message):
    if not condition:
        raise ValueError(message)

def valid_text(value, minimum=1, maximum=12000):
    return isinstance(value, str) and minimum <= len(value.strip()) <= maximum

def safe_url(value):
    if not isinstance(value, str) or len(value)>2048 or any(ord(c)<33 for c in value) or "\\" in value:
        return False
    try:
        p = urlsplit(value)
        return p.scheme=="https" and bool(p.hostname) and p.username is None and p.password is None and p.port in (None,443)
    except ValueError:
        return False

def timestamp(value):
    require(isinstance(value,str),"Timestamp required")
    parsed=dt.datetime.fromisoformat(value.replace("Z","+00:00"))
    require(parsed.tzinfo is not None,"Timestamp requires timezone")
    return parsed

def validate(articles, now=None):
    now=now or dt.datetime.now(dt.timezone.utc)
    require(isinstance(articles,list),"Approved ledger must be a list")
    ids=set(); fingerprints=set(); events=set()
    for a in articles:
        require(isinstance(a,dict),"Article must be an object")
        slug=a.get("slug",""); section=a.get("section")
        require(isinstance(slug,str) and SLUG.fullmatch(slug) and section in SECTIONS,"Invalid article route")
        require((section,slug) not in ids,"Duplicate article route")
        ids.add((section,slug))
        require(a.get("approval")=="APPROVED" and valid_text(a.get("reviewer"),3,100),"Human editorial approval required")
        published=timestamp(a.get("published_at")); reviewed=timestamp(a.get("reviewed_at")); event=timestamp(a.get("event_at"))
        require(event<=published and reviewed<=published<=now,"Invalid editorial chronology")
        require(valid_text(a.get("headline"),8,200) and valid_text(a.get("dek"),12,500),"Headline and subtitle required")
        require(valid_text(a.get("byline"),3,100) and valid_text(a.get("angle"),35,2000),"Byline and original editorial angle required")
        event_id=a.get("event_id","")
        require(isinstance(event_id,str) and HEX.fullmatch(event_id),"Event fingerprint required")
        require((event_id,section) not in events,"Duplicate event in section")
        events.add((event_id,section))
        paragraphs=a.get("paragraphs")
        require(isinstance(paragraphs,list) and len(paragraphs)>=3,"A complete article requires at least three paragraphs")
        sources=a.get("sources")
        require(isinstance(sources,list) and len(sources)>=2,"At least two source records required")
        urls=set()
        for source in sources:
            require(isinstance(source,dict) and safe_url(source.get("url")) and valid_text(source.get("label"),3,200),"Invalid source")
            require(source["url"] not in urls,"Duplicate source")
            urls.add(source["url"])
            require(timestamp(source.get("observed_at"))<=reviewed,"Evidence observed after review")
        require(any(POST.fullmatch(url) for url in urls),"At least one original X status required")
        kinds=set(); prose=[]
        for p in paragraphs:
            require(isinstance(p,dict) and p.get("kind") in KINDS and valid_text(p.get("text"),25),"Invalid labelled paragraph")
            refs=p.get("sources",[])
            require(isinstance(refs,list) and all(isinstance(url,str) and url in urls for url in refs),"Unknown evidence citation")
            if p["kind"] in {"VERIFIED FACT","ATTRIBUTED STATEMENT","ALLEGATION"}:
                require(bool(refs),"Factual statements and allegations require a source")
            kinds.add(p["kind"]); prose.append(p["text"])
        require("VERIFIED FACT" in kinds and "EDITORIAL INTERPRETATION" in kinds,"Separate factual reporting and satire")
        if "ALLEGATION" in kinds or section=="rug-report":
            require(a.get("case_status") in STATUSES and valid_text(a.get("right_of_reply"),10,2000),"Case status and right of reply required")
        normalized=" ".join(" ".join(prose).lower().split())
        fp=hashlib.sha256(normalized.encode()).hexdigest()
        require(fp not in fingerprints,"Duplicate article content")
        fingerprints.add(fp)
    return articles

def render_article(a):
    esc=html.escape
    def link(url,label):
        return f'<a href="{esc(url,quote=True)}" rel="noopener noreferrer">{esc(label)}</a>'
    source_names={s["url"]:s["label"] for s in a["sources"]}
    paragraphs="".join(f'<p><strong class="article-type">{esc(p["kind"])}</strong> {esc(p["text"])}'+(" <small>["+ "; ".join(link(u,source_names[u]) for u in p.get("sources",[]))+"]</small>" if p.get("sources") else "")+"</p>" for p in a["paragraphs"])
    receipts="".join(f'<li>{link(s["url"],s["label"])} · {esc(s["observed_at"])}</li>' for s in a["sources"])
    case=f'<p><strong>{esc(a["case_status"])}</strong> · {esc(a["right_of_reply"])}</p>' if a.get("case_status") and a.get("right_of_reply") else ""
    return f'<article id="{esc(a["slug"])}"><p class="article-type">REVIEWED EDITION · <time datetime="{esc(a["published_at"])}">{esc(a["published_at"][:10])}</time></p><h3>{esc(a["headline"])}</h3><p class="dek">{esc(a["dek"])}</p><p>By {esc(a["byline"])}</p>{case}{paragraphs}<p><strong>Editorial angle:</strong> {esc(a["angle"])}</p><details><summary>Sources and receipts</summary><ul>{receipts}</ul></details></article>'

def publish(ledger, output):
    articles=validate(json.loads(ledger.read_text(encoding="utf-8")))
    for section in SECTIONS:
        page=output / section / "index.html"
        content=page.read_text(encoding="utf-8")
        require(len(MARKER.findall(content))==1,"Missing or duplicate publication marker: "+section)
        selected=sorted((a for a in articles if a["section"]==section),key=lambda a:timestamp(a["published_at"]),reverse=True)
        body="".join(render_article(a) for a in selected) or '<p>No new story has cleared editorial review.</p>'
        content=MARKER.sub(lambda _:"<!--APPROVED-START-->"+body+"<!--APPROVED-END-->",content)
        temp=page.with_suffix(".tmp")
        temp.write_text(content,encoding="utf-8")
        temp.replace(page)
    return len(articles)

if __name__=="__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--ledger",type=Path,required=True)
    parser.add_argument("--output",type=Path,required=True)
    args=parser.parse_args()
    print("Approved articles rendered:",publish(args.ledger,args.output))
