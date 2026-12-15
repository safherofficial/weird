"""Static, approved-only Breaking Trenches archive."""
import html
import datetime as dt
if __package__:
    from .brand import NAME, POSITIONING, SUBTITLE
    from .authors import AUTHORS, TOPICS
else:
    from brand import NAME, POSITIONING, SUBTITLE
    from authors import AUTHORS, TOPICS

def archive_date(a):
    return dt.datetime.fromisoformat(a["published_at"].replace("Z","+00:00")).astimezone(dt.timezone.utc).date().isoformat()

def render_archive(articles,site):
    e=html.escape
    def options(values):
        return "".join(f'<option value="{e(value,quote=True)}">{e(label)}</option>' for value,label in values)
    authors=options((a["id"],a["name"]) for a in AUTHORS)
    topics=options((t,t) for t in TOPICS)
    months=options((m,dt.date.fromisoformat(m+"-01").strftime("%B %Y")) for m in sorted({archive_date(a)[:7] for a in articles},reverse=True))
    cards=[]
    for a in articles:
        date=archive_date(a)
        # Search is intentionally limited to the public headline, dek and metadata.
        status=f'<span>{e(a["updates"][-1]["status"])}</span>' if a.get("updates") else ""
        cards.append(f'<article class="archive-item" data-author="{e(a["author_id"],quote=True)}" data-topic="{e(a["topic"],quote=True)}" data-date="{date}" data-time="{e(a["published_at"],quote=True)}"><div class="archive-item-meta"><span>{e(a["topic"])}</span><time datetime="{e(a["published_at"],quote=True)}">{date}</time>{status}</div><h2><a href="../articles/{e(a["slug"])}/">{e(a["headline"])}</a></h2><p>{e(a["dek"])}</p><div class="archive-item-footer"><a href="../#author-{e(a["author_id"])}">{e(a["byline"])}</a><a href="../articles/{e(a["slug"])}/">READ DISPATCH ↗</a></div></article>')
    count=len(cards)
    summary=f"{count} published dispatch"+("es" if count!=1 else "")
    empty='<div class="archive-empty"><h2>No approved articles yet.</h2><p>The archive will fill when stories clear editorial review. Research leads are not published articles.</p><a href="../#source-watch">Explore Source Watch ↗</a></div>' if not cards else ""
    robots = '' if count else '<meta name="robots" content="noindex">'
    description = ("Browse HISSWIRE’s Breaking Trenches dispatches by topic, reporter and date." if count
                   else "The HISSWIRE dispatch archive opens with the first published Breaking Trenches story.")
    controls=f'''<form id="archive-filters" class="archive-filters" hidden role="search" aria-label="Filter published dispatches"><label class="archive-query">Search headlines and summaries<input type="search" name="q" maxlength="160" placeholder="e.g. Solana, launchpads" autocomplete="off"></label><label>Topic<select name="topic"><option value="">All topics</option>{topics}</select></label><label>Reporter<select name="author"><option value="">All reporters</option>{authors}</select></label><label>Publication month (UTC)<select name="month"><option value="">All dates</option>{months}</select></label><label>Sort<select name="sort"><option value="newest">Newest first</option><option value="oldest">Oldest first</option></select></label><button class="control" type="reset">RESET FILTERS</button></form>''' if cards else ""
    nav="".join(f'<a href="../../{slug}/"'+(' aria-current="true"' if slug=="breaking-trenches" else '')+f'>{label}</a>' for slug,label in (("breaking-trenches","Breaking Trenches"),("rug-report","Rug Report"),("community","Community"),("manifest","Manifest")))
    return f'''<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><meta name="theme-color" content="#090b09">{robots}<title>Dispatch Archive — Breaking Trenches | {NAME}</title><meta name="application-name" content="{NAME}"><meta name="description" content="{description}"><link rel="canonical" href="{site}breaking-trenches/archive/"><link rel="icon" href="../../assets/favicon.svg" type="image/svg+xml"><link rel="stylesheet" href="../../assets/gazette-desks.css"><script defer src="../../assets/archive.js"></script><meta property="og:title" content="Dispatch Archive — {NAME}"><meta property="og:type" content="website"><meta property="og:url" content="{site}breaking-trenches/archive/"><meta property="og:image" content="{site}assets/social/desk.png"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="Dispatch Archive — {NAME}"><meta name="twitter:image" content="{site}assets/social/desk.png"><meta property="og:image:alt" content="Breaking Trenches with Byte — {NAME} editorial card"><meta name="twitter:image:alt" content="Breaking Trenches with Byte — {NAME} editorial card"><meta property="og:site_name" content="{NAME}"><meta property="og:description" content="{description}"><meta name="twitter:description" content="{description}"></head><body data-desk="wire" class="wire-reader"><a class="skip" href="#archive-start">Skip to archive</a><div class="topline"><div class="shell"><span>{NAME} / {POSITIONING}</span><span>DESK 01 / ARCHIVE</span></div></div><header class="site-header shell"><a class="brand" href="../../"><span class="mark">H.</span><span class="brand-copy"><strong>{NAME}</strong><small>{SUBTITLE}<br>{POSITIONING}</small></span></a><div class="header-actions"><a class="control" href="../">← DESK</a><a class="control" href="../../">← HQ</a></div></header><main class="shell" id="archive-start"><nav class="wire-breadcrumb" aria-label="Breadcrumb"><a href="../../">Newsroom</a> / <a href="../">Breaking Trenches</a> / <span aria-current="page">Archive</span></nav><section class="archive-masthead"><p class="eyebrow">THE RECORD / DESK 01</p><h1>THE<br>ARCHIVE<span>.</span></h1><p>Yesterday's chaos. Today's receipts. Every published dispatch, in one place.</p></section>{controls}<div class="archive-summary"><p id="archive-count" role="status" aria-live="polite">{summary}</p><span>APPROVED STORIES ONLY</span></div><div id="archive-results" class="archive-results">{"".join(cards)}</div>{empty}<div id="archive-no-results" class="archive-empty" hidden><h2>No matching dispatches.</h2><p>Try a different search or reset your filters.</p><button class="control" type="button" id="archive-clear">CLEAR FILTERS</button></div><nav id="archive-pagination" class="archive-pagination" aria-label="Archive pages" hidden><button type="button" class="control" id="archive-prev">← PREVIOUS</button><span id="archive-page" aria-live="polite"></span><button type="button" class="control" id="archive-next">NEXT →</button></nav><footer class="footer"><h2>EXPLORE THE NEWSROOM / 04 DESKS</h2><nav aria-label="Other departments">{nav}</nav><div class="footer-bottom"><a href="../../privacy/">Privacy</a><a href="../../terms/">Editorial notice</a><a href="../">RETURN TO BREAKING TRENCHES ↗</a></div></footer></main></body></html>'''
