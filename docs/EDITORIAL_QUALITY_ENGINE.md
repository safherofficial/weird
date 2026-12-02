# WEIRD — Editorial Quality Engine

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

## Voices

| Cat | Editorial mode | What to avoid |
| --- | --- | --- |
| Boss | Surgical verdict, deadpan contrast, short decisive sentences | Claims of intent without receipts |
| Wick | Price action, liquidity and trader contradictions | Mocking individual losses; causal explanations without evidence |
| Byte | Technical mechanism, practical limitation, absurd analogy | Invented features or technical certainty |
| Cope | Timeline rituals, memes and self-contradiction | Fake quotes, invented consensus, personal pile-ons |

## Workflow

Run python3 -m ct.quality --strict --output .ct-cache/quality-report.json from the repository root. The input quality-drafts.json contains structured, unapproved working copies tied to existing evidence packs. The output checks source references, dates, source access, factual labels, opening, uncertainty, repeated prose, word count, potential filler and share-copy constraints. It records numeric tokens for manual fact-checking; it does not verify them. It does not measure humor or originality and never creates an approval record.

The two initial Byte dispatches are rewritten using only the already recorded December 2 source observations. The Block0 piece opens with the documented 0% fee, not a future activation. The order-book dispatch uses attributed reporting only: no directly inspected primary source is recorded for it, so it remains blocked by the existing publication requirement for a verified factual paragraph. Both retain explicit limitations and require human review. Historical draft markdown is preserved.

No raw draft, checklist, or quality report is deployed to Pages. The research workflow exports the report alongside other review artifacts on manual dispatch. The existing publication gate remains unchanged.
