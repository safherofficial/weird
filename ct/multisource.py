"""P6 bounded, read-only research leads. Never publication candidates by themselves."""
import datetime as dt
import hashlib
import html
import re
from urllib.parse import urlencode, urlsplit, urlunsplit, parse_qsl

HOUR=3600
WINDOW=72*HOUR
TRACKING={"fbclid","gclid","ref","utm_source","utm_medium","utm_campaign","utm_content","utm_term"}
HOSTS={"api.stackexchange.com","api.github.com","hn.algolia.com"}
RELEVANCE=re.compile(r"\bnfts?\b|metaplex|solana|memecoin|meme coin|pump\.fun|\bspl\b|\bagave\b",re.I)
SECURITY=re.compile(r"exploit|hack|rug pull|fraud|stolen|compromis|allegation|insider",re.I)
MARKETS=re.compile(r"memecoin|meme coin|liquidity|market|volatility|trading|price",re.I)
TECH=re.compile(r"\bnfts?\b|metaplex|arbitrum|polygon|protocol|release|token|transaction|blockchain|solana|ethereum|bridge|governance|validator|launchpad|stablecoin|defi",re.I)
def canonical(value):
    if not isinstance(value,str) or len(value)>2000 or any(ord(c)<33 for c in value) or "\\" in value:return None
    try:
        p=urlsplit(value)
        if p.scheme!="https" or not p.hostname or p.username or p.password or p.port not in (None,443):return None
        h=p.hostname.lower()
        if "." not in h or h.endswith((".local",".internal",".localhost")) or re.fullmatch(r"[\d.]+",h):return None
        q=urlencode([(k,v) for k,v in parse_qsl(p.query,keep_blank_values=True) if k.lower() not in TRACKING])
        return urlunsplit(("https",h,p.path or "/",q,""))
    except ValueError:return None

def plain(value):
    return " ".join(html.unescape(re.sub(r"<[^>]*>"," ",value if isinstance(value,str) else "")).split())[:400]

def stamp(value):
    if isinstance(value,bool):return None
    if isinstance(value,int):return value
    try:
        parsed=dt.datetime.fromisoformat(value.replace("Z","+00:00"))
        return int(parsed.timestamp()) if parsed.tzinfo else None
    except (AttributeError,ValueError,TypeError):return None

POLICY=re.compile(r"\b(?:votes?|voted|ballot|governance|proposals?|ratif\w*|referendum|denies|retract\w*|correction|reversal|postpone\w*|deadlines?)\b",re.I)
PRODUCT=re.compile(r"\b(?:deploy\w*|changelog|upgrade\w*|protocol|permission\w*|validator\w*|patch\w*|sdk|api|rollout|integrat\w*|release[sd]?)\b",re.I)
TAPE=re.compile(r"\b(?:liquidity|price[sd]?|spread|slippage|volumes?|rall(?:y|ied)|plung\w*|volatility|outflows?|inflows?|perps?|delist\w*|settlement|dump\w*|surge[sd]?)\b",re.I)

def route(title,source):
    if SECURITY.search(title):return "rug-report","boss","Security claim requires evidence and human review"
    if source=="release":return "breaking-trenches","byte","Check release scope and rollout"
    if POLICY.search(title) and not re.search(r"\b(?:perps?|delist\w*|settlement)\b",title,re.I):
        return "breaking-trenches","boss","Compare the claim to the decision and its conditions"
    if TAPE.search(title):return "breaking-trenches","wick","Check the move against the timestamped market record"
    if PRODUCT.search(title):return "breaking-trenches","byte","Trace the actual user action and its limit"
    if MARKETS.search(title):return "breaking-trenches","wick","Market narrative, not trading advice"
    if TECH.search(title):return "breaking-trenches","byte","Check the mechanism before assignment"
    return "community","boss","Check the public claim before describing a wider trend"

def row(source,item,now):
    kind=source["kind"]
    if not isinstance(item,dict):return None
    if kind=="forum":
        link=item.get("link"); title=item.get("title"); ts=item.get("creation_date")
        owner=item.get("owner") or {}; author=owner.get("display_name") if isinstance(owner,dict) else None
        metric=item.get("score"); metric_name="stack_question_score"
    elif kind=="release":
        if item.get("draft") or item.get("prerelease"):return None
        link=item.get("html_url"); title=(item.get("name") or item.get("tag_name")); ts=item.get("published_at")
        owner=item.get("author") or {};author=owner.get("login") if isinstance(owner,dict) else None
        metric=None;metric_name=None
    else:
        link=item.get("url") or ("https://news.ycombinator.com/item?id="+str(item["objectID"]) if str(item.get("objectID","")).isdigit() else None)
        title=item.get("title");ts=item.get("created_at_i");author=item.get("author")
        metric=item.get("points");metric_name="hn_points"
    url=canonical(link); published=stamp(ts);title=plain(title)
    if not url or not title or published is None or not 0<=now-published<=WINDOW:return None
    # Release context matters even when its tag is the only title.
    context=title+" "+url+" "+source["id"]
    desk,persona,reason=route(title,kind)
    # This score is a relevance/freshness triage score, not a measured popularity index.
    niche=bool(RELEVANCE.search(context))
    score=(50 if niche else 25)+(30 if now-published<=24*HOUR else 15)+(20 if kind=="release" else 0)
    result=dict(id=hashlib.sha256(url.encode()).hexdigest(),source_id=source["id"],platform=source["platform"],source_kind=kind,url=url,title=title,author=plain(author) or None,published_at=published,observed_at=now,event_at=None,metrics={metric_name:metric} if metric_name and isinstance(metric,int) and not isinstance(metric,bool) else {},x_engagement=None,triage_score=score,triage_basis="relevance/freshness/source type only",suggested_section=desk,suggested_author=persona,reason=reason,status="LEAD_ONLY",needs_corroboration=True)
    if kind=="release":
        parts=urlsplit(url)
        repo=next((repo for repo in source["repositories"] if parts.hostname=="github.com" and parts.path.startswith("/"+repo+"/releases/")),None)
        if not repo:return None
        result["release"]={"repository":repo,"tag":plain(item.get("tag_name")) or None,
                           "access":"metadata only","deployment_verified":False}
    return result

def validate_registry(config):
    if not isinstance(config,dict) or not isinstance(config.get("automated"),list):raise ValueError("Invalid source registry")
    seen=set()
    for s in config["automated"]:
        if s["id"] in seen or s["host"] not in HOSTS or s["kind"] not in {"forum","release","search"} or not 1<=s["max_requests"]<=3 or s["ttl"]<3500:raise ValueError("Unsafe source settings")
        if s["kind"]=="forum" and (s["host"]!="api.stackexchange.com" or s["site"] not in {"solana","ethereum"}):raise ValueError("Invalid forum adapter")
        if s["kind"]=="release" and (s["host"]!="api.github.com" or any(not re.fullmatch(r"[A-Za-z0-9_.-]+/[A-Za-z0-9_.-]+",r) for r in s["repositories"])):raise ValueError("Invalid release adapter")
        if s["kind"]=="search" and s["host"]!="hn.algolia.com":raise ValueError("Invalid search adapter")
        seen.add(s["id"])
    return config

def request_urls(s,now,mode):
    if s["kind"]=="release":
        if mode=="discovery":return []
        return ["https://api.github.com/repos/"+r+"/releases?per_page=10" for r in s["repositories"][:s["max_requests"]]]
    queries=s["queries"]
    # Rotate query subsets at the full refresh cadence; no uncontrolled fanout.
    start=(now//(3*HOUR))%len(queries)
    count=min(s["max_requests"],1 if mode=="discovery" else s["max_requests"])
    selected=[queries[(start+i)%len(queries)] for i in range(count)]
    if s["kind"]=="forum":
        return ["https://api.stackexchange.com/2.3/search/advanced?"+urlencode({"site":s["site"],"q":q,"sort":"creation","order":"desc","fromdate":(now//HOUR)*HOUR-WINDOW,"pagesize":15}) for q in selected]
    return ["https://hn.algolia.com/api/v1/search_by_date?"+urlencode({"query":q,"tags":"story","hitsPerPage":15}) for q in selected]

def search_links(config):
    out=[]
    engines={"Google":"https://www.google.com/search?","Google News":"https://news.google.com/search?","Bing":"https://www.bing.com/search?","Brave":"https://search.brave.com/search?","DuckDuckGo":"https://duckduckgo.com/?"}
    for q in config["queries"]:
        for name,base in engines.items():out.append(dict(provider=name,query=q,url=base+urlencode({"q":q}),status="MANUAL_ONLY"))
    for sub in config["subreddits"]:
        for q in ("Solana","memecoin","crypto"):
            out.append(dict(provider="Reddit",query=q+" in r/"+sub,url="https://www.reddit.com/r/"+sub+"/search/?"+urlencode({"q":q,"restrict_sr":"on","sort":"new","t":"week"}),status="MANUAL_ONLY"))
    for host in ("bitcointalk.org","ethresear.ch","forum.solana.com"):
        for q in ("Solana memecoin","blockchain protocol","crypto governance"):
            out.append(dict(provider="Google / forum",query=q+" site:"+host,url="https://www.google.com/search?"+urlencode({"q":q+" site:"+host}),status="MANUAL_ONLY"))
    return out

def collect(config,fetch,now,mode,expired,backoff=None):
    config=validate_registry(config)
    backoff=backoff if isinstance(backoff,dict) else {}
    results=[];health=[];unique={}
    for s in config["automated"]:
        h=dict(id=s["id"],platform=s["platform"],requests=0,responses=0,errors=0,accepted=0,status="NOT_ATTEMPTED")
        for url in request_urls(s,now,mode):
            if expired() or backoff.get(s["host"],0)>now:break
            h["requests"]+=1
            data=fetch(url,s["ttl"])
            if s["kind"]=="release":
                items=data if isinstance(data,list) else None
            else:
                key="items" if s["kind"]=="forum" else "hits"
                items=data.get(key) if isinstance(data,dict) else None
            if not isinstance(items,list):
                h["errors"]+=1;continue
            h["responses"]+=1
            if s["kind"]=="forum":
                wait=data.get("backoff")
                if isinstance(wait,int) and wait>0:backoff[s["host"]]=now+wait
                if data.get("quota_remaining")==0:backoff[s["host"]]=max(backoff.get(s["host"],0),now+24*HOUR)
            for item in items[:30]:
                r=row(s,item,now)
                if r:
                    h["accepted"]+=1
                    prev=unique.get(r["url"])
                    if prev is None or r["triage_score"]>prev["triage_score"]:unique[r["url"]]=r
        if h["requests"]:h["status"]="RESPONDED" if h["responses"] else "UNAVAILABLE"
        elif backoff.get(s["host"],0)>now:h["status"]="BACKOFF"
        health.append(h)
    results=sorted(unique.values(),key=lambda x:(-x["triage_score"],-x["published_at"],x["url"]))[:100]
    return dict(generated_at=now,mode=mode,notice="Unreviewed research leads; not published articles or proof of popularity.",sources=health,manual_sources=config["manual"],leads=results,search_links=search_links(config),backoff={k:v for k,v in backoff.items() if isinstance(v,int) and v>now})
