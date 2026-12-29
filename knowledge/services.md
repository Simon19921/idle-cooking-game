# Online services: limits and prices

US dollars. The online part is only planned after gate 2, so its prices are read again then.

| id | fact | status | source | read | recheck_by | kept by |
|---|---|---|---|---|---|---|
| K-SERV-01 | Crashlytics, Analytics and Cloud Messaging cost nothing. | verified | [page](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | 2026-12-25 | 2027-01-31 | Claude |
| K-SERV-02 | Firebase Remote Config: 100,000 fetches a day free, then paid or slowed down. | verified | [page](https://firebase.google.com/docs/remote-config/pricing) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-03 | Firebase Cloud Functions need the paid plan. | verified | [page](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-04 | Cloudflare Workers Free: 100,000 requests a day, 10 ms of processor time each. | verified | [page](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | 2027-02-14 | Claude |
| K-SERV-05 | Cloudflare Workers Paid: $5 a month with 10 million requests, then $0.30 a million. | verified | [page](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | 2027-02-14 | Claude |
| K-SERV-06 | Requests to static files on Cloudflare Workers are free and unlimited. | verified | [page](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | 2026-12-25 | 2027-02-14 | Claude |
| K-SERV-07 | Cloudflare Pages Free: 500 builds a month, 20,000 files, 25 MiB a file. | verified | [page](https://developers.cloudflare.com/pages/platform/limits/) | 2026-12-25 | 2027-02-14 | Claude |
| K-SERV-08 | Cloudflare Workers KV Free: 100,000 reads and 1,000 writes a day, 1 GB. | verified | [page](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | 2027-02-14 | Claude |
| K-SERV-09 | Cloudflare Durable Objects Free: 100,000 requests a day, SQLite storage only, 5 GB. | verified | [page](https://developers.cloudflare.com/durable-objects/platform/pricing/) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-10 | Cloudflare R2 Free: 10 GB, 1 million writes and 10 million reads a month, no charge for downloads. | verified | [page](https://developers.cloudflare.com/r2/pricing/) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-11 | RevenueCat is free up to $2,500 of tracked revenue a month, then 1% of all of it, counted before the store's share. | verified | [page](https://www.revenuecat.com/pricing/) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-12 | Supabase Free: 500 MB database, 50,000 monthly users, 5 GB of traffic, 500,000 function calls, 2 active projects. | verified | [page](https://supabase.com/pricing.md) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-13 | Supabase Free has no automatic backups. | verified | [page](https://supabase.com/pricing.md) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-14 | Supabase Free pauses a project after 7 days of low activity; it can be restored for 1 year. | verified | [page](https://supabase.com/docs/guides/platform/free-project-pausing) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-15 | Supabase Pro: from $25 a month, with 8 GB of disk and 250 GB of traffic. | verified | [page](https://supabase.com/pricing.md) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-16 | Supabase Pro includes 100,000 monthly users, then $0.00325 each. Signing in or refreshing a token counts. | verified | [page](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-17 | Supabase Pro keeps daily backups for 7 days. | verified | [page](https://supabase.com/docs/guides/platform/backups) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-18 | Supabase's spend cap is on by default on Pro and doesn't cover compute. | verified | [page](https://supabase.com/docs/guides/platform/cost-control) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-19 | Supabase logs: 1 GB free, 20 GB on Pro, then $0.50 a GB. | verified | [page](https://supabase.com/docs/guides/platform/manage-your-usage/logs-ingest) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-20 | Nakama is free software (Apache 2.0) that can be self-hosted. | verified | [page](https://raw.githubusercontent.com/heroiclabs/nakama/master/LICENSE) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-21 | Heroic Cloud, the managed Nakama, starts at $600 a month. | verified | [page](https://heroiclabs.com/pricing/) | 2026-12-25 | 2027-09-20 | Claude |
| K-SERV-22 | GitHub Free: branch rules only work on public repositories. | verified | [page](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-23 | GitHub Free, private repositories: $12 of Actions a month for the whole account, which is 2,000 Linux minutes. | verified | [page](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-24 | GitHub rounds each job up to the next whole minute. | verified | [page](https://docs.github.com/en/billing/reference/actions-runner-pricing) | 2026-12-25 | 2027-03-28 | Claude |
| K-SERV-25 | Cloudflare D1 Free: 5 million rows read and 100,000 rows written a day, 5 GB in all. Past a daily limit, queries fail until 00:00 UTC. | verified | [page](https://developers.cloudflare.com/d1/platform/pricing/) | 2026-12-28 | 2027-02-14 | Claude |
| K-SERV-26 | Play Games Services leaderboards: up to 70 a game, with score limits and tamper protection for Android. An unpublished game works only for testers added by address or by release track. | verified | [page](https://developer.android.com/games/pgs/leaderboards) | 2026-12-28 | 2027-09-20 | Claude |
