"""Read-only newsroom memory and counter-search. Only public records seed queries."""
import datetime as dt
import json
import re
from collections import Counter, defaultdict
from pathlib import Path
from urllib.parse import urlencode, urlsplit

if __package__:
    from .assignments import editorial_text, words
    from .multisource import canonical, row
else:
    from assignments import editorial_text, words
    from multisource import canonical, row

ROOT = Path(__file__).parent
TERMS = re.compile(r"\b(?:metaplex|pump\.fun|dydx|arbitrum|polygon|ethereum|bitcoin|solana|memecoins?|nfts?|stablecoins?|blockchain)\b", re.I)


def challenge(groups, fetch, now, expired):
    """At most one query per desk. Absence of a hit never resolves a challenge."""
    used = set()
    for group in groups:
        author = group["suggested_author"]
        match = TERMS.search(group["title"])
        if not match or author in used or len(used) >= 3 or expired():
            continue
        used.add(author)
        keyword = {"wick": "correction", "boss": "delayed", "byte": "rollback"}[author]
        query = match[0].lower() + " " + keyword
        url = "https://hn.algolia.com/api/v1/search_by_date?" + urlencode(
            {"query": query, "tags": "story", "hitsPerPage": 15})
        data = fetch(url, 10800)
        hits = data.get("hits") if isinstance(data, dict) else None
        check = {"query": query, "status": "UNAVAILABLE", "leads": [], "review_required": True}
        if isinstance(hits, list):
            source = {"kind": "search", "id": "hn-countersearch", "platform": "Hacker News"}
            for hit in hits[:15]:
                result = row(source, hit, now)
                if result and keyword in result["title"].lower() and match[0].lower() in result["title"].lower():
                    check["leads"].append(result)
            check["status"] = "LEADS_ONLY" if check["leads"] else "NO_MATCH"
        group["assignment"]["countersearch"] = check


def record_links(item):
    return {link for source in item.get("sources", [])
            if (link := canonical(source.get("url"))) and urlsplit(link).path.strip("/")}


def withdrawn(item):
    return bool(item.get("updates")) and item["updates"][-1]["status"] == "RETRACTED"


def memory(articles, packs, today, groups=()):
    live = [a for a in articles if not withdrawn(a)]
    related = defaultdict(list)
    threads = defaultdict(list)
    by_subject = defaultdict(list)
    checks = {}
    for a in sorted(live, key=lambda a: dt.datetime.fromisoformat(a["published_at"])):
        meta = a.get("edition", {})
        for link in record_links(a):
            related[link].append(a["slug"])
        if meta:
            key = meta["thread"]
            threads[key].append(a["slug"])
            by_subject[meta["chain"] + "/" + meta["project"]].append(a["slug"])
            checks[key] = (meta.get("check_on"), meta["watch_next"], a["slug"])
            if a.get("updates") and a["updates"][-1]["status"] == "RESOLVED":
                checks.pop(key, None)
    def matches(item):
        return sorted({slug for link in record_links(item) for slug in related[link]})
    for g in groups:
        pointers = [p for source in g["sources"] for p in source.get("pointers", [])]
        g["possible_predecessors"] = matches({"sources": g["sources"] + pointers})
    follow = []
    for p in packs:
        if p.get("follow_up_date") and p["id"] not in threads:
            checks[p["id"]] = (p["follow_up_date"], p["unknowns"][0], None)
            threads[p["id"]] = matches(p)
    for key, (date, question, slug) in checks.items():
        if date:
            follow.append(dict(thread=key, check_on=date, question=question, latest=slug,
                               status="DUE" if date <= today.isoformat() else "SCHEDULED"))
    return {"as_of": today.isoformat(), "threads": dict(threads), "subjects": dict(by_subject),
            "shared_records": {k: v for k, v in related.items() if len(v) > 1},
            "follow_up": sorted(follow, key=lambda r: r["check_on"]),
            "notice": "Shared links are leads only. Verify each promise against a dated outcome.",
            "metrics": metrics(articles), "publication_allowed": False}


def metrics(articles):
    active = [a for a in articles if not withdrawn(a)]
    def direct_x(a):
        return any((urlsplit(s["url"]).hostname or "").lower().split(".")[-2:] in
                   (["x", "com"], ["twitter", "com"]) and "/status/" in s["url"] for s in a["sources"])
    named = Counter(a["author_id"] for a in active if a.get("author_id")
                    and words(editorial_text(a))[:1] == [a["author_id"]])
    return {"records": len(articles), "active": len(active),
            "byline": dict(Counter(a["byline"] for a in active)),
            "format": dict(Counter(a.get("edition", {}).get("format", "unclassified") for a in active)),
            "updates": dict(Counter(u["status"] for a in articles for u in a.get("updates", []))),
            "named_joke_openers": dict(named),
            "repeated_share_headlines": sum(words(a.get("share_text")) == words(a["headline"]) for a in active),
            "coincident_times": sum(a["event_at"] == a["published_at"] and
                                    all(s["observed_at"] == a["event_at"] for s in a["sources"]) for a in active),
            "direct_x_stories": sum(map(direct_x, active)),
            "explicit_follow_ups": sum(bool(a.get("edition", {}).get("follows")) for a in active),
            "audience": None}


if __name__ == "__main__":
    def read(name):
        return json.loads((ROOT / name).read_text(encoding="utf-8"))
    report = memory(read("approved.json"), read("review/evidence-packs.json"), dt.datetime.now(dt.timezone.utc).date())
    print(json.dumps(report, indent=2, ensure_ascii=False))
