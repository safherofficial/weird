"""Editorial checks on private evidence. The score only orders work."""
import datetime as dt
import hashlib
import json
import re
from urllib.parse import urlsplit

if __package__:
    from .assignments import FORMATS, REVIEW, words
    from .evidence import ID, day
else:
    from assignments import FORMATS, REVIEW, words
    from evidence import ID, day

WEIGHTS = dict(relevance=20, originality=15, evidence=20, impact=15,
               freshness=10, attention=10, satire=5, follow_up=5)
COPY = ("headline", "dek", "angle", "share_text", "paragraphs", "author_id", "topic", "artwork_id", "verdict")
PUBLIC = ("thread", "project", "chain", "format", "watch_next", "check_on", "follows")
SOCIAL = {"X", "Telegram", "Bluesky", "Reddit", "Hacker News"}
CHECKS = {"facts", "dates", "numbers", "quotes", "headline_and_share", "satire",
          "no_private_data", "no_accusations", "no_trading_advice", "desk_fit", "low_risk"}
SECTIONS = {
    "community": {"explainer", "fact-check", "retrospective", "anatomy", "debate", "promise-check"},
    "breaking-trenches": set(FORMATS),
    "rug-report": {"fact-check", "anatomy", "timeline", "dispatch", "promise-check"},
}


def digest(value):
    return hashlib.sha256(json.dumps(value, sort_keys=True, separators=(",", ":")).encode()).hexdigest()


def substantive(text, minimum=12):
    return isinstance(text, str) and minimum <= len(text.strip()) <= 600 and text.isprintable()


def domain(link):
    host = urlsplit(link).hostname.lower().rstrip(".")
    # Conservative grouping. A separate provenance check is still required.
    labels = host.split(".")
    if len(labels) < 2:
        return host
    count = 3 if len(labels[-1]) == 2 and labels[-2] in {"co", "org", "com", "gov", "net", "ac"} else 2
    return ".".join(labels[-count:])


def grade(source):
    if source["access"] != "inspected" or source.get("record") in {"rumour", "screenshot"}:
        return "D"
    if source["platform"] in SOCIAL or domain(source["url"]) in {"x.com", "twitter.com", "t.co"} or source["kind"] == "discussion":
        return "C"
    if source["kind"] != "primary":
        return "B" if source.get("independent") is True else "C"
    if source["platform"] == "on-chain" or (
            source["platform"] == "GitHub" and source.get("record") == "code") or source.get("record") == "vote":
        return "S"
    return "A" if source["platform"] in {"official documentation", "GitHub"} or source.get("record") in {"audit", "governance", "public-data"} else "C"


def priority(ratings, primary, age, attention=None):
    points = {}
    for key, limit in WEIGHTS.items():
        value = ratings.get(key)
        points[key] = value if type(value) is int and 0 <= value <= limit else None
    points["freshness"] = 10 if age == 0 else 7 if age <= 2 else 4 if age <= 7 else 0
    points["evidence"] = 20 if primary >= 2 else 15 if primary else 0
    points["attention"] = attention if type(attention) is int and 0 <= attention <= 10 else None
    floor = sum(v or 0 for v in points.values())
    ceiling = floor + sum(WEIGHTS[k] for k, v in points.items() if v is None)
    def tier(value):
        return next(label for bound, label in [(90, "FRONT PAGE"), (80, "PRIORITY"), (70, "ASSIGN"),
                                                (55, "WATCH"), (0, "ARCHIVE")] if value >= bound)
    return dict(points=points, floor=floor, ceiling=ceiling, tier=tier(floor), possible=tier(ceiling))


def metadata(m, section, date):
    problems = []
    for key in ("thread", "chain", "project"):
        if not isinstance(m.get(key), str) or not ID.fullmatch(m[key]):
            problems.append("Missing or invalid " + key)
    if not isinstance(m.get("format"), str) or m["format"] not in SECTIONS.get(section, set()):
        problems.append("Choose a format permitted on this desk")
    if not substantive(m.get("watch_next"), 22):
        problems.append("Name an observable next development")
    if m.get("check_on") is not None:
        if day(m["check_on"]) <= date:
            problems.append("Recheck a due milestone before release")
    if m.get("follows") is not None and (not isinstance(m["follows"], str) or not ID.fullmatch(m["follows"])):
        problems.append("Invalid predecessor")
    return problems


def receipt(draft, pack):
    # Exclude only the review itself. Editing the facts or sourcing invalidates it.
    notes = {k: v for k, v in draft.get("editorial", {}).items() if k != "cross_review"}
    return digest([pack, {k: v for k, v in draft.items() if k != "editorial"}, notes])


def inspect(d, pack, today, history, notes):
    m = d.get("editorial", {})
    section = m.get("section")
    issues = metadata(m, section, today)
    expected = REVIEW[d["author_id"]][0]
    review = m.get("cross_review", {})
    key = receipt(d, pack)
    if (review.get("by") != expected or review.get("receipt") != key or review.get("decision") != "PASS"
            or not substantive(review.get("challenge")) or not substantive(review.get("resolution"))):
        issues.append("Fresh cross-review required from " + expected)
    if any(m.get("checks", {}).get(k) is not True for k in CHECKS):
        issues.append("Incomplete final checks or risk requiring manual review")
    for field in ("contribution", "reader_impact", "alternative", "counter_query", "counter_result", "x_search"):
        if not substantive(m.get(field)):
            issues.append("Document " + field)
    if m.get("counter_status") not in {"NARROWED", "RESOLVED", "NO_CONFLICT_FOUND"}:
        issues.append("Unresolved counterevidence")
    sources = {s["url"]: s for s in pack["sources"]}
    grades = {u: grade(s) for u, s in sources.items()}
    check = sources.get(m.get("counter_source"))
    if not check or grades[check["url"]] not in ("S", "A", "B") or day(check["observed"]) != today:
        issues.append("Inspect a dated countercheck outside social media today")
    if m.get("counter_status") == "NO_CONFLICT_FOUND" and not substantive(m.get("counter_result"), 30):
        issues.append("Explain the limit of the countercheck")
    if section == "rug-report" and not substantive(m.get("independence"), 30):
        issues.append("Explain why the primary records are independent")
    # Tie factual clauses to exact spans. A blanket citation for several
    # sentences cannot silently cover an unreviewed factual sentence.
    origins = set()
    for i, para in enumerate(d["paragraphs"], 1):
        if para["kind"] not in {"VERIFIED FACT", "ATTRIBUTED STATEMENT"}:
            continue
        urls = para["sources"]
        if any(grades.get(u, "D") == "D" for u in urls):
            issues.append(f"Paragraph {i} needs exact inspected records, not screenshots or rumours")
        pins = m.get("proof", {}).get(str(i), {})
        if any(not substantive(pins.get(u)) for u in urls):
            issues.append(f"Locate the supporting passage or data for paragraph {i}")
        claims = m.get("claims", {}).get(str(i), [])
        if not isinstance(claims, list) or not claims or any(
                not isinstance(claim, dict) or not substantive(claim.get("text"), 3)
                or claim["text"] not in para["text"] or claim.get("url") not in urls
                or (para["kind"] == "VERIFIED FACT" and grades.get(claim["url"]) not in ("S", "A"))
                for claim in claims):
            issues.append(f"Map each claim to a suitable cited record in paragraph {i}")
        else:
            remaining = para["text"]
            for claim in sorted(claims, key=lambda x: -len(x["text"])):
                remaining = remaining.replace(claim["text"], "", 1)
            if words(remaining):
                issues.append(f"Unmapped factual text in paragraph {i}")
        primary = [u for u in urls if grades.get(u) in ("S", "A")]
        if para["kind"] == "VERIFIED FACT":
            origins.update(sources[u]["origin"] for u in primary)
            if not primary:
                issues.append(f"Paragraph {i} lacks a suitable primary record")
            if section == "rug-report" and not any(
                    domain(u) != domain(v) and sources[u]["origin"] != sources[v]["origin"]
                    for u in primary for v in primary):
                issues.append(f"Paragraph {i} needs independent primary records on distinct domains")
    if any(grades.get(u, "D") == "D" for para in d["paragraphs"] for u in para.get("sources", [])):
        issues.append("Uninspected citations cannot enter public copy")
    evidence_text = " ".join(p["text"] for p in d["paragraphs"]
                             if p["kind"] in {"VERIFIED FACT", "ATTRIBUTED STATEMENT"})
    def numbers(value):
        return set(re.findall(r"(?<!\w)[+-]?\d+(?:[.,]\d+)*(?:%|x)?", value))
    for field in ("headline", "dek", "share_text", "angle", "verdict"):
        if numbers(d.get(field, "")) - numbers(evidence_text):
            issues.append("Unmatched figure in " + field)
    if words(d["headline"]) == words(d["share_text"]):
        issues.append("Rewrite the repeated headline in share copy")
    issues.extend(n for n in notes if n.startswith(("Rework", "Cut the house")) or "writer's name" in n)
    lead = words(d["paragraphs"][0]["text"])
    for other in history:
        old = other.get("paragraphs", [])
        if any(lead == words(r.get("text")) for r in old if r.get("kind") == "VERIFIED FACT"):
            issues.append("Lead fact already covered. Identify a new development")
            break
    prior = [a for a in history if m.get("thread") and
             a.get("edition", a.get("editorial", {})).get("thread") == m["thread"]]
    if prior and not m.get("follows"):
        issues.append("Link the previous dispatch in this thread")
    if m.get("follows") and not any(a.get("slug") == m["follows"] for a in history):
        issues.append("Missing published predecessor")
    if not substantive(m.get("new_fact"), 25) or m["new_fact"] not in d["paragraphs"][0]["text"]:
        issues.append("Identify the exact new fact in the lead")
    audience = m.get("attention", {})
    observed = sources.get(audience.get("url"))
    measured = (observed and observed["access"] == "inspected" and day(observed["observed"]) == today
                and type(audience.get("count")) is int and audience["count"] >= 0
                and substantive(audience.get("metric"), 3) and substantive(audience.get("benchmark"))
                and audience.get("verified") is True)
    rank = priority(m.get("ratings", {}), len(origins), (today - day(pack["event_date"])).days,
                    audience.get("points") if measured else None)
    if any(v is None for k, v in rank["points"].items() if k != "attention"):
        issues.append("Complete the editorial ranking")
    if not all(rank["points"][k] for k in ("relevance", "originality", "impact")):
        issues.append("Relevance, originality and reader impact must each be established")
    return {"blockers": issues, "review_receipt": key, "grades": grades, "priority": rank}
