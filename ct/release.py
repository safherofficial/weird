"""Check one final candidate locally. No network, ledger mutation or scheduling."""
import argparse
import datetime as dt
import json
from pathlib import Path

from .editions import checksum
from .publish import AUTO_REVIEWER, require, timestamp, validate
from .quality import ROOT, build_report, read
from .standards import COPY, PUBLIC, grade


def prepare(draft, pack, candidate, archive, now):
    today = now.astimezone(dt.timezone.utc).date()
    previous = next((a for a in archive if (a["section"], a["slug"]) ==
                     (candidate.get("section"), candidate.get("slug"))), None)
    if previous:
        before = previous.get("updates", [])
        after = candidate.get("updates", [])
        require(len(after) > len(before) and after[:len(before)] == before and
                all(previous[k] == candidate.get(k) for k in ("event_id", "published_at", "event_at")),
                "Preserve the publication, event and prior update history")
        require(not before or before[-1]["status"] != "RETRACTED", "Cannot republish a withdrawn record")
        archive = [a for a in archive if a is not previous]
    report = build_report([draft], [pack], today, archive)["drafts"][0]
    problems = report["errors"] or report["holds"] or report["preflight"]["blockers"]
    require(not problems, "Publication held: " + " / ".join(problems))
    m = draft["editorial"]
    require(candidate.get("approval") == "AUTO_APPROVED" and candidate.get("reviewer") == AUTO_REVIEWER,
            "An existing editorial release decision is required")
    require("edition" not in candidate and all(candidate.get(k) == draft.get(k) for k in COPY),
            "Copy changed after cross-review")
    require(all(candidate.get(k) == m.get(k) for k in ("section", "case_status", "right_of_reply", "updates")),
            "Desk or case history changed after cross-review")
    def utc_day(value):
        return timestamp(value).astimezone(dt.timezone.utc).date().isoformat()
    require(utc_day(candidate["event_at"]) == pack["event_date"] and
            utc_day(candidate["reviewed_at"]) == draft["as_of"] == today.isoformat(),
            "Check the actual event date and review day")
    require(timestamp(candidate["event_at"]) <= timestamp(candidate["reviewed_at"]),
            "Review cannot precede the event")
    records = {s["url"]: s for s in pack["sources"]}
    groups = {}
    origins = []
    cited = {url for para in draft["paragraphs"] for url in para.get("sources", [])}
    require({s["url"] for s in candidate["sources"]} == cited, "Use only the exact cited records")
    for s in candidate["sources"]:
        original = records[s["url"]]
        expected = "primary" if grade(original) in {"A", "S"} else "secondary"
        require(s["kind"] == expected and s["access"] == original["access"] == "inspected" and
                s["label"] == original["label"] and utc_day(s["observed_at"]) == original["observed"],
                "Source inspection, label, date or classification changed")
        origins.append(groups.setdefault(original["origin"], len(groups)+1))
    edition = {k: m.get(k) for k in PUBLIC}
    edition.update(checked_by=m["cross_review"]["by"], origins=origins)
    final = dict(candidate, edition=edition)
    edition["checksum"] = checksum(final)
    validate([*archive, final], now)
    return final


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    for name in ("draft", "pack", "candidate"):
        parser.add_argument("--"+name, type=Path, required=True)
    args = parser.parse_args()
    output = Path(".ct-cache/ready.json")
    output.parent.mkdir(exist_ok=True)
    if output.exists():
        raise SystemExit("Move or discard the previous private ready.json before preparing another record")
    result = prepare(read(args.draft), read(args.pack), read(args.candidate), read(ROOT/"approved.json"),
                     dt.datetime.now(dt.timezone.utc))
    with output.open("x", encoding="utf-8") as file:
        json.dump(result, file, indent=2, ensure_ascii=False)
        file.write("\n")
    print("Preflight passed. One local record prepared. No publication or post sent.")
