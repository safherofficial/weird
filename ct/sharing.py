"""User-initiated X sharing. No account impersonation, tracking or automatic posting."""
import html
import re
from urllib.parse import urlencode

if __package__:
    from .brand import NAME
else:
    from brand import NAME

# Conservative Unicode budget: non-ASCII characters count as two.
# Reserve 23 characters for the shortened canonical URL and a separator.
BUDGET=255

def weight(s):
    return sum(1 if ord(ch)<128 else 2 for ch in s)

def normalized(s):
    return " ".join(s.split())

def valid_share_text(s):
    return isinstance(s,str) and 8<=len(normalized(s)) and weight(normalized(s))<=BUDGET and not re.search(r"https?://|www\.",s,re.I) and not any(ord(ch)<32 and ch not in "\r\n\t" for ch in s)

def fit(s):
    s=normalized(s)
    if weight(s)<=BUDGET: return s
    out=[]
    remaining=BUDGET-2
    for ch in s:
        n=weight(ch)
        if n>remaining: break
        out.append(ch);remaining-=n
    prefix="".join(out).rstrip()
    if " " in prefix: prefix=prefix.rsplit(" ",1)[0]
    return prefix+"…"

LEGACY_PUBLIC_BASE = "https://safherofficial.github.io/weird/"
PUBLIC_SHARE_BASE = "https://hisswire.xyz/"

def public_share_url(url):
    """Keep the original article path and anchors; replace only our legacy site base."""
    if url.startswith(LEGACY_PUBLIC_BASE):
        return PUBLIC_SHARE_BASE + url[len(LEGACY_PUBLIC_BASE):]
    return url

def intent(text,url):
    return "https://twitter.com/intent/tweet?"+urlencode({"text":text,"url":public_share_url(url)})

def copy_button(text,label):
    return f'<button type="button" class="control copy-control" data-copy="{html.escape(text,quote=True)}" hidden>{html.escape(label)}</button>'

def share_box(a,canonical,card_path):
    e=html.escape
    text=a.get("share_text",fit(a["headline"]))
    return f'<section class="share-box" id="share-tools" aria-labelledby="share-title"><span class="eyebrow">PASS IT ON</span><h2 id="share-title">Send it to the trenches.</h2><p class="share-preview">{e(normalized(text))}</p><div class="share-actions"><a class="control share-primary" href="{e(intent(normalized(text),canonical),quote=True)}" rel="noopener noreferrer">SHARE ON X ↗</a>{copy_button(public_share_url(canonical),"COPY LINK")}<a class="control" href="{card_path}" download>DOWNLOAD SOCIAL CARD ↓</a></div><p class="share-hint">The X composer opens with editable text. Nothing is posted automatically.</p><div class="share-feedback" role="status" aria-live="polite"></div></section>'

def verdict_tools(a,canonical):
    e=html.escape
    quote="“"+normalized(a["verdict"])+f"” — Boss, {NAME}"
    # Never silently truncate a quotation. Long verdicts are copyable instead.
    share=f'<a class="control" href="{e(intent(quote,canonical+"#chief-verdict"),quote=True)}" rel="noopener noreferrer">SHARE QUOTE ON X ↗</a>' if weight(quote)<=BUDGET else ""
    return f'<div class="share-actions">{share}{copy_button(quote+" "+public_share_url(canonical)+"#chief-verdict","COPY QUOTE")}</div><div class="share-feedback" role="status" aria-live="polite"></div>'
