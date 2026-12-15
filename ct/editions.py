"""Public release metadata only. The checksum detects changes, not reviewer identity."""
import datetime as dt
import html
import json
from pathlib import Path

if __package__:
    from .standards import PUBLIC, REVIEW, digest, domain, metadata, words
else:
    from standards import PUBLIC, REVIEW, digest, domain, metadata, words

LEGACY = frozenset(json.loads(Path(__file__).with_name("legacy-releases.json").read_text()))
STATES = {"UPDATED", "CORRECTED", "DEVELOPING", "DISPUTED", "RESOLVED", "RETRACTED"}
NOTICE = {"section", "slug", "event_id", "published_at", "event_at", "reviewed_at", "approval", "reviewer", "updates"}


def checksum(article):
    m = {k: v for k, v in article["edition"].items() if k != "checksum"}
    return digest(dict(article, edition=m))


def validate_edition(a, published, primary, require):
    m = a.get("edition")
    if m is None and digest({k: v for k, v in a.items() if k != "updates"}) in LEGACY:
        return
    require(isinstance(m, dict) and set(m) == set(PUBLIC) | {"origins", "checked_by", "checksum"},
            "Missing or invalid edition. Run the private release check")
    require(m["checksum"] == checksum(a), "Final copy changed after review")
    require(a.get("author_id") in REVIEW and m["checked_by"] == REVIEW[a["author_id"]][0],
            "Wrong cross-review desk")
    issues = metadata(m, a["section"], published.astimezone(dt.timezone.utc).date())
    if issues:
        raise ValueError(issues[0])
    require(a.get("share_text") and words(a["headline"]) != words(a["share_text"]), "Duplicate share headline")
    require(all(s["access"] == "inspected" for s in a["sources"]), "Remove uninspected records")
    groups = m["origins"]
    require(isinstance(groups, list) and len(groups) == len(a["sources"]) and
            all(type(n) is int and 0 < n <= len(groups) for n in groups), "Invalid provenance groups")
    if a["section"] == "rug-report":
        origin = {s["url"]: n for s, n in zip(a["sources"], groups)}
        for p in a["paragraphs"]:
            if p["kind"] == "VERIFIED FACT":
                cited = primary.intersection(p["sources"])
                require(any(domain(u) != domain(v) and origin[u] != origin[v] for u in cited for v in cited),
                        "Rug Report needs separate domains and provenance per verified claim")


def timeline(a, published, now, timestamp, require):
    if "updates" not in a:
        return False
    rows = a["updates"]
    require(isinstance(rows, list) and bool(rows), "Empty update history")
    previous = published
    for i, u in enumerate(rows):
        require(isinstance(u, dict) and set(u) == {"status", "at", "reason", "change"}, "Invalid update fields")
        require(isinstance(u["status"], str) and u["status"] in STATES, "Unknown update status")
        stamp = timestamp(u["at"])
        require(previous < stamp <= now, "Invalid update order")
        previous = stamp
        for key in ("reason", "change"):
            value = u[key]
            require(isinstance(value, str) and value.isprintable() and 8 <= len(value.strip()) <= 500,
                    "Updates need public reasons and changes")
        if u["status"] == "RETRACTED":
            require(i == len(rows)-1 and set(a) == NOTICE and a["approval"] == "APPROVED",
                    "Withdrawal requires a manually approved notice without the original content")
            return True
    return False


def history_html(a):
    rows = a.get("updates")
    if not rows:
        return ""
    e = html.escape
    entries = "".join(f'<li><strong>{e(u["status"])}</strong> · <time datetime="{e(u["at"])}">{e(u["at"])}</time>'
                      f'<p>{e(u["reason"])}</p><p>{e(u["change"])}</p></li>' for u in rows)
    return '<section class="wire-chapter"><h2>Editorial history</h2><ol>' + entries + '</ol></section>'


def watch_html(a):
    m = a.get("edition")
    if not m:
        return ""
    date = " · " + html.escape(m["check_on"]) if m["check_on"] else ""
    return (f'<section class="wire-chapter"><h2>What to watch{date}</h2>'
            f'<p>{html.escape(m["watch_next"])}</p></section>')


def notice_html(a):
    body = f'<article id="{html.escape(a["slug"])}"><h2>Article withdrawn</h2>{history_html(a)}</article>'
    if a["section"] != "breaking-trenches":
        return body
    return ('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="robots" content="noindex">'
            '<meta name="viewport" content="width=device-width, initial-scale=1">'
            '<title>Article withdrawn | HISSWIRE</title><body><main>' + body +
            '<a href="../../">Back to Breaking Trenches</a></main></body></html>')
