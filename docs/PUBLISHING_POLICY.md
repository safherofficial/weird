# WEIRD publishing policy

## X-first, not X-only

Look for original announcements and relevant coverage on X first. Read the underlying source directly. A post, screenshot, engagement spike or second outlet repeating the first is not verification. If the post is missing or inaccessible, use an official document, a release signed by its maintainer, or a directly inspected public record instead. Do not copy restricted feed or market data. A single inspected primary source outside X can support a narrowly scoped explanation of what that source itself says. Wider claims need independent support or must be narrowed or held. Never invent metrics, launch dates, results or causality.

## Automatic publishing

The editorial agent researches, chooses a cat and writes in its voice. It checks each fact against inspected sources, dates the receipts, and reads the title, deck and share line against the same evidence. It does not publish market calls, unverified allegations, private information, individual misconduct claims or Rug Report case files. Those are skipped, not sent for automatic approval. No article is owed on any particular day. Fictional anecdotes are explicitly labelled as satire. Missing evidence, contradictory sources or unclear scope mean no publication.

Only a final low-risk Breaking Trenches article enters the public ledger at `ct/approved.json`, with `AUTO_APPROVED` and `WEIRD Editorial System`, not a human's name. Source records contain public citations and their inspection dates. A verified statement needs a linked, inspected primary source outside X, and the article needs a separate statement of its limitations. The build validates these required fields; it cannot judge whether a source actually supports the prose. The editorial agent must do that before writing the release record. GitHub Pages builds, tests and publishes the resulting site. X sharing stays user-initiated. A mistaken or withdrawn article can be removed or corrected through the release ledger and rebuilt; external copies are not controlled.

## Private by default

Drafts are kept in private editorial work, not in public Git (including branches and PRs), Pages, Actions caches or downloadable artifacts. The public evidence pack is limited to Source Watch research receipts, not article prose. The scheduled public GitHub research job uses read-only ephemeral discovery. The editorial automation that writes and fact-checks publishes only the final record. The protected build output contains only release records, not the research workspace or draft files. Old Git history is not rewritten by this migration.
