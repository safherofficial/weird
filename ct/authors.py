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

def avatar(a, base=""):
    ident = a["id"]
    if ident not in {"boss", "wick", "byte"}:
        return f'<span class="cat-avatar signature" aria-hidden="true">{html.escape(a["name"])}</span>'
    return f'<img class="cat-avatar" src="{base}../assets/editorial/{ident}-portrait.webp" width="480" height="420" alt="" loading="lazy" decoding="async">'

def byline(a,base=""):
    p=author_for(a)
    e=html.escape
    return f'<a class="cat-byline" href="{base}#author-{p["id"]}">{avatar(p,base)}<span><strong>{e(p["name"])}</strong><small>{e(p["role"])}</small></span></a>'

def author_bio(a,base=""):
    p=author_for(a)
    e=html.escape
    return f'<aside class="cat-author-bio">{avatar(p,base)}<div><span class="eyebrow">ABOUT THE FICTIONAL AUTHOR</span><h2>{e(p["name"])} · {e(p["role"])}</h2><p>{e(p["bio"])}</p><a href="{base}#author-{p["id"]}">Meet the newsroom ↗</a></div></aside>'

def roster(articles):
    e=html.escape
    cards=[]
    for p in AUTHORS:
        stories=[a for a in articles if a["author_id"]==p["id"]][:3]
        links="".join(f'<li><a href="articles/{a["slug"]}/">{e(a["headline"])} ↗</a></li>' for a in stories)
        recent=f'<ul class="cat-stories">{links}</ul>' if links else '<p class="cat-no-stories">No published dispatches yet.</p>'
        cards.append(f'<article class="cat-profile" id="author-{p["id"]}">{avatar(p)}<div class="cat-profile-copy"><p class="cat-role">{e(p["role"])}</p><h3>{e(p["name"])}</h3><p class="cat-beat">{e(p["beat"])}</p><p>{e(p["bio"])}</p><blockquote>“{e(p["motto"])}”</blockquote><span class="cat-stories-label">LATEST DISPATCHES</span>{recent}</div></article>')
    return '<div class="cat-roster">'+"".join(cards)+'</div>'
