"""Editorial draft linter. Structural checks are not fact-checking or approval."""
import argparse
import datetime as dt
import json
import re
from pathlib import Path
from urllib.parse import urlsplit
if __package__:
    from .standards import inspect
    from .assignments import assignment, editing_notes
    from .authors import ACTIVE
    from .evidence import validate, day, url_key
    from .artwork import artwork_for
    from .sharing import valid_share_text
else:
    from standards import inspect
    from assignments import assignment, editing_notes
    from authors import ACTIVE
    from evidence import validate, day, url_key
    from artwork import artwork_for
    from sharing import valid_share_text

ROOT=Path(__file__).parent
KINDS={"VERIFIED FACT","ATTRIBUTED STATEMENT","ALLEGATION","EDITORIAL INTERPRETATION","UNKNOWN"}
FIELDS={"editorial","verdict","event_id","status","as_of","author_id","topic","headline","dek","angle","artwork_id","share_text","paragraphs"}
CLICKBAIT=re.compile(r"\b(?:you won't believe|shocking truth|guaranteed|100x guaranteed|must buy|breaking now|everyone is talking about)\b",re.I)
GENERIC=re.compile(r"\b(?:in the ever-evolving world|it remains to be seen|only time will tell|in today's fast-paced|at the end of the day)\b",re.I)
NUMBERS=re.compile(r"(?<![A-Za-z])\d[\d,.]*(?:%|x)?")
MANUAL=["Verify every factual claim against the original dated source, including figures and chronology.","Confirm paraphrases and quotations preserve the source meaning.","Confirm the headline and share copy do not overstate the evidence or urgency.","Check originality, comedic timing, recognizable author voice and the target of the joke.","Verify independence and right of reply where relevant; separate satire from facts.","Recheck time-sensitive claims immediately before publication."]
def read(path):
    return json.loads(path.read_text(encoding="utf-8"))
def text(v,lo=1,hi=3000):
    return isinstance(v,str) and lo<=len(v.strip())<=hi and not any(ord(c)<32 for c in v)
def outside_x(source):
    host=(urlsplit(source["url"]).hostname or "").lower().rstrip(".")
    return source["platform"]!="X" and not any(host==name or host.endswith("."+name) for name in ("x.com","twitter.com","t.co"))

def review(d,packs,as_of,history=()):
    errors=[];warnings=[];holds=[];matrix=[]
    def check(ok,msg):
        if not ok:errors.append(msg)
    if not isinstance(d,dict):
        return {"errors":["Draft must be an object"],"warnings":[],"publication_allowed":False}
    check(set(d)<=FIELDS,"Unsupported draft fields (approval/reviewer/publication metadata prohibited)")
    check(d.get("status")=="DRAFT","Draft must remain DRAFT")
    ident=d.get("event_id")
    p=packs.get(ident) if isinstance(ident,str) else None
    if not p:
        return {"errors":errors+["Unknown evidence pack"],"warnings":[],"publication_allowed":False}
    try:
        draft_day=day(d.get("as_of"))
        check(day(p["event_date"])<=draft_day<=as_of,"Draft chronology invalid")
    except (ValueError,TypeError):
        errors.append("Invalid draft date");draft_day=as_of
    author=d.get("author_id")
    check(isinstance(author,str) and author in ACTIVE and author==p["author_id"] and d.get("topic")==p["topic"],"Author and topic must match evidence pack")
    if not isinstance(author,str):author=None
    for field,lo,hi in (("headline",12,120),("dek",20,350),("angle",35,2000)):
        check(text(d.get(field),lo,hi),"Invalid "+field)
    try:artwork_for(d)
    except ValueError:errors.append("Unregistered artwork")
    check(valid_share_text(d.get("share_text","")),"Share text outside permitted budget or format")
    refs={url_key(s["url"]):s for s in p["sources"]}
    paragraphs=d.get("paragraphs")
    if not isinstance(paragraphs,list) or not 3<=len(paragraphs)<=20:
        errors.append("Three to twenty labelled paragraphs required");paragraphs=[]
    seen=set();kinds=set();total=0
    for i,para in enumerate(paragraphs,1):
        if not isinstance(para,dict) or set(para)-{"kind","text","sources"}:
            errors.append(f"Paragraph {i}: invalid fields");continue
        kind=para.get("kind");prose=para.get("text")
        if not isinstance(kind,str) or kind not in KINDS or not text(prose,25,2000):
            errors.append(f"Paragraph {i}: invalid label or text");continue
        total+=len(prose.split());kinds.add(kind)
        fingerprint=" ".join(prose.casefold().split())
        check(fingerprint not in seen,f"Paragraph {i}: duplicate prose");seen.add(fingerprint)
        raw=para.get("sources",[])
        if not isinstance(raw,list):
            errors.append(f"Paragraph {i}: source list required");raw=[]
        keys=[url_key(x) for x in raw]
        check(all(k in refs for k in keys) and len(set(keys))==len(keys),f"Paragraph {i}: unknown or repeated source")
        selected=[refs[k] for k in keys if k in refs]
        inspected=[s for s in selected if s["access"]=="inspected" and day(s["observed"])<=draft_day]
        check(all(day(s["observed"])<=draft_day for s in selected),f"Paragraph {i}: source observed after draft")
        if kind in {"VERIFIED FACT","ATTRIBUTED STATEMENT","ALLEGATION"}:
            check(bool(inspected),f"Paragraph {i}: factual or attributed text requires an inspected source")
        if kind=="VERIFIED FACT":
            primary=[s for s in inspected if s["kind"]=="primary" and outside_x(s)]
            check(bool(primary),f"Paragraph {i}: verified fact requires an inspected primary source outside X")
            if primary and all((as_of-day(s["observed"])).days>=3 for s in primary):
                holds.append(f"Paragraph {i}: recheck the dated primary source before release.")
        if len(inspected)>len({s["origin"] for s in inspected}):
            warnings.append(f"Paragraph {i}: several links share an origin. Track the first record.")
        if any(s["access"]!="inspected" for s in selected):
            holds.append(f"Paragraph {i}: remove uninspected citations or inspect them directly.")
        if kind=="ALLEGATION":errors.append(f"Paragraph {i}: route allegations to Rug Report review")
        if kind=="EDITORIAL INTERPRETATION" and NUMBERS.search(prose):
            warnings.append(f"Paragraph {i}: ensure numbers in satire cannot be mistaken for real metrics")
        if len(prose.split())>95:warnings.append(f"Paragraph {i}: long paragraph; consider splitting")
        if GENERIC.search(prose):warnings.append(f"Paragraph {i}: generic editorial filler")
        matrix.append({"paragraph":i,"kind":kind,"source_links":len(selected),"inspected_links":len(inspected),"declared_origin_groups":len({s["origin"] for s in inspected}),"numeric_tokens":NUMBERS.findall(prose),"manual_claim_check_required":True})
    check(bool(kinds&{"VERIFIED FACT","ATTRIBUTED STATEMENT"}),"Opening needs documented reporting")
    check("EDITORIAL INTERPRETATION" in kinds,"Separate satirical paragraph required")
    check("UNKNOWN" in kinds,"Explicit uncertainty paragraph required")
    if paragraphs and isinstance(paragraphs[0],dict):check(paragraphs[0].get("kind") in {"VERIFIED FACT","ATTRIBUTED STATEMENT"},"Lead with facts or attributed reporting, not satire")
    if paragraphs and isinstance(paragraphs[0],dict) and paragraphs[0].get("kind")=="ATTRIBUTED STATEMENT":
        holds.append("An attributed lead needs a verified opening fact before automatic release.")
    if not "VERIFIED FACT" in kinds:holds.append("No verified-fact paragraph yet: look for inspected primary evidence instead of relying on announcement coverage alone.")
    for field in ("headline","dek","share_text"):
        v=d.get(field,"")
        if isinstance(v,str) and CLICKBAIT.search(v):warnings.append(field+": misleading urgency or promotional wording; review")
    if total<180 or total>650:warnings.append("Review dispatch length (recommended 180–650 words; not a hard publication rule).")
    x_sources=[s for s in p["sources"] if s["platform"]=="X"]
    if not x_sources:
        warnings.append("No original X status identified. Not a publishing blocker with inspected primary evidence.")
    elif not any(s["access"]=="inspected" and day(s["observed"])<=draft_day for s in x_sources):
        warnings.append("Original X material remains referenced rather than directly inspected.")
    if (as_of-draft_day).days>=3:holds.append("Dated draft needs a fresh source check.")
    if p.get("follow_up_date") and day(p["follow_up_date"])<=as_of:
        notes=d.get("editorial",{})
        if not isinstance(notes,dict) or not text(notes.get("milestone_result"),25,600) or not any(
                s["url"]==notes.get("milestone_source") and s["access"]=="inspected" and s["kind"]=="primary"
                and outside_x(s) and day(s["observed"])==as_of for s in p["sources"]):
            holds.append("Proposed milestone is due; check outcome before using present-tense claims.")
    edits=editing_notes(d,history)
    warnings.extend(edits)
    preflight={"blockers":["Resolve structural errors first"]}
    if not errors:
        try:
            preflight=inspect(d,p,as_of,history,edits)
        except (ValueError,TypeError,AttributeError,KeyError,IndexError):
            preflight={"blockers":["Malformed editorial checks or source information"]}
    return {"preflight":preflight,"event_id":ident,"headline":d.get("headline"),"status":"NEEDS REVISION" if errors else "READY FOR FACT CHECK","errors":errors,"warnings":warnings,"holds":holds,"body_words":total,"reading_minutes":max(1,(total+219)//220),"paragraph_checks":matrix,"author_voice_check":ACTIVE.get(author,{}).get("voice"),"editing_notes":edits,"assignment":assignment(author,ident,p.get("headline","")),"manual_checklist":MANUAL,"publication_allowed":False,"quality_score":None}

def build_report(drafts,packs,as_of,archive=None):
    lookup={p["id"]:p for p in validate(packs,as_of)}
    if not isinstance(drafts,list) or len(drafts)>100:raise ValueError("Invalid draft list")
    if archive is None:
        ledger=ROOT/"approved.json"
        archive=read(ledger) if ledger.exists() else []
    history=list(archive)
    reports=[];seen=set()
    for d in drafts:
        r=review(d,lookup,as_of,history)
        if isinstance(d,dict) and not r["errors"]:history.append(d)
        ident=r.get("event_id")
        if ident in seen:r["errors"].append("Duplicate draft event");r["status"]="NEEDS REVISION"
        seen.add(ident);reports.append(r)
    queue=sorted((r for r in reports if "priority" in r.get("preflight",{})),
                 key=lambda r:-r["preflight"]["priority"]["floor"])
    return {"review_order":[r["event_id"] for r in queue],"as_of":as_of.isoformat(),"status":"RESEARCH_ONLY","notice":"Rule-based writing checks, not a fact-check, originality detector, satire score or approval.","drafts":reports}

if __name__=="__main__":
    p=argparse.ArgumentParser()
    p.add_argument("--drafts",type=Path,required=True)
    p.add_argument("--packs",type=Path,default=ROOT/"review"/"evidence-packs.json")
    p.add_argument("--as-of",type=day,default=dt.datetime.now(dt.timezone.utc).date())
    p.add_argument("--output",type=Path)
    p.add_argument("--strict",action="store_true",help="Fail on structural errors, not unresolved editorial holds")
    p.add_argument("--preflight",action="store_true",help="Require evidence, freshness, editorial and cross-review checks")
    args=p.parse_args()
    result=build_report(read(args.drafts),read(args.packs),args.as_of)
    data=json.dumps(result,indent=2,ensure_ascii=False)+"\n"
    if args.output:
        args.output.parent.mkdir(parents=True,exist_ok=True)
        temp=args.output.with_suffix(".tmp");temp.write_text(data,encoding="utf-8");temp.replace(args.output)
    else:print(data,end="")
    if args.preflight and (not result["drafts"] or any(r["errors"] or r["holds"] or r["preflight"]["blockers"] for r in result["drafts"])):
        raise SystemExit(1)
    if args.strict and any(r["errors"] for r in result["drafts"]):raise SystemExit(1)
