"""CT-first evidence desk. Run from repository root with Python 3.11+."""
import datetime as dt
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
CACHE = Path(".ct-cache")
CACHE.mkdir(exist_ok=True)
NOW = int(time.time())
POST = re.compile(r"https?://(?:www\.)?(?:x|twitter)\.com/([a-zA-Z0-9_]{1,15})/status/(\d{15,20})(?!\d)", re.I)
NICHE = re.compile(r"memecoin|meme coin|pump\.fun|pumpdotfun|rug pull|creator coin|community takeover|crypto twitter|degen", re.I)
INCIDENT = re.compile(r"launch|hack|compromis|rug|controvers|alleg|dump|insider|investigat|deni|denial|wallet|takeover|sell.off|celebrity", re.I)
BLOCKED=set()

def get(url, ttl):
    host=urlsplit(url).hostname
    if host in BLOCKED:return ""
    path = CACHE / hashlib.sha256(url.encode()).hexdigest()
    item = json.loads(path.read_text()) if path.exists() else {}
    if NOW-item.get("checked",0)<ttl:
        return item.get("body","")
    headers={"User-Agent":"WEIRD-editorial/1.0 (public metadata; github.com/safherofficial/weird)"}
    for key,header in [("etag","If-None-Match"),("modified","If-Modified-Since")]:
        if item.get(key): headers[header]=item[key]
    try:
        time.sleep(.35)
        with urllib.request.urlopen(urllib.request.Request(url,headers=headers),timeout=7) as res:
            data=res.read(3000001)
            if len(data)>3000000: raise ValueError("response too large")
            item=dict(body=data.decode("utf8"),etag=res.headers.get("ETag"),modified=res.headers.get("Last-Modified"))
    except urllib.error.HTTPError as e:
        if e.code!=304:
            print(host,e.code)
            if e.code in (403,429):BLOCKED.add(host)
            if e.code in (403,404,429):path.write_text(json.dumps({"checked":NOW,"body":""}))
            return ""
    except (OSError,ValueError) as e:
        print(host,type(e).__name__)
        BLOCKED.add(host)
        return ""
    item["checked"]=NOW
    path.write_text(json.dumps(item))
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
    entities=json.loads(learned.read_text()) if learned.exists() else {}
    for query in CFG["queries"]+["@"+h for h in list(dict.fromkeys(CFG["handles"]+list(entities)))[:16]]:
        url="https://public.api.bsky.app/xrpc/app.bsky.feed.searchPosts?limit=30&sort=latest&q="+quote(query)
        for post in jsonget(url,3500).get("posts",[]):
            record=post.get("record",{})
            seeds.update(refs(json.dumps(record),NOW))
    profiles=jsonget("https://api.dexscreener.com/token-profiles/latest/v1",3500)
    if isinstance(profiles,list):
        for profile in profiles:
            for link in profile.get("links",[]):
                seeds.update(refs(link.get("url",""),NOW))
    for query in CFG["queries"]:
        url="https://hn.algolia.com/api/v1/search_by_date?tags=story&hitsPerPage=30&query="+quote(query)
        for hit in jsonget(url,3500).get("hits",[]):
            seeds.update(refs(hit.get("url") or "",NOW))
    return seeds

def reporting(seeds=None):
    rows=[]
    for publisher,url in CFG["feeds"].items():
        try:items=ET.fromstring(get(url,10800)).findall(".//item")
        except ET.ParseError:continue
        for item in items:
            try:stamp=int(parsedate_to_datetime(item.findtext("pubDate")).timestamp())
            except (TypeError,ValueError,AttributeError):continue
            if not 0<=NOW-stamp<=259200:continue
            title=item.findtext("title") or ""
            body=html.unescape(" ".join(item.itertext()))
            posts=refs(body,NOW)
            link=item.findtext("link") or ""
            if urlsplit(link).scheme=="https" and posts:
                rows.append(dict(source=publisher,url=link,title=title,posts=posts,stamp=stamp,
                                 niche=bool(NICHE.search(body)),incident=bool(INCIDENT.search(body))))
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
            posts=refs(body,NOW)
            if posts and 0<=NOW-stamp<=259200 and urlsplit(link).scheme=="https":
                rows.append(dict(source=publisher,url=link,title=title,posts=posts,stamp=stamp,
                                 niche=bool(NICHE.search(body)),incident=bool(INCIDENT.search(body))))
    return list({r["url"]:r for r in rows}.values())

def assess(rows,now,watch):
    posts={k:v for row in rows for k,v in row["posts"].items()}
    accounts=set(posts.values())
    sources={r["source"] for r in rows}
    if all("title" in r for r in rows):
        unique_titles={re.sub(r"\\W+"," ",r["title"].lower()).strip() for r in rows}
        if len(unique_titles)<2:sources=set(list(sources)[:1])
    hours=(now-min(r["stamp"] for r in rows))/3600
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
def run():
    seeds=discovery()
    rows=reporting(seeds)
    entities={actor:r["stamp"] for r in rows for actor in r["posts"].values()}
    if entities:(CACHE / "entities.json").write_text(json.dumps(dict(sorted(entities.items(),key=lambda x:-x[1])[:16])))
    archive=Path("ct/editions.json")
    ledger=json.loads(archive.read_text())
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
        if sum(e["published"]>NOW-86400 for e in ledger)>=3:continue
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
        ledger.insert(0,dict(**info,anchor="ct-"+id+"-"+str(NOW),follow_up=bool(prior),published=NOW,statements=statements,reports=group))
        seen.update(info["posts"]);changed=True
    print("CT discovery links:",len(seeds),"reporting records:",len(rows),"candidate clusters:",len(candidates),"changed:",changed)
    if changed:
        archive.write_text(json.dumps(ledger,indent=2)+"\n")
        render(ledger)
    for p in CACHE.iterdir():
        if time.time()-p.stat().st_mtime>604800:p.unlink()

def render(ledger):
    esc=html.escape
    articles=[]
    for e in ledger:
        posts=sorted(e["statements"],key=lambda s:int(s["url"].split("/")[-1]))
        anchor=e.get("anchor","ct-"+min(e["posts"]))
        subject=esc(e["reports"][0]["title"])
        date=dt.datetime.fromtimestamp(e["published"],dt.timezone.utc).date()
        people=" and ".join("@"+s["actor"] for s in posts[:2])
        paragraphs="".join('<p><a href="'+esc(s["url"],quote=True)+'">@'+esc(s["actor"])+'</a> · “'+esc(s["excerpt"])+'…”</p>' for s in posts)
        reports="".join('<li><a href="'+esc(r["url"],quote=True)+'">'+dt.datetime.fromtimestamp(r['stamp'],dt.timezone.utc).strftime('%d %b %H:%M UTC')+' · '+esc(r["source"])+' — '+esc(r["title"])+'</a></li>' for r in sorted(e["reports"],key=lambda r:r["stamp"]))
        topic=" ".join(r["title"] for r in e["reports"])
        if re.search(r"hack|wallet|compromis",topic,re.I):
            angle="The ledger can timestamp a transfer to the second. Its customer service department remains spectacularly unhelpful on the question of who had the keys. A wallet label is the beginning of that inquiry."
        elif re.search(r"celebrity|influencer|creator",topic,re.I):
            angle="Buying the name is easy. Asking which obligations came bundled with the name is the part the launch party tends to schedule for the morning after."
        elif re.search(r"takeover|community",topic,re.I):
            angle="A community can inherit the group chat in a minute. Ownership of the contracts, the treasury and yesterday’s promises takes rather more paperwork."
        else:
            angle="In the trenches, a position comes with two entry prices: what the exchange charged and what changing your mind will cost in the group chat."
        articles.append(f'<article id="{anchor}"><small>CT DESK · {date} UTC</small><h3>{esc(people)} on the record</h3><p>{esc(e["reports"][0]["source"])} reported: “{subject}”.</p><p>{angle}</p><h4>On the record</h4>{paragraphs}<p>CT Attention Proxy {e["proxy"]}/100 · indirect evidence from {len(e["posts"])} linked originals and {len(set(r["source"] for r in e["reports"]))} publishers. Direct engagement unavailable.</p><details><summary>Reporting and chronology</summary><ul>{reports}</ul></details></article>')
    path=Path("github-pages/editorial/index.html")
    page=path.read_text()
    page=re.sub(r"<!--CT-START-->.*?<!--CT-END-->",lambda _: "<!--CT-START-->"+"".join(articles)+"<!--CT-END-->",page,flags=re.S)
    if ledger:
        e=ledger[0]
        room="".join('<p><a href="'+esc(s["url"],quote=True)+'">@'+esc(s["actor"])+'</a> · “'+esc(s["excerpt"])+'…”</p>' for s in e["statements"])
        page=re.sub(r"<!--ROOM-->.*?<!--/ROOM-->",lambda _:"<!--ROOM-->"+room+"<!--/ROOM-->",page,flags=re.S)
        anchor="ct-"+min(e["posts"])
        heading=esc(e["reports"][0]["title"])
        page=re.sub(r"<!--PICK-->.*?<!--/PICK-->",lambda _:f'<!--PICK--><h3><a href="#{anchor}">{heading}</a></h3><!--/PICK-->',page,flags=re.S)
        page=re.sub(r"<!--HOT-->.*?<!--/HOT-->",lambda _:f'<!--HOT--><p>Latest qualifying discussion · <a href="#{anchor}">{heading}</a></p><p>CT Attention Proxy {e["proxy"]}/100 · inferred from linked evidence.</p><!--/HOT-->',page,flags=re.S)
    path.write_text(page)
if __name__=="__main__":run()
