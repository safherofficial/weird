"""Original editorial illustration registry; never an evidence source."""
import html
import json
import re
from pathlib import Path
ROWS=json.loads(Path(__file__).with_name("artwork.json").read_text(encoding="utf-8"))
def validate_registry(rows):
    if not isinstance(rows,list): raise ValueError("Invalid artwork registry")
    result={}
    for row in rows:
        ident=row.get("id","")
        if not isinstance(ident,str) or not re.fullmatch(r"[a-z0-9][a-z0-9-]{2,79}",ident) or ident in result: raise ValueError("Invalid artwork ID")
        for field in ("alt","caption"):
            if not isinstance(row.get(field),str) or not 12<=len(row[field])<=500: raise ValueError("Artwork description required")
        result[ident]=row
    return result
ARTWORK=validate_registry(ROWS)
def artwork_for(article):
    ident=article.get("artwork_id")
    if ident is None: return None
    if not isinstance(ident,str) or ident not in ARTWORK: raise ValueError("Unknown editorial artwork")
    return ARTWORK[ident]
def image_html(article,base,eager=False):
    a=artwork_for(article)
    if a is None:return ""
    priority=' fetchpriority="high"' if eager else ""
    return f'<img class="editorial-art" src="{base}assets/artwork/{a["id"]}.svg" width="1200" height="630" alt="{html.escape(a["alt"],quote=True)}" loading="{"eager" if eager else "lazy"}" decoding="async"{priority}>'
