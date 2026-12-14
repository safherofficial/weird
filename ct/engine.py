"""CT-first evidence desk. Run from repository root with Python 3.11+."""
import argparse
import datetime as dt
import os
import tempfile
import gzip
import io
if __package__:
    from .desk import challenge, memory
    from .assignments import assignment, beat_queries, pointers
    from .brand import NAME
    from .market import enrich, token_refs
    from .multisource import collect, HOSTS, route, canonical, RELEVANCE, PRODUCT, TAPE, POLICY, SECURITY
    from .evidence import build_brief
    from .narratives import build_narratives
else:
    from desk import challenge, memory
    from assignments import assignment, beat_queries, pointers
    from brand import NAME
    from market import enrich, token_refs
    from multisource import collect, HOSTS, route, canonical, RELEVANCE, PRODUCT, TAPE, POLICY, SECURITY
    from evidence import build_brief
    from narratives import build_narratives
import hashlib
import html
import json
import re
import time
import urllib.error
import urllib.request
import xml.etree.ElementTree as ET
from email.utils import parsedate_to_datetime
from pathlib import Path
from urllib.parse import quote, urlsplit

CFG = json.loads(Path("ct/watch.json").read_text())
MULTI = json.loads(Path("ct/sources.json").read_text())
CACHE = Path(".ct-cache")
CACHE.mkdir(exist_ok=True)
NOW = int(time.time())
DEADLINE = time.monotonic() + 235
POST = re.compile(r"https?://(?:www\.)?(?:x|twitter)\.com/([a-zA-Z0-9_]{1,15})/status/(\d{15,20})(?!\d)", re.I)
NICHE = re.compile(r"memecoin|meme coin|pump\.fun|pumpdotfun|rug pull|creator coin|community takeover|crypto twitter|degen", re.I)
INCIDENT = re.compile(r"launch|hack|compromis|rug|controvers|alleg|dump|insider|investigat|deni|denial|wallet|takeover|sell.off|celebrity", re.I)
BLOCKED=set()

def atomic_json(path, value):
    path.parent.mkdir(parents=True, exist_ok=True)
    with tempfile.NamedTemporaryFile(mode="w", encoding="utf-8", dir=path.parent, delete=False) as handle:
        temp = Path(handle.name)
        try:
            json.dump(value, handle, indent=2, ensure_ascii=False)
            handle.write("\n")
            handle.flush()
            os.fsync(handle.fileno())
        except BaseException:
            temp.unlink(missing_ok=True)
            raise
    try:
        os.replace(temp, path)
    finally:
        temp.unlink(missing_ok=True)

ALLOWED_HOSTS = {"public.api.bsky.app", "api.dexscreener.com", "hn.algolia.com", "publish.twitter.com"}
ALLOWED_HOSTS.update(HOSTS)
ALLOWED_HOSTS.update(urlsplit(u).hostname for u in list(CFG["feeds"].values()) + list(CFG["publications"].values()))

def allowed_request(url):
    try:
        p = urlsplit(url)
        return p.scheme == "https" and p.hostname in ALLOWED_HOSTS and p.port in (None, 443) and p.username is None and p.password is None
    except ValueError:
        return False

class SafeRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        if not allowed_request(newurl):
            raise urllib.error.URLError("Redirect outside configured public hosts")
        return super().redirect_request(req, fp, code, msg, headers, newurl)

OPENER = urllib.request.build_opener(SafeRedirect())

def read_cache(path, default):
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except (OSError, ValueError):
        return default

def get(url, ttl):
    if not allowed_request(url) or time.monotonic()>=DEADLINE: return ""
    host=urlsplit(url).hostname
    if host in BLOCKED:return ""
    path = CACHE / hashlib.sha256(url.encode()).hexdigest()
    item = read_cache(path, {})
    if not isinstance(item, dict): item = {}
    if NOW-item.get("checked",0)<ttl:
        return item.get("body","")
    headers={"User-Agent":f"{NAME}-editorial/1.0 (public metadata; github.com/safherofficial/weird)"}
    for key,header in [("etag","If-None-Match"),("modified","If-Modified-Since")]:
        if item.get(key): headers[header]=item[key]
    try:
        time.sleep(.35)
        with OPENER.open(urllib.request.Request(url,headers=headers),timeout=7) as res:
            data=res.read(3000001)
            if len(data)>3000000: raise ValueError("response too large")
            if res.headers.get("Content-Encoding","").lower()=="gzip":
                with gzip.GzipFile(fileobj=io.BytesIO(data)) as decoded:
                    data=decoded.read(3000001)
            if len(data)>3000000: raise ValueError("response too large")
            item=dict(body=data.decode("utf8"),etag=res.headers.get("ETag"),modified=res.headers.get("Last-Modified"))
    except urllib.error.HTTPError as e:
        if e.code!=304:
            print(host,e.code)
            if e.code in (403,429):BLOCKED.add(host)
            if e.code in (403,404,429):atomic_json(path, {"checked":NOW,"body":""})
            return ""
    except (OSError,ValueError) as e:
        print(host,type(e).__name__)
        BLOCKED.add(host)
        return ""
    item["checked"]=NOW
    atomic_json(path, item)
    return item.get("body","")

def jsonget(url,ttl):
    try:return json.loads(get(url,ttl) or "{}")
    except ValueError:return {}

def refs(text,now):
    result={}
    for handle,id in POST.findall(html.unescape(text)):
        stamp=((int(id)>>22)+1288834974657)//1000
        if 0<=now-stamp<=72*3600:
            result[id]=handle.lower()
    return result

def discovery():
    seeds={}
    learned=CACHE / "entities.json"
    entities=read_cache(learned, {})
    if not isinstance(entities, dict): entities = {}
    queries=list(dict.fromkeys(CFG["queries"]+beat_queries(NOW)))
    for query in queries+["@"+h for h in list(dict.fromkeys(CFG["handles"]+list(entities)))[:16]]:
        url="https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?limit=30&sort=latest&q="+quote(query)
        for post in jsonget(url,3500).get("posts",[]):
            record=post.get("record",{})
            seeds.update(refs(json.dumps(record),NOW))
    profiles=jsonget("https://api.dexscreener.com/token-profiles/latest/v1",3500)
    if isinstance(profiles,list):
        for profile in profiles:
            for link in profile.get("links",[]):
                seeds.update(refs(link.get("url",""),NOW))
    for query in queries:
        url="https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=30&query="+quote(query)
        for hit in jsonget(url,3500).get("hits",[]):
            seeds.update(refs(hit.get("url") or "",NOW))
    return seeds

def report_row(publisher,link,title,body,stamp):
    """Retain relevant reporting even without a social embed. No automatic verification."""
    url=canonical(link)
    if not url or not 0<=NOW-stamp<=259200 or not title.strip():return None
    posts=refs(body,NOW)
    if not posts and not any(p.search(title) for p in (NICHE,RELEVANCE,PRODUCT,TAPE,POLICY,SECURITY)):
        return None
    return dict(source=publisher,url=url,title=title,posts=posts,stamp=stamp,
                niche=bool(NICHE.search(body)),incident=bool(INCIDENT.search(body)),
                token_refs=token_refs(body),pointers=pointers(body))

def reporting(seeds=None):
    rows=[]
    for publisher,url in CFG["feeds"].items():
        try:
            raw=get(url,10800)
            if re.search(r"<!\s*(?:DOCTYPE|ENTITY)", raw, re.I):continue
            items=ET.fromstring(raw).findall(".//item")
        except ET.ParseError:continue
        for item in items:
            try:stamp=int(parsedate_to_datetime(item.findtext("pubDate")).timestamp())
            except (TypeError,ValueError,AttributeError):continue
            if not 0<=NOW-stamp<=259200:continue
            title=item.findtext("title") or ""
            body=html.unescape(" ".join(item.itertext()))
            row=report_row(publisher,item.findtext("link") or "",title,body,stamp)
            if row:rows.append(row)
    after=dt.datetime.fromtimestamp((NOW//10800)*10800-259200,dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%S")
    requests=[(publisher,endpoint+"?per_page=35&orderby=date&after="+quote(after),10800)
              for publisher,endpoint in CFG["publications"].items()]
    # Resolve discovered originals against publisher search even outside the front page.
    # Per-run fanout is bounded. An account-name match alone never counts as a receipt.
    actors=sorted(set((seeds or {}).values()),key=lambda a:(a not in CFG["handles"],a))
    for actor in actors[:3]:
        for publisher,endpoint in CFG["publications"].items():
            requests.append((publisher,endpoint+"?per_page=6&search="+quote(actor)+"&after="+quote(after),3500))
    for publisher,url,ttl in requests:
        items=jsonget(url+"&_fields=date_gmt,title,link,content",ttl)
        if not isinstance(items,list):continue
        for item in items:
            try:
                stamp=int(dt.datetime.fromisoformat(item["date_gmt"]).replace(tzinfo=dt.timezone.utc).timestamp())
                title=clean(item["title"]["rendered"])
                body=html.unescape(item["content"]["rendered"])
                link=item["link"]
            except (TypeError,KeyError,ValueError):continue
            row=report_row(publisher,link,title,body,stamp)
            if row:rows.append(row)
    # Reprints and tracking parameters cannot refresh a known story.
    return list({r["url"]:r for r in sorted(rows,key=lambda r:-r["stamp"])}.values())

def market_context(rows):
    # A cached quote keeps its own observation time, even on a later scan.
    result=enrich(rows,jsonget,NOW)
    for record in result:
        digest=hashlib.sha256(record["provider_endpoint"].encode()).hexdigest()
        cached=read_cache(CACHE/digest,{})
        record["observed_at"]=cached.get("checked") if isinstance(cached,dict) else None
    return result

def attach_market_context(narratives, rows):
    # At most three explicitly linked assets across the whole Wick queue.
    by_url={r["url"]:r for r in rows if r.get("token_refs")}
    groups=[g for g in narratives if g["suggested_author"]=="wick"]
    reports=[by_url[s["url"]] for g in groups for s in g["sources"] if s["url"] in by_url]
    evidence=market_context(reports) if reports else []
    for group in groups:
        urls={s["url"] for s in group["sources"]}
        group["market_evidence"]=[r for r in evidence if urls.intersection(r["linked_reports"])]

def assess(rows,now,watch):
    if not rows: return {"eligible":False}
    posts={k:v for row in rows for k,v in row["posts"].items()}
    accounts=set(posts.values())
    sources={r["source"] for r in rows}
    if all("title" in r for r in rows):
        unique_titles={re.sub(r"\W+"," ",r["title"].lower()).strip() for r in rows}
        if len(unique_titles)<2:sources=set(list(sources)[:1])
    hours=(now-min(r["stamp"] for r in rows))/3600
    if any(r["stamp"]>now for r in rows):return {"eligible":False}
    relevant=bool(accounts & set(watch))
    niche=any(r["niche"] for r in rows)
    event=any(r["incident"] for r in rows)
    coverage=min(len(sources)/2,1)*.5+min(len(accounts)/2,1)*.5
    proxy=round(30*min(len(posts)/3,1)+25*min(len(sources)/3,1)+15*min(len({r["stamp"]//3600 for r in rows})/3,1)+15*min(len(accounts)/3,1)+15*relevant)
    freshness=10 if hours<=24 else 5
    selection={"ct_interest":round(.35*proxy,2),"degen":20*niche,"editorial_angle":15*(event and niche),"evidence":15*coverage,"freshness":freshness,"originality":5 if len(posts)>=3 else 0}
    score=round(sum(selection.values()))
    return dict(proxy=proxy,score=score,selection=selection,observed_posts=len(posts),identified_authors=len(accounts),independent_accounts=None,social_metric_coverage=0,coverage=coverage,posts=posts,eligible=hours<=72 and coverage==1 and niche and event and score>=CFG["threshold"],
                social_score=None,views=None,likes=None,reposts=None,quotes=None,replies=None,growth=None)
def social(components):
    weights=(25,20,20,15,10,10)
    coverage=sum(w for w,x in zip(weights,components) if x is not None)
    return (round(sum(w*x for w,x in zip(weights,components))/100) if coverage==100 else None,coverage)

def clean(text):return html.unescape(re.sub("<[^>]+>"," ",text)).strip()
def run(mode="full", evidence_path=None):
    global DEADLINE
    # Reserve at most 50 seconds of the existing five-minute runner for P6.
    old_deadline=DEADLINE
    DEADLINE=min(DEADLINE,time.monotonic()+50)
    try:
        backoff=read_cache(CACHE/"multisource-backoff.json",{})
        brief=collect(MULTI,jsonget,NOW,mode,lambda:time.monotonic()>=DEADLINE,backoff)
        atomic_json(CACHE/"multisource-backoff.json",brief["backoff"])
        atomic_json(CACHE/"research-leads.json",brief)
        curated=json.loads((evidence_path or Path(__file__).with_name("review")/"evidence-packs.json").read_text(encoding="utf-8"))
        review=build_brief(curated,dt.datetime.fromtimestamp(NOW,dt.timezone.utc).date(),brief["leads"])
        atomic_json(CACHE/"editorial-briefs.json",review)
        print("P6 curated evidence briefs:",len(review["events"]))
        print("P6 research leads:",len(brief["leads"]),"source status:",[(s["id"],s["status"],s["accepted"]) for s in brief["sources"]])
    finally:
        DEADLINE=old_deadline
    seeds=discovery()
    # Only actual recent X URLs already present in research records can seed
    # the existing evidence pipeline; general discussion is never promoted.
    for lead in brief["leads"]:
        seeds.update(refs(lead["url"],NOW))
    atomic_json(CACHE / "seeds.json", seeds)
    if mode == "discovery":
        # Do not replace the full research queue with a partial hourly scan.
        atomic_json(CACHE/"discovery-narratives.json",build_narratives(brief["leads"],[],NOW))
        print("CT discovery links:", len(seeds))
        return
    rows=reporting(seeds)
    narratives=build_narratives(brief["leads"],rows,NOW)
    attach_market_context(narratives["narratives"],rows)
    records = read_cache(Path(__file__).with_name("approved.json"), [])
    today = dt.datetime.fromtimestamp(NOW, dt.timezone.utc).date()
    atomic_json(CACHE/"desk.json", memory(records, curated, today, narratives["narratives"]))
    print("P6 research narrative groups:",len(narratives["narratives"]))
    entities={actor:r["stamp"] for r in rows for actor in r["posts"].values()}
    if entities:atomic_json(CACHE / "entities.json", dict(sorted(entities.items(),key=lambda x:-x[1])[:16]))
    archive=CACHE / "drafts.json"
    ledger=read_cache(archive, [])
    if not isinstance(ledger, list): ledger=[]
    changed=False
    seen={k for e in ledger for k in e["posts"]}
    # A specific original status shared by independent reporting binds a case.
    # A timestamp from a new story cannot rejuvenate an old status.
    candidates=[]
    for id in sorted(set(seeds)|{k for r in rows for k in r["posts"]}, key=lambda k:(k not in seeds,k)):
        group=[r for r in rows if id in r["posts"]]
        if len({r["source"] for r in group})<2:continue
        info=assess(group,NOW,CFG["handles"])
        info["discovery_path"]="public cross-post" if id in seeds else "reported X original"
        if info["eligible"]:candidates.append((info["score"],id,info,group))
    for score,id,info,group in sorted(candidates,reverse=True,key=lambda v:(v[0],v[1] in seeds,v[1])):
        if len(ledger)>=500:break
        prior=seen.intersection(info["posts"])
        novel=set(info["posts"])-seen
        response_rows=[r for r in group if set(r["posts"]) & novel and re.search(r"response|responds|confirms|denies|retracts|corrects|discloses",r["title"],re.I)]
        if prior and (not novel or len({r["source"] for r in response_rows})<2):continue
        statements=[]
        for k,actor in list(info["posts"].items())[:8]:
            link=f"https://twitter.com/{actor}/status/{k}"
            embed=jsonget("https://publish.twitter.com/oembed?omit_script=true&dnt=true&url="+quote(link,safe=""),10500)
            text=re.search(r"<p\b[^>]*>(.*?)</p>",embed.get("html",""),re.S)
            if text and embed.get("author_url","").rstrip("/").split("/")[-1].lower()==actor:
                statements.append(dict(actor=actor,url=link,excerpt=" ".join(clean(text[1]).split()[:20])))
        if len({s["actor"] for s in statements})<2:continue
        if prior and not any(s["url"].split("/")[-1] in novel for s in statements):continue
        topic=" ".join(r["title"] for r in group)
        section="rug-report" if re.search(r"hack|wallet|compromis|rug|insider|investigat|alleg|fraud|theft", topic, re.I) else "community" if re.search(r"community|takeover|culture",topic,re.I) else "breaking-trenches"
        fingerprint=hashlib.sha256("|".join(sorted(info["posts"])).encode()).hexdigest()
        # Same routing as the narrative queue. The social candidate is still private.
        _,writer,_=route(topic,"report")
        info["assignment"]=assignment(writer,fingerprint,topic)
        ledger.insert(0,dict(**info,event_id=fingerprint,section=section,status="UNDER REVIEW",follow_up=bool(prior),discovered_at=NOW,statements=statements,reports=group,market_evidence=market_context(group)))
        seen.update(info["posts"]);changed=True
    print("CT discovery links:",len(seeds),"reporting records:",len(rows),"candidate clusters:",len(candidates),"changed:",changed)
    if changed:
        atomic_json(archive, ledger)
    # X confirmation gets the time budget first. Counter-leads never seed candidates.
    challenge(narratives["narratives"], jsonget, NOW, lambda: time.monotonic() >= DEADLINE)
    atomic_json(CACHE/"narratives.json",narratives)
    for p in CACHE.iterdir():
        if p.is_file() and p.name not in {"desk.json","drafts.json","seeds.json","entities.json","research-leads.json","multisource-backoff.json","editorial-briefs.json","narratives.json","discovery-narratives.json"} and time.time()-p.stat().st_mtime>604800:p.unlink()

if __name__=="__main__":
    parser=argparse.ArgumentParser(description="Discover CT evidence; never publish automatically.")
    parser.add_argument("--mode",choices=("discovery","full"),default="full")
    run(parser.parse_args().mode)
