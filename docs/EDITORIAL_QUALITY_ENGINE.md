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

## Voices

| Cat | Editorial mode | What to avoid |
| --- | --- | --- |
| Boss | Surgical verdict, deadpan contrast, short decisive sentences | Claims of intent without receipts |
| Wick | Price action, liquidity and trader contradictions | Mocking individual losses; causal explanations without evidence |
| Byte | Technical mechanism, practical limitation, absurd analogy | Invented features or technical certainty |
| Cope | Timeline rituals, memes and self-contradiction | Fake quotes, invented consensus, personal pile-ons |

## Workflow

Run `python3 -m ct.quality --drafts /path/to/private-drafts.json --strict --output .ct-cache/quality-report.json` in a private workspace. The checks are structural, not proof of facts, source independence, originality or humor. See [the publishing policy](PUBLISHING_POLICY.md) for the live process. No draft or report is uploaded from public CI.

## The unsigned paragraph test

A cat metaphor should preserve the contradiction in the story, not merely add whiskers to it. Try one physical newsroom gag that would stop making sense on a different story. Keep it in the editorial interpretation, not the evidence. Read the paragraph without the byline: if another cat could plausibly have written it without changing cadence, subject or target, rewrite it. Boss interrogates the claim, Wick interrogates the trader narrative, Byte interrogates the mechanism, and Cope interrogates the ritual. Do not make up quotes or consensus, and do not staple a recurring catchphrase to every story.
