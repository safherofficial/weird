# HISSWIRE — Editorial Quality Engine

## Editorial contract

News first, satire second. A headline should tell a reader what changed, while the punchline exposes a recognizable contradiction. The headline, deck and share text must never claim a launch happened when it was merely scheduled, suggest an allegation is proven, or confuse source coverage with virality. No article approval is inferred from lint results.

## Dispatch shape

1. Specific entity + actual change + sharp contradiction in the headline.
2. A plain-English deck that anchors the fact and the date when needed.
3. A sourced opening paragraph. Use "attributed statement" when a primary announcement has not been inspected.
4. Explain the mechanism and limitations without copying a press release.
5. The satirical beat: a short, clearly fictional newsroom moment or original observation.
6. Explain what matters and what remains unknown.
7. Receipts and a short X-native share hook without fabricated metrics.

The recommended dispatch body is 180–650 words. Shorter or longer is an editorial choice, not a quality verdict. Avoid filler, forced slang, repetition, "100x" promises and cheap urgency.

## Commission the question

Read the assignment and the last three pieces by that author. Change the structure when the suggestion resembles a recent one. Pick one editorial tension the evidence can sustain. Let the reporting determine the author even when all three cats know the chain.

### BOSS · The Red Pencil

Circle the most expensive verb in the claim. Read the operative clause, tally or execution record. Check for an amendment and make the strongest case for the original wording. Put one question to that verb. Answer in short sentences and leave the reader with a precise ruling. Save the long sentence for the exception that changes everything. Keep intent out of a chart.

### Wick · After the Candle

Follow the clock. Locate the market and pair, write down the interval and record what was visible before the explanation arrived. Give price, volume and liquidity their own evidence. A single snapshot cannot show a withdrawal. If only a venue decision is documented, stay with the decision. Let Wick catch himself reaching for an explanation and own the correction. Never use a reader's loss as the joke.

### Byte · The Last Click

Trace a single action. Read the versioned change and the default setting, identify who signs and where it can fail. Explain the boundary in plain language first. Stage a tiny physical experiment in the reader’s imagination. The analogy must fail at the same step. Return to the actual button, permission or network. Never claim to have used a product on the strength of a screenshot.

### Desk 04

Cope retains historical credits. Keep the desk open for a community contributor. Route evidence-backed cultural pieces to the chief until the seat is filled.

## Workflow

Run `python3 -m ct.quality --drafts /path/to/private-drafts.json --strict --output .ct-cache/quality-report.json` in a private workspace. The checks are structural, not proof of facts, source independence, originality or humor. See [the publishing policy](PUBLISHING_POLICY.md) for the live process. No draft or report is uploaded from public CI.

Review the private report’s `editing_notes` alongside the evidence matrix. It compares the editorial passage with released work and earlier valid drafts in this batch. Reused beginnings, endings and repeated name-first scenes get revision prompts. Give the X line a second reason to read. A passing check cannot establish wit, originality or truth.

## The unsigned paragraph test

A cat metaphor should preserve the contradiction in the story, not merely add whiskers to it. Try one physical newsroom gag that would stop making sense on a different story. Keep it in the editorial interpretation, not the evidence. Read the paragraph without the byline: if another cat could plausibly have written it without changing cadence, subject or target, rewrite it. Boss interrogates the claim, Wick interrogates the trader narrative, Byte interrogates the mechanism, even when all three start from the same receipt. Do not make up quotes or consensus, and do not staple a recurring catchphrase to every story.

## Private review procedure

Keep all working files in a private, untracked workspace. Never run private review in public CI. The commands below run from the project root. Only a final release record is eligible for the public ledger.

1. Inspect the original X status if available. Record what you searched and what you could actually open. Read the underlying dated records outside X and search actively for reversals. The full scan adds up to three bounded Hacker News counterqueries after the existing X work. No match or unavailable means more checking. The manual X and web shortcuts do not fetch or verify anything.
2. Run `python3 -m ct.desk` to inspect the archive and due promises. Compare matched receipts with the earlier reporting. A shared URL only suggests a connection. Confirm the project, chain and event, identify the new fact, and keep the thread ID stable across sequels. An announcement, an effective date and actual execution are separate events.
3. Choose a format from `ct/assignments.py`. Use the guiding question, avoid a repeated setup or punchline and write a distinct share hook. Ask what readers learn beyond the announcement and which observable change would alter the conclusion. A first-person piece can own an editorial misreading. Never invent a trade or witnessed scene as reporting.
4. Assemble the private packet below, then run the checks. The review report supplies a receipt covering the draft, evidence pack and working notes. The assigned second desk challenges the piece, records its objection and how the evidence resolves it, and reviews the final receipt. Recheck after any edit. These roles represent editorial perspectives. They do not authenticate a separate human or count as independent sources.
5. The release step takes one object per file. Supply the actual final editorial decision and copy, without an edition field. A successful check creates only `.ct-cache/ready.json`. Inspect the result, run the tests and use the normal authorized publication workflow. On failure keep the item private.

```sh
python3 -m ct.quality --drafts .ct-cache/drafts-for-review.json --packs .ct-cache/packs.json --output .ct-cache/report.json --preflight
python3 -m ct.release --draft .ct-cache/item.json --pack .ct-cache/pack.json --candidate .ct-cache/candidate.json
python3 -m unittest discover -s ct
```

The quality command expects arrays and reports all blockers. The first run without a cross-review deliberately exits with a hold. The release command expects the corresponding individual objects. Plain `--strict` remains a structural lint option. No command here writes the ledger.

### Private fields

Use the existing draft and evidence schemas. Include optional verdict text in the reviewed draft if destined for public copy. Source origin identifies the underlying record, including copies hosted elsewhere. Set record to code, vote, audit, governance, public-data, screenshot or rumour where applicable. Inspected chain, code and vote records rank S. Primary documentation, releases, audits and public data rank A. Independently reported secondary material ranks B when explicitly checked for independence. Commentary and social material rank C. Uninspected links, rumours and screenshots rank D. A grade describes the record's scope. Code cannot establish deployment and a transaction cannot establish intent.

The draft's private `editorial` object contains these fields. Use the synthetic test in `ct/test_standards.py` as a schema example.

- Supply section, thread, project, chain, format, watch_next, optional check_on (future UTC day) and follows (prior slug). Use lowercase slugs for IDs. Use the evidence pack ID as the thread when following an existing Source Watch promise. Include any case_status, right_of_reply or updates exactly as reviewed.
- Supply new_fact verbatim from the verified lead, contribution, reader_impact, alternative, x_search, counter_query, counter_source, counter_result and counter_status. Inspect the countercheck today and explain its limits. Allowed outcomes are NARROWED, RESOLVED or NO_CONFLICT_FOUND. If a promise is due, supply milestone_result and the freshly inspected milestone_source. A still-open contradiction stops release. Rug Report also requires an independence explanation.
- For each factual or attributed paragraph, key proof and claims by paragraph number starting at 1. Proof maps each exact URL to the passage, block, table or timestamp. Claims lists objects with text and url covering the paragraph verbatim. Check every clause against the original. Split compound statements if the records differ. All verified claims need an inspected S or A link. On Rug Report verify each factual claim against two independent primary records. The validator checks distinct domain and declared origin groups per factual paragraph. It cannot establish ownership, editorial independence or accuracy. Isolate claims in separate paragraphs when needed.
- Complete the checks in `ct/standards.py` only after substantive review. Review headlines, share copy, satire, all figures, dates, context, uncertainty, source quotation and scope. No trading calls, private information, targeted accusations or reader reports. Any false or missing check blocks release.
- Record ratings within the maxima below. For optional observed attention, supply url, metric, count, benchmark, verified and points from a directly inspected measurement that day. Unmeasured engagement remains null. A lack of evidence of attention is never a measured zero.
- Supply cross_review with by, decision PASS, challenge, resolution and the review_receipt copied into receipt. Byte checks Wick's market mechanics. Boss checks Byte's significance and clarity. Wick checks Boss's plausibility against what a skeptical reader might dispute.

### Priority and follow-up

Relevance carries 20 points, originality 15, evidence 20, impact 15, freshness 10, observed attention 10, satire 5 and follow-up potential 5. Evidence uses inspected primary origin groups. Freshness uses the event day. The other editorial judgements require a reviewer. The queue orders by the lower bound. Front page starts at 90, priority at 80, assignment at 70, watch at 55 and archive below 55. These are planning suggestions only. Check the ceiling if data is missing. A high score cannot clear a hold.

The public edition stores only thread, project, chain, format, watch_next, check_on, follows, reviewing desk, numbered source groups and a checksum. The archive report counts actual bylines, formats, repeated openings, repeated share headlines, direct X citations, coincident times, explicit sequels and updates. It does not collect reader data. Identical timestamps are a prompt to inspect chronology, never proof of fabrication.

### Public history

Each update contains status, at (timezone-aware), reason and change. Keep the entries chronological and append-only. Use UPDATED, CORRECTED, DEVELOPING, DISPUTED, RESOLVED or RETRACTED. Mark unresolved claims as disputed only through editorial handling, never as new automatic reporting. Keep old reasons factual and safe to display. For an automatic correction use the same release procedure and preserve the original event and publication. A manually approved withdrawal keeps only section, slug, event_id, event_at, published_at, reviewed_at, approval, reviewer and updates ending in RETRACTED. Remove the old body, title, citations and artwork from the record. Check the notice at its original address after rebuilding.
