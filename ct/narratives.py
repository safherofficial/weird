"""Conservative topic clustering for the internal research queue, never proof."""
import hashlib
import re
from collections import Counter
from urllib.parse import urlsplit
if __package__:
    from .assignments import assignment
    from .multisource import canonical, plain, route, RELEVANCE
else:
    from assignments import assignment
    from multisource import canonical, plain, route, RELEVANCE

HOUR=3600
WINDOW=72*HOUR
STOP=set("a an and are as at be by can could did do does for from has have how in into is it its new of on or our s says that the their this to up was what when where which who will with would you your crypto cryptocurrency blockchain solana ethereum bitcoin memecoin meme coin token protocol market news update latest launch platform".split())
ALIASES=[
    ("pumpfun",r"\bpump\s*\.?\s*fun\b|\bpumpdotfun\b"),
    ("blockzero",r"\bblock\s*0\b|\bblock\s*zero\b"),
    ("orderbook",r"\border\s*books?\b"),
    ("perpetual",r"\bperps\b|\bperpetuals?\b"),
    ("agave",r"\bagave\b"),
    ("hyperliquid",r"\bhyperliquid\b"),
    ("jupiter",r"\bjupiter\b"),
    ("raydium",r"\braydium\b"),
    ("bonk",r"\bbonk\b"),
    ("meteora",r"\bmeteora\b"),
    ("pumpswap",r"\bpumpswap\b"),
    ("pancakeswap",r"\bpancakeswap\b"),
    ("uniswap",r"\buniswap\b"),
]
ANCHORS={name for name,_ in ALIASES}
POST=re.compile(r"https?://(?:www\.)?(?:x|twitter)\.com/[A-Za-z0-9_]{1,15}/status/(\d{15,20})(?!\d)",re.I)
ACTION={
 "security":re.compile(r"\b(?:hack|hacked|exploit|exploited|fraud|rug|stolen|compromised|breach)\b"),
 "release":re.compile(r"\b(?:release|released|upgrade|upgraded|version|rollout|deploy|deployed)\b"),
 "fee":re.compile(r"\b(?:fee|fees|toll|charge|charges|tax)\b"),
 "market":re.compile(r"\b(?:price|volume|liquidity|rally|dump|volatility|trading)\b"),
 "product":re.compile(r"\b(?:orderbook|interface|feature|perpetual|limit)\b"),
 "governance":re.compile(r"\b(?:governance|proposal|vote|voting)\b"),
}

def signature(title):
    t=title.lower()
    for name,p in ALIASES:t=re.sub(p,name,t)
    words={w for w in re.findall(r"[a-z0-9]+",t) if len(w)>=3 and w not in STOP}
    anchors=words&ANCHORS
    actions={k for k,p in ACTION.items() if p.search(t)}
    return words,anchors,actions

def make_record(r,now,reported=False):
    if not isinstance(r,dict):return None
    url=canonical(r.get("url"))
    title=plain(r.get("title"))
    stamp=r.get("stamp") if reported else r.get("published_at")
    if not url or not title or type(stamp) is not int or not 0<=now-stamp<=WINDOW:return None
    platform="news website" if reported else plain(r.get("platform"))
    provider=plain(r.get("source") if reported else r.get("source_id"))
    if not platform or not provider:return None
    ids=set(POST.findall(url))
    if reported and isinstance(r.get("posts"),dict):
        ids.update(x for x in r["posts"] if re.fullmatch(r"\d{15,20}",x))
    ids={x for x in ids if 0<=now-(((int(x)>>22)+1288834974657)//1000)<=WINDOW}
    words,anchors,actions=signature(title)
    host=urlsplit(url).hostname
    record=dict(url=url,title=title,published_at=stamp,platform=platform,provider=provider,host=host,source_kind="report" if reported else r.get("source_kind","unknown"),metrics={} if reported else {k:v for k,v in (r.get("metrics") or {}).items() if k in {"hn_points","stack_question_score"} and type(v) is int},x_status_ids=sorted(ids),words=words,anchors=anchors,actions=actions,observations=[dict(platform=platform,provider=provider)])

    if reported:
        record["pointers"]=r.get("pointers",[])
        record["x_originals"]=[{"url":"https://x.com/"+actor+"/status/"+key,"access":"referenced"}
                               for key,actor in r.get("posts",{}).items()
                               if key in ids and isinstance(actor,str) and re.fullmatch(r"[a-zA-Z0-9_]{1,15}",actor)]
    elif r.get("release"):
        record["release"]=r["release"]
    return record

def relation(a,b):
    if set(a["x_status_ids"])&set(b["x_status_ids"]):return "SHARED_X_REFERENCE"
    if abs(a["published_at"]-b["published_at"])>48*HOUR:return None
    if not a["anchors"]&b["anchors"] or not a["actions"]&b["actions"]:return None
    intersection=a["words"]&b["words"]
    # Specific named entity and action required; broad crypto terms do not bind events.
    if len(intersection)>=3 and len(intersection)/max(1,len(a["words"]|b["words"]))>=.55:return "SIMILAR_TOPIC_UNVERIFIED"
    return None

def records(leads,reports,now):
    unique={}
    for source,reported in ((leads,False),(reports,True)):
        for row in source[:300]:
            r=make_record(row,now,reported)
            if not r:continue
            if r["url"] in unique:
                prev=unique[r["url"]]
                if r["observations"][0] not in prev["observations"]:prev["observations"].extend(r["observations"])
                for field in ("pointers","x_originals"):
                    for link in r.get(field,[]):
                        if link not in prev.setdefault(field,[]):prev[field].append(link)
                if "release" in r:prev["release"]=r["release"]
                prev["x_status_ids"]=sorted(set(prev["x_status_ids"])|set(r["x_status_ids"]))
                # Do not let a repost refresh the timestamp of a known URL.
                prev["published_at"]=min(prev["published_at"],r["published_at"])
                continue
            unique[r["url"]]=r
    return sorted(unique.values(),key=lambda r:(-r["published_at"],r["url"]))[:300]

def build_narratives(leads,reports,now):
    groups=[]
    for r in records(leads,reports,now):
        # Complete-link clustering: no transitive chain of weak matches.
        eligible=[]
        for i,g in enumerate(groups):
            links=[relation(r,m) for m in g]
            if all(links):eligible.append((sum(x=="SHARED_X_REFERENCE" for x in links),len(g),-i,i))
        if eligible:groups[max(eligible)[-1]].append(r)
        else:groups.append([r])
    result=[]
    for g in groups:
        hosts={r["host"] for r in g}
        platforms={o["platform"] for r in g for o in r["observations"]}
        ids=set.intersection(*(set(r["x_status_ids"]) for r in g))
        titles={r["title"].casefold() for r in g}
        latest=max(r["published_at"] for r in g)
        earliest=min(r["published_at"] for r in g)
        text=" ".join(r["title"] for r in g)
        section,author,reason=route(text,"release" if any(r["source_kind"]=="release" or "release" in r for r in g) else "search")
        niche=bool(RELEVANCE.search(text))
        # Source counts are discovery coverage, not independently verified evidence.
        # Rank a separate discovery score; never use it to bypass the X evidence gate.
        parts=dict(relevance=25 if niche else 15,recency=10 if now-latest<=24*HOUR else 5,source_spread=min(15,5*len(hosts)),topic_match=10 if len(g)>1 and ids else 5 if len(g)>1 else 0)
        clean=[{k:v for k,v in r.items() if k not in {"words","anchors","actions"}} for r in g]
        label="SHARED_X_REFERENCE" if len(g)>1 and ids else "SIMILAR_TOPIC_UNVERIFIED" if len(g)>1 else "SINGLE_LEAD"
        key="|".join(sorted(r["url"] for r in g))
        identity=hashlib.sha256(key.encode()).hexdigest()
        plan=assignment(author,identity,g[0]["title"])
        plan["shared_x_references"]=sorted(ids)
        plan["check_common_origin"]=bool(ids and len(g)>1) or len(titles)<len(g)
        result.append(dict(id=identity,assignment=plan,title=g[0]["title"],status="RESEARCH_ONLY",publication_allowed=False,event_at=None,match_basis=label,source_count=len(g),distinct_hosts=len(hosts),distinct_titles=len(titles),observed_platforms=sorted(platforms),independence_verified=False,attention_score=None,x_engagement=None,score_components=parts,discovery_score=sum(parts.values()),score_max=60,latest_publication_at=latest,earliest_publication_at=earliest,records_24h=sum(now-r["published_at"]<=24*HOUR for r in g),records_72h=len(g),suggested_section=section,suggested_author=author,reason=reason,unknowns=["Confirm that related titles describe the same event.","Check primary statements, chronology and independent corroboration.","Actual audience reach and cross-platform popularity are not established."],sources=clean))
    result.sort(key=lambda g:(-g["discovery_score"],-g["latest_publication_at"],g["id"]))
    return dict(generated_at=now,status="RESEARCH_ONLY",notice="Possible related topics, not verified event clusters. Publication dates are not event dates; source counts are not popularity.",narratives=result[:100])
