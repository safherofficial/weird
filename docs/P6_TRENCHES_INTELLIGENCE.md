# P6 — Trenches Intelligence / multi-source discovery
Status: P6.1–P6.3 baseline integrated; P6.4–P6.5 curated evidence packs, explicit event grouping and partial scoring implemented on the evidence-briefs branch. Conservative automatic topic clustering and the internal narrative queue are now implemented on the same branch; calibrated attention, public Source Watch integration and provider live-run validation remain pending.
Updated: 2026-12-02.

## Editorial objective
Keep X-first editorial relevance, but not X-only discovery. Detect genuine topics across memecoins, Solana, other chains, crypto markets, protocols, security incidents, launchpads, product releases and community culture. Prioritize Solana/memecoin relevance to WEIRD; general crypto belongs only when its implications for the trenches are clear.

## Source coverage
| Layer | Planned sources | Access and interpretation |
|---|---|---|
| Crypto Twitter | Existing X status discovery, tracked accounts, original public announcements | Authorized access only; no claimed direct trend or engagement access if unavailable. |
| Reddit | r/solana, r/CryptoCurrency, r/memecoins, r/ethereum, r/Bitcoin, r/defi, subject to availability and relevance | API adapter disabled until explicit approval under Reddit's Responsible Builder Policy; public links found through permitted sources or editor input are leads, not evidence of consensus. |
| Search engines | Google / Google News, Bing, Brave, DuckDuckGo | Editor-ready query links and manual import baseline; automated search only through currently supported, authorized interfaces with explicit zero-cost caps. No automated SERP scraping, deprecated endpoints, CAPTCHA bypass or paid subscription. |
| Forums / technical discussions | Solana Stack Exchange, Ethereum Research, Bitcointalk, relevant public Discourse governance/developer forums, Hacker News | Verify per-host policies, feed availability and permissions before enabling RSS or supported API; forum claims are attributed and require corroboration. |
| Primary ecosystem sources | Solana status and official blogs/docs, public protocol governance proposals, official GitHub releases, project announcements, public chain explorers | Establish dates, changes, implementation status and receipts; on-chain data alone does not establish identity or intent. |
| News / data / discovery | Existing RSS/REST publisher adapters, Bluesky, DEX Screener, additional verified crypto publication feeds | Secondary corroboration and leads; syndication and cross-posts do not count as independent evidence. |

Policy references checked 2026-12-02:
- Google Custom Search JSON API: https://developers.google.com/custom-search/v1/overview (existing customers must transition by 2027-01-01; do not make this a new dependency).
- Reddit Responsible Builder Policy: https://support.reddithelp.com/hc/en-us/articles/42728983564564-Responsible-Builder-Policy (explicit approval required for API access).
- Discourse supported API reference: https://docs.discourse.org/ (individual instance policies still apply).
- Brave pricing and setup: https://api-dashboard.search.brave.com/documentation/pricing and https://api-dashboard.search.brave.com/documentation/quickstart (credits require account setup; no payment details or billing enabled by this project).

## Implementation sequence
1. P6.1 Source registry: typed adapters, owner/domain, allowed hosts, permitted access type, explicit enabled/disabled status, rate/size caps, TTL, errors and provenance. Fail closed; do not bypass restrictions. Keep paid APIs off and credentials out of repository.
2. P6.2 Expand keyword matrix: Solana, SOL, SPL tokens, memecoin launch, Pump.fun and other launchpads, liquidity, bundling, governance, DEX, bridges, stablecoins, Layer 1/2, ecosystem exploits and blockchain developments. Search exact phrases plus synonyms; dedupe by canonical URL, event, original author and syndication. Generate query links for Google, Bing, Brave, DuckDuckGo and Reddit for human use where automated access is unavailable.
3. P6.3 Normalize candidate records: platform, original URL, author/account label when provided, publication/observation timestamp, event date, topic, excerpt, metrics (nullable), source origin and retrieval method, primary/secondary type, uncertainty, source access status. Never equate search rank, forum votes, trading volume and X impressions. Mark unavailable metrics unknown.
4. P6.4 Cluster narrative signals across providers, follow primary sources and compare 24h/72h windows. Rank by relevance (Solana/memecoin impact), recency, corroboration, independent source diversity and measured attention where available. Keep attention proxy distinct from actual social engagement. Reject duplicates, stale news mislabelled as breaking, paid promos and unsupported allegations. A popular Reddit thread is not proof; a repost is not a second primary source.
5. P6.5 Editorial handoff: suggest Wick (markets/memecoins), Byte (Solana/protocol/launchpad mechanics), Cope (timeline/community culture), Boss (cross-desk editorial). Prepare evidence brief with counterpoints, unknowns, source links, reason for selection and recommended angle. Serious allegations go to Rug Report and its enhanced review. Human approval remains mandatory.
6. P6.6 Source Watch / internal queue: show dated links and evidence coverage, clearly distinguish discovered leads from approved news, actual metrics from proxy and missing values from zero. Do not expose private credentials or unreviewed accusations. Keep four public desks and existing 3D HQ.
7. P6.7 Reliability: preserve light hourly discovery/full three-hour refresh, bounded per-provider work, caching, retry/backoff, skip disabled or failed providers, atomic writes and no deploy on unchanged data. GitHub Actions remains read-only for scheduled discovery. No paid APIs, no background services or Vercel release. No automated posting.
8. P6.8 Quality gate: fixtures for provider errors, invalid URLs, rate limits, redirects, stale dates, copied articles, conflicting reports, unknown engagement, safe link normalization, cross-platform deduplication and reviewer separation; end-to-end checks for mobile and desktop. No invented live content in public output.

## Publication contract
The current approved ledger requires a corroborated original X status. Expanding discovery alone must not weaken that validation. For an event originating on Reddit, a forum or official technical source without an X post, retain it as a lead unless a reviewed policy migration explicitly enables a documented non-X primary-source route. Never fabricate X links merely to satisfy the gate. X-first is the editorial focus; the research pool is multi-platform.

## Acceptance
- Record which source adapters genuinely work, which need credentials/approval and which are manual-only.
- Report measured retrieval coverage and failures; no fictional source counts, traffic or virality.
- Demonstrate a real cross-platform narrative with dated, traceable primary material and independently corroborated evidence, or report that none qualified.
- Preserve the existing approval gate, P1–P5, existing models, static Pages pipeline and zero paid-service budget.
