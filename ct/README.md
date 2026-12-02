# WEIRD evidence desk

Run `python3 -m unittest discover -s ct -v` and `python3 ct/engine.py` from the repository root. No keys, packages or external database. The Actions tab also offers a manual refresh.

Discovery searches public Bluesky and Hacker News indexes for explicit X status links. Public editorial RSS entries qualify as leads only when they identify a recent X original. A report without such an original cannot start a case. Publishers are queried at three-hour intervals, discovery hourly. These indexes are partial and may refuse access. URLs from any newly encountered author can become evidence. Configured handles are search terms and relevance signals, never timeline subscriptions.

A shared dated status binds coverage across outlets. Two publisher labels and two distinct original authors are a minimum; two authenticated public oEmbed author matches must survive before publication. Distinct outlets are a proxy for independent reporting; they may cite the same underlying witness. We cannot measure audience size or infer consensus. Price changes never enter the score. DEX Screener is deliberately outside the selection path. No direct X metrics provider is configured; null means unknown. The proxy uses counts of linked originals, outlets, publication hours, identifiable voices and watchlist matches. It is an editorial heuristic. Individual dates are UTC.

The dated ANSEM archive uses attributed reporting independently of automated publication. Its replay tests historical selection on reconstructed inputs, not live discovery on November 24. General-purpose blockchain attribution and automatic proof of wallet control are outside this pipeline.

At 24 scheduled runs/day there are about 720 starts per 30 days. At one billed minute per run that is 720 minutes, with a five-minute timeout bounding scheduled runner time at 3,600 minutes before Pages builds. Actual timing and allowance depend on GitHub runner and repository settings. Only a changed validated ledger triggers an automated Pages build. Cache entries expire locally after seven days. No Vercel job is invoked.

Published WordPress REST collections supplement RSS when feeds omit embedded original posts. DEX Screener profile links may identify a specific status; pricing and paid profile exposure carry no selection weight. A provider returning 403 or 429 is skipped for the rest of the run. Post authors and independently owned accounts are different quantities; the latter remains unknown.

Public X links discovered on social indexes and DEX profiles drive bounded publisher searches for up to three named actors per refresh. Search results still require recent original-status links. Duplicated headlines cannot satisfy the publisher coverage gate.
