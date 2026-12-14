# HISSWIRE publishing policy

## X-first, not X-only

Look for original announcements and relevant coverage on X first. Read the underlying source directly. A post, screenshot, engagement spike or second outlet repeating the first is not verification. If the post is missing or inaccessible, use an official document, a release signed by its maintainer, or a directly inspected public record instead. Do not copy restricted feed or market data. A single inspected primary source outside X can support a narrowly scoped explanation of what that source itself says. Wider claims need independent support or must be narrowed or held. Never invent metrics, launch dates, results or causality.

## Automatic publishing

The editorial agent uses the active voices in `ct/authors.json` and the reporting and revision checks in [the editing guide](EDITORIAL_QUALITY_ENGINE.md). Read the private assignment when available. Resolve its question and test a competing explanation against the dated receipts. Never treat a link extracted from a feed as inspected. Compare the opening, joke and closing observation with the writer’s recent work before release. Cope retains archive credits only. It checks each fact against inspected sources, dates the receipts, and reads the title, deck and share line against the same evidence. It does not automatically publish market calls, unverified allegations, investigations targeting people or wallets, private information, reader submissions, or claims of individual misconduct. Those are skipped, not sent for automatic approval. No article is owed on any particular day. Fictional anecdotes are explicitly labelled as satire. Missing evidence, contradictory sources or unclear scope mean no publication.

Only a final qualifying article for Breaking Trenches, Community or Rug Report enters the public ledger at `ct/approved.json`, with `AUTO_APPROVED` and `HISSWIRE Editorial System`, not a human's name. Source records contain public citations and their inspection dates. A verified statement needs a linked, inspected primary source outside X, and the article needs a separate statement of its limitations. The build validates these required fields; it cannot judge whether a source actually supports the prose. The editorial agent must do that before writing the release record. GitHub Pages builds, tests and publishes the resulting site. X sharing stays user-initiated. A mistaken or withdrawn article can be removed or corrected through the release ledger and rebuilt; external copies are not controlled.

## Desk rules

- **Breaking Trenches:** timely, source-linked news and satire.
- **Community:** editorial analysis of shared culture and reader-facing explainers, grounded in public evidence. No individual submissions, reports, unpublished stories, or personal postmortems feed the publishing pipeline.
- **Rug Report:** factual, low-risk public case files only. A case must be `DOCUMENTED` with at least two directly checked independent primary sources outside X, both cited in the verified prose. Examples are an official public post-mortem and a separate public audit or an independently inspected public transaction record. Two domains syndicating one statement are not independent; the validator checks distinct hosts but the editorial agent must confirm actual independence. Report the scope of the evidence and the status of any public response honestly. Do not equate transaction evidence with identity, intent, or guilt; do not contact anyone.
- **Manifest:** permanent text, not an automatic publishing desk.

Community and Rug Report use permanent article anchors on their respective pages; the Breaking Trenches article archive remains separate.

## Private by default

Drafts are kept in private editorial work, not in public Git (including branches and PRs), Pages, Actions caches or downloadable artifacts. The public evidence pack is limited to Source Watch research receipts, not article prose. The scheduled public GitHub research job uses read-only ephemeral discovery. The editorial automation that writes and fact-checks publishes only the final record. The protected build output contains only release records, not the research workspace or draft files. Old Git history is not rewritten by this migration.
