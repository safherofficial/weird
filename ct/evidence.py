"""Curated cross-source briefs. Explicit event grouping; no automatic approval."""
import argparse
import datetime as dt
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
if __package__:
    from .multisource import canonical
    from .assignments import assignment
    from .authors import BY_ID
else:
    from multisource import canonical
    from assignments import assignment
    from authors import BY_ID

WEIGHTS={"attention":25,"relevance":25,"evidence":20,"cross_platform":15,"freshness":10,"satire":5}
PLATFORMS={"X","Reddit","forum","official documentation","GitHub","news website","Telegram","Bluesky","Hacker News","on-chain"}
KINDS={"primary","secondary","discussion"}
ACCESS={"inspected","referenced","unavailable"}
ID=re.compile(r"[a-z0-9][a-z0-9-]{2,99}\Z")

def need(ok,msg):
    if not ok:raise ValueError(msg)

def text(value,maxlen=1000):
    return isinstance(value,str) and 1<=len(value.strip())<=maxlen and not any(ord(c)<32 for c in value)

def day(value):
    need(isinstance(value,str) and re.fullmatch(r"\d{4}-\d{2}-\d{2}",value),"Date must be YYYY-MM-DD")
    return dt.date.fromisoformat(value)

def url_key(value):
    url=canonical(value)
    if not url:return None
    p=urlsplit(url)
    if p.hostname in {"x.com","www.x.com","twitter.com","www.twitter.com"}:
        m=re.fullmatch(r"/[A-Za-z0-9_]{1,15}/status/(\d{15,20})/?",p.path)
        if m:return "x-status:"+m[1]
    return url

def validate(packs,as_of):
    need(isinstance(packs,list) and len(packs)<=100,"Invalid evidence pack list")
    ids=set(); result=[]
    for p in packs:
        need(isinstance(p,dict),"Invalid evidence pack")
        key=p.get("id","")
        need(isinstance(key,str) and ID.fullmatch(key) and key not in ids,"Duplicate or invalid event ID")
        ids.add(key)
        need(p.get("author_id") in BY_ID and p.get("topic") in BY_ID[p["author_id"]]["topics"],"Author/topic mismatch")
        need(text(p.get("headline"),200) and text(p.get("angle")),"Missing headline or angle")
        need(type(p.get("relevance")) is int and p["relevance"] in (0,15,25),"Invalid editorial relevance")
        event=day(p.get("event_date"))
        need(event<=as_of,"Future event cannot be reported as happened")
        if "follow_up_date" in p:need(day(p["follow_up_date"])>=event,"Invalid follow-up")
        unknown=p.get("unknowns")
        need(isinstance(unknown,list) and 1<=len(unknown)<=10 and all(text(x) for x in unknown),"Unknowns required")
        records=p.get("sources")
        need(isinstance(records,list) and 1<=len(records)<=20,"Source records required")
        keys=set()
        for s in records:
            need(isinstance(s,dict),"Invalid source record")
            url=url_key(s.get("url"))
            need(url and url not in keys,"Duplicate or invalid source URL")
            keys.add(url)
            need(s.get("platform") in PLATFORMS and s.get("kind") in KINDS and s.get("access") in ACCESS,"Invalid source classification")
            need(text(s.get("label"),200) and text(s.get("note")) and isinstance(s.get("origin"),str) and ID.fullmatch(s["origin"]),"Missing source provenance")
            need(day(s.get("date"))<=day(s.get("observed"))<=as_of,"Invalid source chronology")
            # Metrics are intentionally not accepted in this baseline. A score
            # requires a separately verified observation and calibration policy.
            need("metrics" not in s,"Unverified metrics are not supported")
        result.append(p)
    return result

def score(p,as_of):
    checked=[s for s in p["sources"] if s["access"]=="inspected"]
    primary=[s for s in checked if s["kind"]=="primary"]
    secondary=[s for s in checked if s["kind"]=="secondary"]
    groups={s["origin"] for s in checked}
    platforms={s["platform"] for s in checked}
    # Provenance groups are editorial declarations, not verified independence.
    evidence=20 if primary and secondary and len(groups)>=2 else 10 if primary or len(secondary)>=2 else 5 if checked else 0
    cross=15 if len(platforms)>=3 else 8 if len(platforms)==2 else 0
    age=(as_of-day(p["event_date"])).days
    newest=max((day(s["date"]) for s in checked),default=day(p["event_date"]))
    evidence_age=(as_of-newest).days
    freshness=10 if age<=1 else 5 if age<=3 else 0
    parts={"attention":None,"relevance":p["relevance"],"evidence":evidence,"cross_platform":cross,"freshness":freshness,"satire":None}
    known=sum(v for v in parts.values() if v is not None)
    missing=sum(WEIGHTS[k] for k,v in parts.items() if v is None)
    # A follow-up never resets the original event clock.
    return dict(**p,status="UNDER REVIEW",publication_allowed=False,score_components=parts,score_floor=known,score_ceiling=known+missing,score_coverage=100-missing,score_note="Partial editorial triage, not a virality or factual-certainty score. Unknown dimensions are not normalized.",event_age_days=age,evidence_age_days=evidence_age,window="RECENT_DATE" if age<=3 else "HISTORICAL_OR_FOLLOW_UP",inspected_sources=len(checked),inspected_platforms=sorted(platforms),declared_origin_groups=len(groups),independence_verified=False,direct_x_verified=any(s["platform"]=="X" and s["access"]=="inspected" for s in checked))

def build_brief(packs,as_of,automatic=None):
    ranked=[score(p,as_of) for p in validate(packs,as_of)]
    # Only exact canonical URLs can bind automatic leads to curated events.
    # No fuzzy text matching or inferred shared event from keyword similarity.
    for p in ranked:
        p["assignment"]=assignment(p["author_id"],p["id"],p["headline"])
        keys={url_key(s["url"]) for s in p["sources"]}
        p["matching_automatic_leads"]=[{"url":r["url"],"source_id":r["source_id"]} for r in (automatic or []) if url_key(r.get("url")) in keys]
    ranked.sort(key=lambda p:(-p["score_floor"],p["evidence_age_days"],p["id"]))
    return {"as_of":as_of.isoformat(),"status":"RESEARCH_ONLY","notice":"Curated briefs are not published or approved. Day-level dates are not exact 24/72-hour timestamps.","events":ranked}

if __name__=="__main__":
    parser=argparse.ArgumentParser(description="Validate and rank curated evidence packs; never publish")
    parser.add_argument("--input",type=Path,default=Path("ct/review/evidence-packs.json"))
    parser.add_argument("--as-of",type=day,default=dt.datetime.now(dt.timezone.utc).date())
    args=parser.parse_args()
    print(json.dumps(build_brief(json.loads(args.input.read_text()),args.as_of),indent=2,ensure_ascii=False))
