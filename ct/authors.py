"""Canonical fictional editorial personas. Never used as evidence or human reviewers."""
import html
import json
import re
from pathlib import Path

AUTHORS = json.loads(Path(__file__).with_name("authors.json").read_text(encoding="utf-8"))
TOPICS = ("Launchpads", "Market culture", "Memecoins", "Platform updates", "Timeline culture", "Solana")
def validate_registry(rows):
    if not isinstance(rows,list) or len(rows)!=4:
        raise ValueError("Four editorial personas required")
    ids=set();names=set()
    for a in rows:
        if not isinstance(a,dict) or not re.fullmatch(r"[a-z][a-z0-9-]{1,39}",a.get("id","")) or a["id"] in ids:
            raise ValueError("Invalid or duplicate persona id")
        ids.add(a["id"])
        for key in ("name","role","beat","bio","voice","motto"):
            if not isinstance(a.get(key),str) or not a[key].strip() or len(a[key])>700:
                raise ValueError("Invalid persona field "+key)
        if a["name"] in names: raise ValueError("Duplicate persona name")
        names.add(a["name"])
        if any(not isinstance(a.get(k),str) or not re.fullmatch(r"#[a-fA-F0-9]{6}",a[k]) for k in ("fur","background")):
            raise ValueError("Invalid portrait colors")
        if a.get("accessory") not in ("tie","cap","glasses","headphones"):
            raise ValueError("Invalid portrait accessory")
        if not isinstance(a.get("topics"),list) or not a["topics"] or any(t not in TOPICS for t in a["topics"]):
            raise ValueError("Invalid persona topics")
    if ids!={"boss","wick","byte","cope"}: raise ValueError("Canonical staff missing")
    return {a["id"]:a for a in rows}

BY_ID=validate_registry(AUTHORS)

def author_for(a):
    ident=a.get("author_id")
    if not isinstance(ident,str) or ident not in BY_ID: raise ValueError("Registered fictional author required")
    author=BY_ID[ident]
    if a.get("byline")!=author["name"]: raise ValueError("Byline must match canonical author")
    if a.get("topic") not in author["topics"]: raise ValueError("Topic outside author's beat")
    if a.get("reviewer","").strip().casefold() in {r["name"].casefold() for r in AUTHORS}:
        raise ValueError("A fictional persona cannot approve an article")
    return author

def avatar(a):
    # All geometry is local; values come only from the validated registry.
    f=a["fur"]; bg=a["background"]
    face='<circle cx="63" cy="54" r="4" fill="#191919"/><circle cx="97" cy="54" r="4" fill="#191919"/>'
    if a["accessory"]=="tie":
        face='<rect x="47" y="46" width="28" height="17" rx="5" fill="#141414"/><rect x="85" y="46" width="28" height="17" rx="5" fill="#141414"/><path d="M75 51H85" stroke="#141414" stroke-width="4"/><path d="M75 82H85L88 96L80 104L72 96Z" fill="#d74e4f"/>'
    elif a["accessory"]=="glasses":
        face='<circle cx="63" cy="55" r="13" fill="#a2c6e7" fill-opacity=".3" stroke="#252437" stroke-width="4"/><circle cx="97" cy="55" r="13" fill="#a2c6e7" fill-opacity=".3" stroke="#252437" stroke-width="4"/><path d="M76 55H84" stroke="#252437" stroke-width="3"/>'+face
    elif a["accessory"]=="cap":
        face+='<path d="M45 40Q52 11 92 19L110 42Z" fill="#384335"/><path d="M58 42L119 42" stroke="#263125" stroke-width="7" stroke-linecap="round"/>'
    else:
        face+='<path d="M39 54Q40 17 80 17Q120 17 121 54" fill="none" stroke="#cf739a" stroke-width="7"/><rect x="31" y="50" width="13" height="28" rx="5" fill="#cf739a"/><rect x="116" y="50" width="13" height="28" rx="5" fill="#cf739a"/>'
    return f'<svg class="cat-avatar" viewBox="0 0 160 110" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" focusable="false"><rect width="160" height="110" rx="8" fill="{bg}"/><path d="M118 86Q146 80 140 53" fill="none" stroke="{f}" stroke-width="10" stroke-linecap="round"/><circle cx="140" cy="51" r="8" fill="{f}"/><path d="M41 49V13L68 32H92L119 13V49" fill="{f}" stroke="#141414" stroke-width="2"/><path d="M48 22V39L61 33ZM112 22V39L99 33Z" fill="#c76468"/><ellipse cx="80" cy="66" rx="43" ry="38" fill="{f}" stroke="#141414" stroke-width="2"/>{face}<path d="M76 69H84L80 73Z" fill="#262323"/><path d="M80 73Q76 80 72 76M80 73Q84 80 88 76" fill="none" stroke="#262323" stroke-width="1.7" stroke-linecap="round"/></svg>'

def byline(a,base=""):
    p=author_for(a)
    e=html.escape
    return f'<a class="cat-byline" href="{base}#author-{p["id"]}">{avatar(p)}<span><strong>{e(p["name"])}</strong><small>{e(p["role"])}</small></span></a>'

def author_bio(a,base=""):
    p=author_for(a)
    e=html.escape
    return f'<aside class="cat-author-bio">{avatar(p)}<div><span class="eyebrow">ABOUT THE FICTIONAL AUTHOR</span><h2>{e(p["name"])} · {e(p["role"])}</h2><p>{e(p["bio"])}</p><a href="{base}#author-{p["id"]}">Meet the newsroom ↗</a></div></aside>'

def roster(articles):
    e=html.escape
    cards=[]
    for p in AUTHORS:
        stories=[a for a in articles if a["author_id"]==p["id"]][:3]
        links="".join(f'<li><a href="articles/{a["slug"]}/">{e(a["headline"])} ↗</a></li>' for a in stories)
        recent=f'<ul class="cat-stories">{links}</ul>' if links else '<p class="cat-no-stories">No published dispatches yet.</p>'
        cards.append(f'<article class="cat-profile" id="author-{p["id"]}">{avatar(p)}<div class="cat-profile-copy"><p class="cat-role">{e(p["role"])}</p><h3>{e(p["name"])}</h3><p class="cat-beat">{e(p["beat"])}</p><p>{e(p["bio"])}</p><blockquote>“{e(p["motto"])}”</blockquote><span class="cat-stories-label">LATEST DISPATCHES</span>{recent}</div></article>')
    return '<div class="cat-roster">'+"".join(cards)+'</div>'
