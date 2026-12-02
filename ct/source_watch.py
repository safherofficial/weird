"""Public Source Watch is generated from explicit, dated selections, not raw research."""
import argparse
import datetime as dt
import html
import json
import re
from pathlib import Path
if __package__:
    from .evidence import day, need, text, url_key, validate
    from .artwork import artwork_for, image_html
    from .authors import BY_ID
else:
    from evidence import day, need, text, url_key, validate
    from artwork import artwork_for, image_html
    from authors import BY_ID

ROOT=Path(__file__).parent
MARKER=re.compile(r"<!--WATCH-START-->[\s\S]*?<!--WATCH-END-->")
FIELDS={"event_id","title","summary","question","checked_on","artwork_id","sources"}
SENSITIVE=re.compile(r"\b(?:rug pull|fraud|scam|stolen|criminal|insider trading|money laundering|hacked|exploit)\b",re.I)

def load(path):
    return json.loads(path.read_text(encoding="utf-8"))

def select(rows,packs,as_of):
    lookup={p["id"]:p for p in validate(packs,as_of)}
    need(isinstance(rows,list) and len(rows)<=12,"Source Watch selection must be a list of at most 12 leads")
    seen=set()
    out=[]
    for r in rows:
        need(isinstance(r,dict) and set(r)<=FIELDS,"Unsupported public watch field")
        ident=r.get("event_id")
        need(isinstance(ident,str) and ident in lookup and ident not in seen,"Unknown or repeated watch event")
        seen.add(ident)
        p=lookup[ident]
        need(all(text(r.get(k),limit) for k,limit in (("title",180),("summary",550),("question",300))),"Invalid public watch copy")
        need(not SENSITIVE.search(" ".join(r[k] for k in ("title","summary","question"))),"Potential allegation belongs in separate editorial review")
        checked=day(r.get("checked_on"))
        event=day(p["event_date"])
        need(event<=checked<=as_of,"Invalid watch chronology")
        refs={url_key(s["url"]):s for s in p["sources"]}
        links=r.get("sources")
        need(isinstance(links,list) and 2<=len(links)<=6,"Select two to six source links")
        sources=[];keys=set()
        for item in links:
            need(isinstance(item,dict) and set(item)=={"url","label"} and text(item.get("label"),180),"Invalid public link")
            key=url_key(item.get("url"))
            need(key and key in refs and key not in keys,"Unknown or duplicate public link")
            keys.add(key);source=refs[key]
            need(source["access"]=="inspected" or (source["access"]=="referenced" and source["platform"]=="X"),"Source not suitable for public watch")
            need(day(source["observed"])<=checked,"Source observation newer than watch check")
            sources.append(dict(url=source["url"],label=item["label"],platform=source["platform"],access=source["access"],origin=source["origin"],observed=source["observed"]))
        inspected=[s for s in sources if s["access"]=="inspected"]
        need(inspected and max(day(s["observed"]) for s in inspected)==checked,"Last check must match an inspected selected source")
        # A repeat link is not a new verification or a new independent source.
        due=checked+dt.timedelta(days=3)
        follow=day(p["follow_up_date"]) if p.get("follow_up_date") else None
        if follow and follow>=checked:due=min(due,follow)
        artwork_for(r)
        out.append(dict(event_id=ident,title=r["title"],summary=r["summary"],question=r["question"],checked_on=checked.isoformat(),event_date=event.isoformat(),review_due=due.isoformat(),follow_up_date=follow.isoformat() if follow else None,topic=p["topic"],author_id=p["author_id"],artwork_id=r.get("artwork_id"),sources=sources,platforms=sorted({s["platform"] for s in inspected}),inspected=len(inspected),origin_groups=len({s["origin"] for s in inspected}),needs_refresh=as_of>=due))
    return sorted(out,key=lambda r:(r["checked_on"],r["event_date"],r["event_id"]),reverse=True)

def render(rows):
    e=html.escape
    if not rows:return '<div class="wire-empty"><h3>No curated source leads yet.</h3><p>Our research queue is not automatically published.</p></div>'
    cards=[]
    for r in rows:
        date=r["event_date"];checked=r["checked_on"];due=r["review_due"]
        label="RECHECK DUE" if r["needs_refresh"] else "DATED SNAPSHOT"
        image=image_html(r,"../")
        art=f'<figure class="wire-lead-illustration">{image}<figcaption>Editorial illustration · not evidence</figcaption></figure>' if image else ""
        links="".join(f'<li><a href="{e(s["url"],quote=True)}" rel="noopener noreferrer">{e(s["label"])} ↗</a><small>{e(s["platform"])} · {"inspected" if s["access"]=="inspected" else "referenced only"}</small></li>' for s in r["sources"])
        follow=f'<span>Proposed milestone <time datetime="{r["follow_up_date"]}">{r["follow_up_date"]}</time></span>' if r["follow_up_date"] else ""
        cat=BY_ID[r["author_id"]]["name"]
        platforms=", ".join(r["platforms"])
        cards.append(f'<article class="watch-card" id="watch-{e(r["event_id"])}" data-watch-due="{due}"><div class="wire-lead-meta">{e(r["topic"].upper())} · EVENT <time datetime="{date}">{date}</time></div><div class="watch-state" data-watch-state>{label}</div><h3>{e(r["title"])}</h3>{art}<p>{e(r["summary"])}</p><div class="watch-dates"><span>Sources checked <time datetime="{checked}">{checked}</time></span><span>Review due <time datetime="{due}">{due}</time></span>{follow}</div><p class="watch-refresh" data-watch-refresh{" hidden" if not r["needs_refresh"] else ""}>This snapshot needs a fresh check. Do not treat it as current status.</p><div class="watch-coverage"><span>{r["inspected"]} inspected links</span><span>{r["origin_groups"]} declared origin groups</span><span>Attention: unknown</span></div><p class="watch-platforms">Inspected platforms: {e(platforms)}. Repeated coverage is not independent confirmation.</p><p class="watch-question"><strong>Question for the desk:</strong> {e(r["question"])}</p><details class="watch-sources"><summary>SOURCE LINKS · {len(r["sources"])}</summary><ul>{links}</ul></details><div class="watch-reporter">Assigned to <a href="#author-{e(r["author_id"])}">{e(cat)}</a> · Research lead, not a published article.</div></article>')
    items = "".join(f'<a href="#watch-{e(r["event_id"])}"><time>{e(r["event_date"])}</time>{e(r["title"])}</a>' for r in rows)
    tape = '<nav class="wire-tape" aria-label="Dated source watch headlines">'+items+'</nav>'
    return tape+'<div class="watch-summary"><span>'+str(len(cards))+' CURATED LEADS</span><span>NO LIVE ENGAGEMENT DATA</span></div><div class="wire-leads">'+"".join(cards)+'</div>'

def queue(rows,narratives):
    """Match exact selected source links only. Discovery does not refresh checked_on."""
    need(isinstance(narratives,dict) and narratives.get("status")=="RESEARCH_ONLY","Invalid research queue")
    groups=narratives.get("narratives",[])
    need(isinstance(groups,list),"Invalid narrative list")
    selected={r["event_id"]:{url_key(s["url"]) for s in r["sources"]} for r in rows}
    updates=[];pending=[]
    for g in groups[:100]:
        if not isinstance(g,dict) or g.get("publication_allowed") is not False:continue
        keys={url_key(s.get("url")) for s in g.get("sources",[]) if isinstance(s,dict)}-{None}
        matched=sorted(ident for ident,links in selected.items() if keys&links)
        record={"narrative_id":g["id"],"title":g["title"],"match_basis":g["match_basis"],"latest_publication_at":g["latest_publication_at"],"discovery_score":g["discovery_score"],"watch_events":matched,"status":"REVIEW_REQUIRED","publication_allowed":False}
        (updates if matched else pending).append(record)
    return dict(status="RESEARCH_ONLY",generated_at=narratives.get("generated_at"),notice="Review suggestions only. Exact URL matches do not establish updated facts. Edit the public selection after inspecting the sources.",matched=updates,pending=pending[:20])

def write_page(page,rows):
    content=page.read_text(encoding="utf-8")
    need(len(MARKER.findall(content))==1,"Missing or duplicate Source Watch marker")
    updated=MARKER.sub(lambda _:"<!--WATCH-START-->"+render(rows)+"<!--WATCH-END-->",content)
    temp=page.with_suffix(".watch.tmp")
    temp.write_text(updated,encoding="utf-8")
    temp.replace(page)

if __name__=="__main__":
    p=argparse.ArgumentParser(description="Generate public dated source watch or internal review suggestions")
    p.add_argument("--selection",type=Path,default=ROOT/"source-watch.json")
    p.add_argument("--packs",type=Path,default=ROOT/"review"/"evidence-packs.json")
    p.add_argument("--as-of",type=day,default=dt.datetime.now(dt.timezone.utc).date())
    dest=p.add_mutually_exclusive_group(required=True)
    dest.add_argument("--page",type=Path)
    dest.add_argument("--queue",type=Path)
    p.add_argument("--output",type=Path)
    args=p.parse_args()
    rows=select(load(args.selection),load(args.packs),args.as_of)
    if args.page:write_page(args.page,rows)
    else:
        need(args.output is not None,"Queue requires --output")
        value=queue(rows,load(args.queue))
        args.output.parent.mkdir(parents=True,exist_ok=True)
        temp=args.output.with_suffix(".tmp")
        temp.write_text(json.dumps(value,indent=2,ensure_ascii=False)+"\n",encoding="utf-8");temp.replace(args.output)
    print("Source Watch curated leads:",len(rows))
