"""Private assignment notes. Never substitute search results for checked sources."""
import hashlib
import re
from urllib.parse import urlencode, urlsplit

if __package__:
    from .authors import ACTIVE
    from .multisource import canonical
else:
    from authors import ACTIVE
    from multisource import canonical

# Extract pointers from the existing feed payload. Never follow arbitrary links.
POINTERS = {
    "docs.solana.com": "documentation", "solana.com": "project",
    "pump.fun": "project", "docs.pyth.network": "documentation",
    "docs.walletconnect.com": "documentation", "docs.cloak.ag": "documentation",
    "help.dydx.trade": "documentation", "dydx.forum": "governance",
    "snapshot.box": "governance", "forum.solana.com": "governance",
    "solscan.io": "chain record", "explorer.solana.com": "chain record",
    "etherscan.io": "chain record", "basescan.org": "chain record",
    "dexscreener.com": "market snapshot", "github.com": "repository",
}
LINK = re.compile(r"""https://[^\s"'<>]+""", re.I)


def pointers(body):
    found = {}
    for raw in LINK.findall(body)[:150]:
        url = canonical(raw.rstrip(".,;:!)"))
        if not url:
            continue
        p = urlsplit(url)
        kind = POINTERS.get(p.hostname.removeprefix("www."))
        if kind and p.path != "/":
            found[url] = {"url": url, "type": kind, "access": "referenced"}
            if len(found) == 10:
                break
    return list(found.values())


def beat_queries(now):
    # One rotating query per active writer. No new endpoints or credential needs.
    slot = now // 10800
    return [p["queries"][slot % len(p["queries"])] for p in ACTIVE.values()]


STORY_CHECKS = (
    (r"\b(delisting|delist\w*|settlement|perps?)\b",
     "Which contracts settle on which venue, and what happens to outstanding orders?",
     "venue settlement notice"),
    (r"\b(vot\w*|proposal\w*|ballot|governance)\b",
     "Read the motion and the final tally separately. Which execution step remains?",
     "governance vote result"),
    (r"\b(fees?|rebates?|commission)\b",
     "Which tier pays what, from which date? Compare the prior and current fee tables.",
     "fee schedule effective date"),
    (r"\b(order ?book|liquidity|depth|slippage)\b",
     "Is this displayed size, a pool balance or a completed fill? Identify the timestamp for each.",
     "order execution market data"),
    (r"\b(wallet\w*|signing|permissions?|custody)\b",
     "Who prepares the request, who can sign, and where can consent be revoked?",
     "signing permissions documentation"),
    (r"\b(releas\w*|upgrade\w*|rollout|launch\w*)\b",
     "Find the release tag, activation record and affected network. Which one actually changed?",
     "release notes activation"),
)


def assignment(author, key, title):
    p = ACTIVE.get(author)
    if not p:
        return None
    n = int(hashlib.sha256(str(key).encode()).hexdigest()[:8], 16)
    focus, search = next(((question, query) for pattern, question, query in STORY_CHECKS
                          if re.search(pattern, title, re.I)), (p["question"], ""))
    terms = re.findall(r"[\w$.-]+", title)[:7]
    query = " ".join(terms)
    # Links for the editor to open, never counted as search hits.
    searches = []
    if query:
        follow = {"boss": "correction OR amended OR vote",
                  "wick": "liquidity OR volume OR settlement",
                  "byte": "changelog OR docs OR rollout"}[author]
        if search:
            follow = search
        for label, base, q in [
            ("Original on X", "https://x.com/search?", query + " filter:links"),
            ("Check the claim", "https://www.google.com/search?", query + " (" + follow + ")")
        ]:
            searches.append({"label": label, "url": base + urlencode({"q": q}),
                             "access": "manual-only"})
    return {"author_id": author, "column": p["column"], "question": p["question"],
            "story_check": focus, "checks": p["checks"], "voice": p["voice"],
            "suggested_form": p["forms"][n % len(p["forms"])],
            "searches": searches, "publication_allowed": False}


def words(text):
    return re.findall(r"\w+", text.casefold()) if isinstance(text, str) else []


def editorial_text(record):
    rows = record.get("paragraphs")
    if not isinstance(rows, list):
        return ""
    return " ".join(p["text"] for p in rows if isinstance(p, dict)
                    and p.get("kind") == "EDITORIAL INTERPRETATION"
                    and isinstance(p.get("text"), str))


def editing_notes(draft, history):
    """Return concrete revision prompts, never a style score or approval."""
    author = draft.get("author_id")
    if not isinstance(author, str) or author not in ACTIVE:
        return []
    p = ACTIVE[author]
    paras = [r for r in draft.get("paragraphs", []) if isinstance(r, dict)
             and isinstance(r.get("text"), str)] if isinstance(draft.get("paragraphs"), list) else []
    joke = editorial_text(draft)
    body = " ".join(r["text"] for r in paras)
    notes = []
    if " ".join(words(p["motto"])) in " ".join(words(body)):
        notes.append("Cut the house motto. Land this story on a detail only it owns.")
    if author == "boss":
        if sum(t.count("?") for t in (body, str(draft.get("headline", "")), str(draft.get("angle", "")))) != 1:
            notes.append("Ask one uncomfortable, answerable question about the claim.")
        if joke and not any(len(words(s)) <= 8 for s in re.split(r"[.!?]+", joke) if words(s)):
            notes.append("Try a short ruling. Which verb survives the evidence?")
    if author == "wick":
        if not re.search(r"\b(i|my|me|mine|myself)\b", joke, re.I):
            notes.append("Try making your own first read the butt of the joke.")
        if re.search(r"\b(because|caused|triggered|drove|sent prices)\b", body, re.I):
            notes.append("Check causation separately. A chart and a nearby post only establish sequence.")
    if author == "byte":
        before = []
        for para in paras:
            if para.get("kind") == "EDITORIAL INTERPRETATION":
                break
            before.append(para["text"])
        if not re.search(r"\b(only|cannot|limited|without|requires?|must|unless|until|except|not|still|fails?)\b|n['’]t\b",
                         " ".join(before), re.I):
            notes.append("Show the actual constraint before the analogy. Where does the action stop?")
    if draft.get("share_text") and words(draft.get("share_text")) == words(draft.get("headline")):
        notes.append("Give the share line a second angle instead of repeating the headline.")
    new = words(joke)
    if not new:
        return notes
    named = 0
    repeated = None
    for other in history:
        if not isinstance(other, dict):
            continue
        old = words(editorial_text(other))
        if other.get("author_id") == author and new[0] == author and old[:1] == new[:1]:
            named += 1
        if new == old or (len(new) >= 6 and new[:6] == old[:6]) or (
                len(new) >= 7 and new[-7:] == old[-7:]):
            repeated = other.get("slug") or other.get("event_id") or "another story"
    if named >= 2:
        notes.append(f"{named} earlier pieces also opened the joke with the writer's name. "
                     "Start inside the action, with the wrong verb or the detail the reader missed.")
    if repeated:
        notes.append(f"Rework the reused opening or punchline from {repeated}.")
    return notes
