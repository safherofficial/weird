"""Render release-ready, source-linked articles into the build output only."""
import argparse
import datetime as dt
import hashlib
import html
import json
import re
import shutil
from pathlib import Path
from urllib.parse import urlsplit, urlencode
if __package__:
    from .editions import history_html, watch_html, notice_html, timeline, validate_edition
    from .brand import NAME, POSITIONING, SUBTITLE, PUBLIC_BASE
    from .authors import ACTIVE, author_for, byline as cat_byline, author_bio, roster, TOPICS
    from .artwork import artwork_for, image_html
    from .archive import render_archive
    from .sharing import valid_share_text, normalized, fit, intent, copy_button, share_box, verdict_tools
else:
    from editions import history_html, watch_html, notice_html, timeline, validate_edition
    from brand import NAME, POSITIONING, SUBTITLE, PUBLIC_BASE
    from authors import ACTIVE, author_for, byline as cat_byline, author_bio, roster, TOPICS
    from artwork import artwork_for, image_html
    from archive import render_archive
    from sharing import valid_share_text, normalized, fit, intent, copy_button, share_box, verdict_tools

SECTIONS = ("breaking-trenches", "rug-report", "community")
SITE = PUBLIC_BASE
WIRE = "breaking-trenches"
STATUSES = ("DOCUMENTED", "UNDER REVIEW", "DISPUTED", "INCONCLUSIVE", "CORRECTED", "CLOSED")
KINDS = ("VERIFIED FACT", "ATTRIBUTED STATEMENT", "ALLEGATION", "EDITORIAL INTERPRETATION", "UNKNOWN")
MARKER = re.compile(r"<!--APPROVED-START-->[\s\S]*?<!--APPROVED-END-->")
ROSTER_MARKER = re.compile(r"<!--ROSTER-START-->[\s\S]*?<!--ROSTER-END-->")
SLUG = re.compile(r"[a-z0-9][a-z0-9-]{2,99}\Z")
HEX = re.compile(r"[0-9a-f]{64}\Z")
AUTO_REVIEWER = f"{NAME} Editorial System"
# Original approval provenance remains valid for archived release records.
SYSTEM_REVIEWERS = (AUTO_REVIEWER, "WEIRD Editorial System")
AUTO_MAX_AGE = dt.timedelta(days=3)
AUTO_SECTIONS = frozenset(SECTIONS)
AUTO_RUG_MIN_HOSTS = 2
AUTO_FIELDS = {
    "edition", "updates", "slug", "section", "approval", "reviewer", "reviewed_at", "published_at", "event_at",
    "headline", "dek", "byline", "angle", "topic", "author_id", "artwork_id", "share_text",
    "verdict", "event_id", "paragraphs", "sources",
}
AUTO_KINDS = {"VERIFIED FACT", "ATTRIBUTED STATEMENT", "EDITORIAL INTERPRETATION", "UNKNOWN"}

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
    ids=set(); fingerprints=set(); events=set(); automated_events=set()
    for a in articles:
        require(isinstance(a,dict),"Article must be an object")
        slug=a.get("slug",""); section=a.get("section")
        require(isinstance(slug,str) and SLUG.fullmatch(slug) and section in SECTIONS,"Invalid article route")
        require((section,slug) not in ids,"Duplicate article route")
        ids.add((section,slug))
        auto=a.get("approval")=="AUTO_APPROVED"
        require(
            (auto and a.get("reviewer") in SYSTEM_REVIEWERS) or
            (a.get("approval")=="APPROVED" and valid_text(a.get("reviewer"),3,100) and a["reviewer"] not in SYSTEM_REVIEWERS),
            "Only editorial release records may enter the public ledger"
        )
        published=timestamp(a.get("published_at")); reviewed=timestamp(a.get("reviewed_at")); event=timestamp(a.get("event_at"))
        withdrawn=timeline(a,published,now,timestamp,require)
        edition_at=timestamp(a["updates"][-1]["at"]) if a.get("updates") else published
        require(event<=published and reviewed<=edition_at<=now,"Invalid editorial chronology")
        if withdrawn:
            require(reviewed>=published,"Withdrawal must be reviewed after publication")
            require(isinstance(a.get("event_id"),str) and HEX.fullmatch(a["event_id"]), "Missing notice fingerprint")
            require((a["event_id"],section) not in events, "Duplicate withdrawn event")
            events.add((a["event_id"],section))
            automated_events.add(a["event_id"])
            continue
        if auto:
            require(section in AUTO_SECTIONS,"Desk does not accept automatic releases")
            if section=="rug-report":
                require(a.get("case_status")=="DOCUMENTED","Only documented case files can be auto-published")
                require(valid_text(a.get("right_of_reply"),10,1000),"Document the right-of-reply or public response status")
            else:
                require(not ({"case_status","right_of_reply"} & a.keys()),"Case fields belong to Rug Report")
            require((edition_at if "edition" in a else published)-reviewed<=AUTO_MAX_AGE,"Automated decision needs a fresh review")
            allowed=AUTO_FIELDS | ({"case_status","right_of_reply"} if section=="rug-report" else set())
            require(set(a)<=allowed,"Unpublished or unsupported fields in release record")
        require(valid_text(a.get("headline"),8,200) and valid_text(a.get("dek"),12,500),"Headline and subtitle required")
        require(valid_text(a.get("byline"),3,100) and valid_text(a.get("angle"),35,2000),"Byline and original editorial angle required")
        if auto or section==WIRE:
            require(a.get("topic") in TOPICS,"Invalid editorial topic")
            author_for(a)
            artwork_for(a)
            require("share_text" not in a or valid_share_text(a["share_text"]),"Invalid reviewed share text")
            require("verdict" not in a or valid_text(a["verdict"],8,300),"Invalid Chief verdict")
        event_id=a.get("event_id","")
        require(isinstance(event_id,str) and HEX.fullmatch(event_id),"Event fingerprint required")
        require((event_id,section) not in events,"Duplicate event in section")
        events.add((event_id,section))
        if auto:
            require(event_id not in automated_events,"Duplicate automated event across desks")
            automated_events.add(event_id)
        paragraphs=a.get("paragraphs")
        require(isinstance(paragraphs,list) and len(paragraphs)>=3,"A complete article requires at least three paragraphs")
        sources=a.get("sources")
        require(isinstance(sources,list) and (1 if auto else 2)<=len(sources)<=20,"Invalid number of source records")
        urls=set(); primary=set(); inspected=set()
        for source in sources:
            require(isinstance(source,dict) and safe_url(source.get("url")) and valid_text(source.get("label"),3,200),"Invalid source")
            require(source["url"] not in urls,"Duplicate source")
            urls.add(source["url"])
            observed=timestamp(source.get("observed_at"))
            require(observed<=reviewed,"Evidence observed after review")
            if auto:
                require(set(source)=={"url","label","observed_at","kind","access"},"Only public source fields allowed")
                require(source["kind"] in {"primary","secondary"} and source["access"] in {"inspected","referenced"},
                        "Source type and inspection status required")
                host=urlsplit(source["url"]).hostname.lower().rstrip(".")
                social=host in {"x.com","twitter.com","t.co"} or host.endswith((".x.com",".twitter.com"))
                if source["access"]=="inspected":
                    require((edition_at if "edition" in a else published)-observed<=AUTO_MAX_AGE,"Recheck source before publishing")
                    inspected.add(source["url"])
                    if source["kind"]=="primary" and not social:
                        primary.add(source["url"])
        if auto:
            require(primary,"Automated release needs a directly inspected primary source outside X")
        kinds=set(); prose=[]; cited_primary=set()
        for p in paragraphs:
            require(isinstance(p,dict) and p.get("kind") in KINDS and valid_text(p.get("text"),25),"Invalid labelled paragraph")
            refs=p.get("sources",[])
            require(isinstance(refs,list) and all(isinstance(url,str) and url in urls for url in refs),"Unknown evidence citation")
            if p["kind"] in {"VERIFIED FACT","ATTRIBUTED STATEMENT","ALLEGATION"}:
                require(bool(refs),"Factual statements and allegations require a source")
            if auto:
                require(set(p)<={"kind","text","sources"} and p["kind"] in AUTO_KINDS,
                        "Unsupported paragraph or allegation in an automated release")
                require(set(refs)<=inspected,"Referenced-only links cannot support automated copy")
                if p["kind"]=="VERIFIED FACT":
                    actual=set(refs)&primary
                    require(bool(actual),"Verified fact must cite inspected primary evidence outside X")
                    cited_primary.update(actual)
            kinds.add(p["kind"]); prose.append(p["text"])
        require("VERIFIED FACT" in kinds and "EDITORIAL INTERPRETATION" in kinds,"Separate factual reporting and satire")
        if auto:
            require(paragraphs[0]["kind"]=="VERIFIED FACT" and "UNKNOWN" in kinds,
                    "Lead with a verified fact and state the limitations")
            if section=="rug-report":
                hosts={urlsplit(url).hostname.lower().rstrip(".").removeprefix("www.") for url in cited_primary}
                require(len(hosts)>=AUTO_RUG_MIN_HOSTS,"Automated Rug Report requires two directly cited primary source hosts")
            validate_edition(a,edition_at,primary,require)
        elif "edition" in a:
            raise ValueError("Edition metadata is reserved for checked automatic records")
        if "ALLEGATION" in kinds or section=="rug-report":
            require(a.get("case_status") in STATUSES and valid_text(a.get("right_of_reply"),10,2000),"Case status and right of reply required")
        normalized=" ".join(" ".join(prose).lower().split())
        fp=hashlib.sha256(normalized.encode()).hexdigest()
        require(fp not in fingerprints,"Duplicate article content")
        fingerprints.add(fp)
    latest={}
    for a in sorted(articles,key=lambda item:timestamp(item["published_at"])):
        prev=a.get("edition",{}).get("follows")
        if a.get("edition"):
            thread=a["edition"]["thread"]
            require(thread not in latest or latest[thread]==prev,"Thread must cite its latest dispatch")
            latest[thread]=a["slug"]
        if prev:
            matches=[r for r in articles if r["slug"]==prev and timestamp(r["published_at"])<timestamp(a["published_at"])]
            require(len(matches)==1 and matches[0].get("edition",{}).get("thread",a["edition"]["thread"])==a["edition"]["thread"],
                    "Missing or inconsistent prior dispatch")
    return articles

def column(a):
    return ACTIVE.get(a.get("author_id"),{}).get("column","")

def render_article(a):
    esc=html.escape
    def link(url,label):
        return f'<a href="{esc(url,quote=True)}" rel="noopener noreferrer">{esc(label)}</a>'
    source_names={s["url"]:s["label"] for s in a["sources"]}
    paragraphs="".join(f'<p><strong class="article-type">{esc(p["kind"])}</strong> {esc(p["text"])}'+(" <small>["+ "; ".join(link(u,source_names[u]) for u in p.get("sources",[]))+"]</small>" if p.get("sources") else "")+"</p>" for p in a["paragraphs"])
    receipts="".join(f'<li>{link(s["url"],s["label"])} · {esc(s["observed_at"])}</li>' for s in a["sources"])
    case=f'<p><strong>{esc(a["case_status"])}</strong> · {esc(a["right_of_reply"])}</p>' if a.get("case_status") and a.get("right_of_reply") else ""
    slug=esc(a["slug"],quote=True)
    label=esc(column(a) or "Editorial angle")
    return f'<article id="{slug}"><p class="article-type">NEWSROOM DISPATCH · <time datetime="{esc(a["published_at"])}">{esc(a["published_at"][:10])}</time></p><h3>{esc(a["headline"])}</h3><p class="dek">{esc(a["dek"])}</p><p>By {esc(a["byline"])} · <a href="#{slug}">Permalink</a></p>{history_html(a)}{case}{paragraphs}{watch_html(a)}<p><strong>{label}</strong>  {esc(a["angle"])}</p><details><summary>Sources and receipts</summary><ul>{receipts}</ul></details></article>'

def article_url(a):
    return SITE+WIRE+"/articles/"+a["slug"]+"/"

def reading_minutes(a):
    words=sum(len(p["text"].split()) for p in a["paragraphs"])+len(a["angle"].split())
    return max(1,(words+219)//220)

def wire_card(a,lead=False):
    e=html.escape
    url="articles/"+a["slug"]+"/"
    topic=e(a.get("topic","Solana"))
    date=e(a["published_at"][:10])
    status=f'<span>{e(a["updates"][-1]["status"])}</span>' if a.get("updates") else ""
    cover=image_html(a,"../",eager=lead) or f'<span>H. / DESK 01</span><strong>{topic}</strong><span>{SUBTITLE} · {"LEAD STORY" if lead else "DISPATCH"}</span>'
    art_class=" wire-art-image" if artwork_for(a) else ""
    return f'<article class="wire-card{" wire-card-lead" if lead else ""}" id="{e(a["slug"])}"><a class="wire-card-art{art_class}" href="{url}" aria-label="{e(a["headline"],quote=True)}">{cover}</a><div class="wire-card-copy"><div class="wire-card-meta"><span>{topic}</span><time datetime="{e(a["published_at"])}">{date}</time>{status}<span>{reading_minutes(a)} MIN READ</span></div><h3><a href="{url}">{e(a["headline"])}</a></h3><p>{e(a["dek"])}</p><div class="wire-card-footer">{cat_byline(a)}<a class="wire-read" href="{url}" aria-label="Read: {e(a["headline"],quote=True)}">READ STORY ↗</a></div></div></article>'

def wire_front(articles):
    if not articles:
        return '<div class="wire-empty"><span class="eyebrow">THE NEWS DESK</span><h3>No new edition has cleared review.</h3><p>Our cats are checking the receipts. Browse the dated source watch below; no headlines are fabricated to fill this space.</p><a href="#source-watch">Explore source watch ↓</a></div>'
    lead,*rest=articles[:4]
    secondary="".join(wire_card(a) for a in rest)
    return '<div class="wire-front">'+wire_card(lead,True)+('</div><h3 class="wire-more-title">More dispatches</h3><div class="wire-secondary">'+secondary if secondary else '')+'</div>'

def wire_detail(a,articles):
    e=html.escape
    title=e(a["headline"],quote=True); dek=e(a["dek"],quote=True)
    byline=e(a["byline"]); topic=e(a.get("topic","Solana"))
    persona=author_for(a)
    canonical=article_url(a)
    art=artwork_for(a)
    card_path="assets/social/story-"+a["slug"]+".png"
    social_image=SITE+card_path
    social_alt=f'{a["headline"]} — {NAME} editorial card.'
    cover=(f'<figure class="wire-illustration">{image_html(a,"../../../",eager=True)}<figcaption>{e(art["caption"])}</figcaption></figure>' if art else f'<div class="wire-detail-art" aria-hidden="true"><span>H. / DESK 01</span><strong>{topic}</strong><span>REAL EVENTS. ORIGINAL SATIRE.</span></div>')
    share=intent(normalized(a.get("share_text",fit(a["headline"]))),canonical)
    source_numbers={s["url"]:i+1 for i,s in enumerate(a["sources"])}
    def paragraph(p):
        refs="".join(f'<a href="#source-{source_numbers[u]}" aria-label="Source {source_numbers[u]}">[{source_numbers[u]}]</a>' for u in p.get("sources",[]))
        return f'<p><span class="wire-kind">{e(p["kind"])}</span> {e(p["text"])} <span class="wire-citations">{refs}</span></p>'
    perspective="The Trenches Perspective"
    if column(a):
        perspective+=" · "+e(column(a))
    facts=[p for p in a["paragraphs"] if p["kind"] in ("VERIFIED FACT","ATTRIBUTED STATEMENT","ALLEGATION")]
    satire=[p for p in a["paragraphs"] if p["kind"]=="EDITORIAL INTERPRETATION"]
    unknown=[p for p in a["paragraphs"] if p["kind"]=="UNKNOWN"]
    def section(heading,rows,css=""):
        return f'<section class="wire-chapter {css}"><h2>{heading}</h2>{"".join(paragraph(p) for p in rows)}</section>' if rows else ""
    receipts="".join(f'<li id="source-{i}"><a href="{e(s["url"],quote=True)}" rel="noopener noreferrer">{e(s["label"])}</a><span>Observed <time datetime="{e(s["observed_at"])}">{e(s["observed_at"][:10])}</time></span></li>' for i,s in enumerate(a["sources"],1))
    case=f'<aside class="wire-case"><strong>{e(a["case_status"])}</strong><p>{e(a["right_of_reply"])}</p></aside>' if a.get("case_status") and a.get("right_of_reply") else ""
    verdict=f'<aside class="wire-verdict" id="chief-verdict"><span class="eyebrow">THE CHIEF’S VERDICT</span><blockquote>{e(a["verdict"])}</blockquote><p class="verdict-credit">Boss · Editor-in-Chief</p>{verdict_tools(a,canonical)}</aside>' if a.get("verdict") else ""
    related=sorted((r for r in articles if r["slug"]!=a["slug"]),key=lambda r:(r["slug"]==a.get("edition",{}).get("follows"),r.get("topic")==a.get("topic"),timestamp(r["published_at"])),reverse=True)[:3]
    related_html="".join(f'<li><a href="../{e(r["slug"])}/">{e(r["headline"])} ↗</a></li>' for r in related)
    related_section=f'<section class="wire-related"><h2>More from the trenches</h2><ul>{related_html}</ul></section>' if related else ""
    nav="".join(f'<a href="../../../{route}/"'+(' aria-current="true"' if route==WIRE else '')+f'>{label}</a>' for route,label in ((WIRE,"Breaking Trenches"),("rug-report","Rug Report"),("community","Community"),("manifest","Manifest")))
    # JSON-LD is serialized, then made safe for an HTML script context.
    structured={"@context":"https://schema.org","@type":"Article","headline":a["headline"],"description":a["dek"],"datePublished":a["published_at"],"dateModified":a["updates"][-1]["at"] if a.get("updates") else a["published_at"],"mainEntityOfPage":canonical,"author":{"@type":"Organization","name":NAME,"url":SITE},"publisher":{"@type":"Organization","name":NAME},"image":[social_image],"articleSection":a.get("topic","Solana"),"inLanguage":"en"}
    breadcrumbs={"@context":"https://schema.org","@type":"BreadcrumbList","itemListElement":[{"@type":"ListItem","position":i,"name":name,"item":url} for i,(name,url) in enumerate((("Newsroom",SITE),("Breaking Trenches",SITE+WIRE+"/"),(a["headline"],canonical)),1)]}
    breadcrumb_ld=json.dumps(breadcrumbs,ensure_ascii=True).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026")
    ld=json.dumps(structured,ensure_ascii=True).replace("<","\\u003c").replace(">","\\u003e").replace("&","\\u0026")
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#090b09"><title>{title} — Breaking Trenches | {NAME}</title><meta name="application-name" content="{NAME}"><meta name="description" content="{dek}"><link rel="canonical" href="{canonical}"><link rel="icon" href="../../../assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../../../assets/gazette-desks.css"><meta property="og:type" content="article"><meta property="og:title" content="{title}"><meta property="og:description" content="{dek}"><meta property="og:url" content="{canonical}"><meta property="og:site_name" content="{NAME}"><meta property="og:image" content="{social_image}"><meta property="og:image:alt" content="{e(social_alt,quote=True)}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta property="og:image:type" content="image/png"><meta property="article:published_time" content="{e(a["published_at"])}"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="{title}"><meta name="twitter:description" content="{dek}"><meta name="twitter:image" content="{social_image}"><meta name="twitter:image:alt" content="{e(social_alt,quote=True)}"><script defer src="../../../assets/share.js"></script><script type="application/ld+json">{ld}</script><script type="application/ld+json">{breadcrumb_ld}</script></head><body data-desk="wire" class="wire-reader"><a class="skip" href="#article">Skip to article</a><div class="topline"><div class="shell"><span>{NAME} / {POSITIONING}</span><span>DESK 01</span></div></div><header class="site-header shell"><a class="brand" href="../../../" aria-label="Newsroom home"><span class="mark">H.</span><span class="brand-copy"><strong>{NAME}</strong><small>{SUBTITLE}<br>{POSITIONING}</small></span></a><div class="header-actions"><a class="control" href="../../../">← HQ</a><a class="control" href="../../">← DESK</a></div></header><main class="shell"><nav class="wire-breadcrumb" aria-label="Breadcrumb"><a href="../../../">Newsroom</a><span> / </span><a href="../../">Breaking Trenches</a><span> / </span><span>{topic}</span></nav><article id="article"><header class="wire-article-header"><div class="wire-card-meta"><span>{topic}</span><time datetime="{e(a["published_at"])}">{e(a["published_at"][:10])}</time><span>{reading_minutes(a)} MIN READ</span></div><h1>{title}</h1><p class="wire-article-dek">{dek}</p><div class="wire-article-byline">{cat_byline(a,"../../")}<a class="control" href="{e(share,quote=True)}" rel="noopener noreferrer">SHARE ON X ↗</a></div>{cover}</header><div class="wire-reading-grid"><div class="wire-prose">{history_html(a)}{case}{section("What actually happened",facts)}{section(perspective,satire,"wire-satire")}<section class="wire-chapter"><h2>Why it matters</h2><p>{e(a["angle"])}</p></section>{section("What remains unknown",unknown)}{watch_html(a)}{verdict}<section class="wire-receipts" id="receipts"><h2>The Receipts</h2><p>Source records reviewed for this article. Dates indicate observation, not necessarily publication.</p><ol>{receipts}</ol></section>{share_box(a,canonical,"../../../"+card_path)}</div><aside class="wire-reading-rail"><nav aria-label="Article navigation"><a href="../../">← Back to the front page</a><a href="../../archive/">Browse the archive ↗</a><a href="#receipts">Jump to receipts ↓</a></nav><p>Facts, attributed statements and editorial interpretation are labelled separately. Read our <a href="../../../manifest/">manifesto</a>.</p></aside></div>{author_bio(a,"../../")}</article>{related_section}<footer class="footer"><h2>EXPLORE THE NEWSROOM / 04 DESKS</h2><nav aria-label="Other departments">{nav}</nav><div class="footer-bottom"><a href="../../../privacy/">Privacy</a><a href="../../../terms/">Editorial notice</a><a href="../../">RETURN TO BREAKING TRENCHES ↗</a></div></footer></main></body></html>'''

def publish(ledger, output):
    articles=validate(json.loads(ledger.read_text(encoding="utf-8")))
    notices=[a for a in articles if a.get("updates") and a["updates"][-1]["status"]=="RETRACTED"]
    articles=[a for a in articles if a not in notices]
    outputs={}
    wire=[]
    for section in SECTIONS:
        page=output / section / "index.html"
        content=page.read_text(encoding="utf-8")
        require(len(MARKER.findall(content))==1,"Missing or duplicate publication marker: "+section)
        selected=sorted((a for a in articles if a["section"]==section),key=lambda a:timestamp(a["published_at"]),reverse=True)
        withdrawn=[a for a in notices if a["section"]==section]
        template=MARKER.sub("",content)
        static_ids=set(re.findall(r"""\bid=["']([^"']+)["']""",template))
        require(not (static_ids & {a["slug"] for a in selected+withdrawn}),"Article slug collides with an existing page anchor: "+section)
        if section==WIRE:
            wire=selected
            body=wire_front(selected)
        else:
            body="".join(render_article(a) for a in selected) or '<p>No new story has cleared editorial review.</p>'
            body+="".join(notice_html(a) for a in withdrawn)
        updated=MARKER.sub(lambda _:"<!--APPROVED-START-->"+body+"<!--APPROVED-END-->",content)
        if section==WIRE:
            require(len(ROSTER_MARKER.findall(updated))==1,"Missing or duplicate newsroom marker")
            updated=ROSTER_MARKER.sub(lambda _:"<!--ROSTER-START-->"+roster(wire)+"<!--ROSTER-END-->",updated)
        outputs[page]=updated
    # Only the dedicated generated subtree is replaced; unapproved or withdrawn
    # entries cannot survive a rebuild as orphaned public article URLs.
    article_dir=output/WIRE/"articles"
    require(not article_dir.is_symlink(),"Generated article directory cannot be a symlink")
    details={a["slug"]:wire_detail(a,wire) for a in wire}
    details.update({a["slug"]:notice_html(a) for a in notices if a["section"]==WIRE})
    archive_dir=output/WIRE/"archive"
    require(not archive_dir.is_symlink(),"Archive directory cannot be a symlink")
    archive_dir.mkdir(parents=True,exist_ok=True)
    outputs[archive_dir/"index.html"]=render_archive(wire,SITE)
    if article_dir.exists(): shutil.rmtree(article_dir)
    for slug,body in details.items():
        path=article_dir/slug/"index.html"
        path.parent.mkdir(parents=True,exist_ok=True)
        outputs[path]=body
    for page,content in outputs.items():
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
