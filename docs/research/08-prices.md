# 08 Prices and fees: fact sheet

Read on 2026-12-25 (UTC). Currency is USD unless the table says otherwise.

**Legend**
- **[S]**: read on the official page, link and date given.
- **[2]**: second-hand, from a search summary, not opened on the official page. The link is the page the search pointed to.
- **Not confirmed**: the official page could not be read from this session, so the figure is second-hand and may be out of date.
- **[G]**: my own arithmetic or inference.

**Session limit:** most official hosts did not resolve or were refused by the network proxy (support.google.com, play.google.com, firebase.google.com, supabase.com, developers.cloudflare.com, cloudflare.com, hetzner.com, heroiclabs.com, playfab.com, unity.com, godotengine.org, admob.google.com, revenuecat.com, sentry.io, posthog.com, applovin.com, platform.openai.com, discord.com, deepl.com, itch.io, kenney.nl). Those rows stay "not confirmed" until the pages can be read.

## The ten things that matter for our game

1. **Google Play account:** US$25, one time [2]. Not confirmed on the official page.
2. **Google Play service fee on in-app purchases:** 15% on the first US$1M per year and 30% above, with subscriptions at 15% [2]. A June 2026 change moves to a 10% service fee on the first US$1M plus a 5% billing fee in the US, UK and EEA, from 30 June 2026 [2]. Not confirmed; sources disagree.
3. **Apple Developer Program:** US$99 per year [S]. Small Business Program: 15% commission for prior-year proceeds up to US$1M [S].
4. **Supabase Free:** 500 MB database, 50,000 monthly active users, 5 GB egress, project paused after 1 week of inactivity [2].
5. **Supabase Pro:** US$25 per month base, 100,000 MAU, 250 GB egress, US$10 compute credit [2].
6. **Firebase Spark (Firestore, free quota):** 1 GiB stored, 50,000 reads/day, 20,000 writes/day, 20,000 deletes/day, 10 GiB/month outbound [S].
7. **Cloudflare Workers Free:** 100,000 requests/day, 10 ms CPU per invocation [2].
8. **AdMob payment threshold (USD):** US$100, paid around the 21st of the month [2].
9. **Google Perspective API:** shut down 31 December 2026, six days from the read date [2]. Do not build on it.
10. **Unity Personal:** free while gross revenue and funding are under US$200K over the last 12 months [2].

## 1. Stores and developer accounts

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Google Play developer registration | 25, one time | USD | [2] Not confirmed | https://support.google.com/googleplay/android-developer/answer/6112435 (search summary) | 2026-12-25 |
| Google Play service fee, 2021 structure | 15% on first 1M per year; 30% above; subscriptions 15% | USD | [2] Not confirmed | https://support.google.com/googleplay/android-developer/answer/112622 (search summary) | 2026-12-25 |
| Google Play 2026 billing change | Service fee 10% on first 1M; billing fee 5% (US, UK, EEA) from 30 Jun 2026; subscriptions 10% | USD | [2] Sources disagree; the support page lists a 20% standard non-recurring rate | https://android-developers.googleblog.com/2026/06/play-expanded-billing.html (search summary) | 2026-12-25 |
| Google Play new programs (rate cards) | Existing installs 20%; new installs 15%; rate cards available 30 Sep 2026 | USD | [2] Not confirmed | same as above | 2026-12-25 |
| Apple Developer Program | 99 per membership year | USD (local currency where offered) | [S] | https://developer.apple.com/programs/whats-included/ | 2026-12-25 |
| Apple Small Business Program | 15% instead of 30% on paid apps and In-App Purchases; eligibility: up to 1,000,000 USD proceeds in prior calendar year and in current year | USD | [S] | https://developer.apple.com/app-store/small-business-program/ | 2026-12-25 |
| Apple subscriptions commission | 15% for qualifying subscriptions (stated on the programs page); the small business page does not name subscriptions | USD | [S] for the programs page; the rule for subscriptions is not confirmed in detail | https://developer.apple.com/programs/whats-included/ | 2026-12-25 |

## 2. Backend, database and realtime

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Supabase Free: database | 500 MB | USD | [2] | https://supabase.com/pricing.md (search summary) | 2026-12-25 |
| Supabase Free: MAU | 50,000 | USD | [2] | same | 2026-12-25 |
| Supabase Free: egress | 5 GB (and 5 GB cached egress) | USD | [2] | same | 2026-12-25 |
| Supabase Free: active projects | 2 | USD | [2] | same | 2026-12-25 |
| Supabase Free: pausing | Paused after 1 week of inactivity | USD | [2] | https://supabase.com/docs/guides/platform/billing-on-supabase (search summary) | 2026-12-25 |
| Supabase Free: realtime, edge functions, file storage | Not found in the search results | USD | Not confirmed | https://supabase.com/docs/guides/realtime/pricing | 2026-12-25 |
| Supabase Pro: base price | 25 per month | USD | [2] | https://supabase.com/pricing.md | 2026-12-25 |
| Supabase Pro: MAU | 100,000 included, then 0.00325 per MAU | USD | [2] | https://supabase.com/docs/pricing (search summary) | 2026-12-25 |
| Supabase Pro: egress | 250 GB included, then 0.09 per GB | USD | [2] | https://supabase.com/docs/guides/platform/billing-on-supabase | 2026-12-25 |
| Supabase Pro: database size | 8 GB per project included, then 0.125 per GB-month | USD | [2] | https://supabase.com/pricing.md | 2026-12-25 |
| Supabase Pro: file storage | 100 GB included, then 0.021 per GB-month (one third-party page says 0.125 per GB; conflict) | USD | [2] Conflict | https://supabase.com/docs/guides/platform/billing-on-supabase | 2026-12-25 |
| Supabase Pro: compute credit | 10 per month, applied to compute; Micro compute example: 25 + 10 per extra project - 10 credit [G] | USD | [2] | https://supabase.com/docs/guides/platform/manage-your-usage/compute | 2026-12-25 |
| Supabase Pro: realtime peak connections | 500 included, then 10 per 1,000 | USD | [2] | https://supabase.com/docs/guides/realtime/pricing (search summary) | 2026-12-25 |
| Supabase Pro: realtime messages | 5 million per month included, then 2.50 per million | USD | [2] | same | 2026-12-25 |
| Supabase Pro: realtime throughput | 500 messages per second | USD | [2] | https://supabase.com/docs/guides/realtime/limits (search summary) | 2026-12-25 |
| Supabase Pro: edge function invocations | 2 million included, then 2 per million (one comparison page gives 0.60 per million, conflicting) | USD | [2] Conflict | https://supabase.com/pricing.md | 2026-12-25 |
| Supabase: egress quota scope | One shared quota per organization for storage, realtime, auth, functions and database | USD | [2] | https://supabase.com/docs/guides/platform/billing-on-supabase | 2026-12-25 |
| Supabase: spend cap | On by default on Pro | USD | [2] | https://supabase.com/pricing.md | 2026-12-25 |

## 3. Firebase (Google)

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Firestore Standard, on-demand: reads | 0.03 per 100,000 documents | USD | [S] | https://cloud.google.com/firestore/pricing | 2026-12-25 |
| Firestore Standard: writes | 0.09 per 100,000 documents | USD | [S] | same | 2026-12-25 |
| Firestore Standard: deletes | 0.01 per 100,000 documents | USD | [S] | same | 2026-12-25 |
| Firestore Standard: stored data | 0.000205479 per GiB (unit label "GiB"; the storage section says GiB-month; 0.000205479 × 730 hours ≈ 0.15 per GiB-month [G]) | USD | [S] label unclear | same | 2026-12-25 |
| Firestore Spark free quota | 1 GiB stored; 50,000 reads/day; 20,000 writes/day; 20,000 deletes/day; 10 GiB/month outbound; resets daily around midnight Pacific | USD | [S] | same | 2026-12-25 |
| Firebase Spark: which products are free | Cloud Messaging, Analytics, Crashlytics, Remote Config and others are listed as no-cost on Spark; FCM quota numbers not found | USD | [2] | https://firebase.google.com/pricing (search summary; page not opened) | 2026-12-25 |
| Crashlytics | Free with any number of users, on Spark and Blaze | USD | [2] | same | 2026-12-25 |
| Firebase Blaze upgrade credit | Up to US$300 credit for eligible developers | USD | [2] | same | 2026-12-25 |
| Firebase Blaze: rates for FCM, Remote Config, Analytics | Not confirmed | USD | Not confirmed | https://firebase.google.com/pricing | 2026-12-25 |
| Firestore Spark enforcement | One source says usage stops for the rest of the month if the free quota is exceeded; this conflicts with the daily reset | USD | [2] Conflict | https://firebase.google.com/docs/projects/billing/firebase-pricing-plans (search summary) | 2026-12-25 |

## 4. Cloudflare

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Workers Free: requests | 100,000 per day | USD | [2] | https://developers.cloudflare.com/workers/platform/pricing/ (search summary) | 2026-12-25 |
| Workers Free: CPU | 10 ms per invocation | USD | [2] | same | 2026-12-25 |
| Workers Paid: minimum | 5 per month per account (covers Workers, Pages Functions, KV, Hyperdrive, Durable Objects) | USD | [2] | same | 2026-12-25 |
| Workers Paid: requests | 10 million included, then 0.30 per additional million | USD | [2] | same | 2026-12-25 |
| Durable Objects paid: requests | 1 million included, then 0.15 per million (includes HTTP, RPC, WebSocket messages, alarms) | USD | [2] | https://developers.cloudflare.com/durable-objects/platform/pricing (search summary) | 2026-12-25 |
| Durable Objects free | 100,000 requests/day and 13,000 GB-s/day; a newer page says the Free plan can only use SQLite-backed Durable Objects; availability conflicts | USD | [2] Conflict | same | 2026-12-25 |
| D1 Free: rows read | 5 million per day | USD | [2] | https://developers.cloudflare.com/d1/platform/pricing/ (search summary) | 2026-12-25 |
| D1 Free: rows written | 100,000 per day | USD | [2] | same | 2026-12-25 |
| D1 Free: storage | 5 GB total | USD | [2] | same | 2026-12-25 |
| D1 Paid: rows read | 25 billion per month included, then 0.001 per million | USD | [2] | same | 2026-12-25 |
| D1 Paid: rows written | 50 million per month included, then 1.00 per million | USD | [2] | same | 2026-12-25 |
| D1 Paid: storage | 5 GB included, then 0.75 per GB-month | USD | [2] | same | 2026-12-25 |
| Pages Free: builds | 500 per month, one build at a time; some older copies say 100 | USD | [2] | https://developers.cloudflare.com/pages/platform/limits (search summary) | 2026-12-25 |
| Pages Pro | 20 per month billed yearly; 25 billed monthly; 5,000 builds per month | USD | [2] | https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/ (search summary) | 2026-12-25 |
| Pages Business | 200 per month billed yearly; 250 billed monthly; 20,000 builds per month | USD | [2] | same | 2026-12-25 |
| Pages bandwidth | Unlimited on all plans (per the Pages summary) | USD | [2] | same | 2026-12-25 |

## 5. Game servers and self-hosting

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Nakama server licence | Apache 2.0 (free to self-host; infrastructure cost still applies) | n/a | [2] | https://heroiclabs.com/pricing (search summary) | 2026-12-25 |
| Heroic Cloud, Nakama plans | No public price; "contact us"; the official page shows a price placeholder; no DAU/MAU/CCU caps; cost set by CPU and database resources | USD | Not confirmed | https://heroiclabs.com/pricing | 2026-12-25 |
| Heroic Cloud, a competitor's figure | "from 600 per month" (a Photon blog, unverified) | USD | [2] Not confirmed | https://blog.photonengine.com/multiplayer-pricing-made-simple/ | 2026-12-25 |
| Heroic Satori | From 1,800 per month, 25 million events (official page, as summarised by aggregator); some aggregators list 600 | USD | Not confirmed | https://heroiclabs.com/pricing | 2026-12-25 |
| Hetzner Cloud, cheapest shared server (e.g. CX22) | About 3.79 to 5.99 per month; sources disagree; a June 2026 increase is reported | EUR | Not confirmed | https://www.hetzner.com/cloud | 2026-12-25 |
| Hetzner Cloud traffic | 20 TB per month in EU locations; overage about 1 per TB (reported) | EUR | Not confirmed | https://www.hetzner.com/cloud | 2026-12-25 |
| PlayFab Development Mode | Free; up to 1,000 lifetime player accounts (Microsoft page) or up to 100,000 players per title (playfab.com and Learn); conflicting | USD | [2] Conflict | https://developer.microsoft.com/games/products/playfab/pricing/ (search summary) | 2026-12-25 |
| PlayFab pay-as-you-go | No monthly minimum; pay for consumption on live titles | USD | [2] | same | 2026-12-25 |
| PlayFab Standard / Premium plans | Monthly meters worth 400 (Standard) and 8,000 (Premium) before pay-as-you-go | USD | [2] | same | 2026-12-25 |
| PlayFab Multiplayer Servers trial | Up to 750 free compute hours | USD | [2] | same | 2026-12-25 |

## 6. Engines and libraries

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Unity Personal | Free for small businesses under 200,000 gross revenue and funding over the last 12 months | USD | [2] | https://unity.com/products/pricing-updates (search summary) | 2026-12-25 |
| Unity Pro | 2,310 per seat per year prepaid, or 210 per seat per month; required above 200,000 | USD | [2] | same | 2026-12-25 |
| Unity Pro increase | Up 5% from 12 January 2026, applied at renewal | USD | [2] | same | 2026-12-25 |
| Unity Enterprise | Required above 25 million annual revenue and funding | USD | [2] | same | 2026-12-25 |
| Godot Engine licence | MIT (free, no royalties); the game can be sold under any licence; the engine's notice and licence text must be included | n/a | [2] | https://godotengine.org/license/ (search summary) | 2026-12-25 |
| Capacitor licence | MIT; free, no paid tiers | n/a | [2] | https://github.com/ionic-team/capacitor (search summary; the licence file itself was not opened) | 2026-12-25 |

## 7. Ads and monetization

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| AdMob payment threshold | 100 (USD); payment method threshold 10 | USD | [2] | https://support.google.com/admob/answer/2772208 (search summary) | 2026-12-25 |
| AdMob payment timing | Monthly, around the 21st; balance must meet threshold by the 20th; otherwise rolls over | USD | [2] | same | 2026-12-25 |
| AdMob fees | None found; one page mentions adjustment deductions | USD | Not confirmed | same | 2026-12-25 |
| AppLovin MAX mediation for publishers | Free for publishers, according to AppLovin's monetization page (summary) | USD | [2] | https://www.applovin.com/max/ (search summary) | 2026-12-25 |
| AppLovin MAX bidder fee | About 5% on bidders (third-party; not on AppLovin's page) | USD | [2] Not confirmed | https://www.applovin.com/max/ | 2026-12-25 |
| AppLovin MAX publisher share | Not published | n/a | Not found | n/a | 2026-12-25 |
| RevenueCat free tier | Free up to 2,500 monthly tracked revenue (MTR) | USD | [2] Conflict: a plans page says 1,000 | https://www.revenuecat.com/pricing/ (search summary) | 2026-12-25 |
| RevenueCat paid | 1% of all tracked revenue once above the threshold (a 2,600 MTR example gives 26); the threshold is not a slice | USD | [2] | same | 2026-12-25 |

## 8. Analytics and error tracking

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Sentry Developer (free) | 5,000 errors per month, 1 user | USD | [2] | https://sentry.io/pricing/ (search summary) | 2026-12-25 |
| Sentry Team | About 26 per month billed yearly (29 monthly), 50,000 errors, unlimited users | USD | [2] Sources disagree | same | 2026-12-25 |
| Sentry Business | About 80 per month, 50,000 errors with advanced features | USD | [2] | same | 2026-12-25 |
| Sentry AI add-on | 40 per month per active contributor | USD | [2] | same | 2026-12-25 |
| PostHog free, product analytics | 1,000,000 events per month | USD | [2] | https://posthog.com/pricing (search summary) | 2026-12-25 |
| PostHog free, session replay | 5,000 web recordings and 2,500 mobile per month (a 2026 teardown says it fell from 15,000) | USD | [2] | https://posthog.com/session-replay/pricing (search summary) | 2026-12-25 |
| PostHog free, feature flags | 1,000,000 requests per month | USD | [2] | https://posthog.com/feature-flags/pricing (search summary) | 2026-12-25 |
| PostHog free, surveys | 1,500 responses per month (PostHog FAQ, per summary) | USD | [2] | https://posthog.com/faq (search summary) | 2026-12-25 |
| PostHog rule | Unused allowance does not roll over; same allowance with or without a card | USD | [2] | https://posthog.com/pricing (search summary) | 2026-12-25 |
| GameAnalytics free events | 5,000 events per month, 30-day history, 1 user (one G2 listing; unverified). Official snippets list custom and offline events as free, with no numeric event cap found | USD | Not confirmed | https://www.gameanalytics.com/pricing | 2026-12-25 |
| GameAnalytics MAU | "No MAU cap" on the free plan (summary) | USD | [2] Not confirmed | same | 2026-12-25 |

## 9. Developer tools, domain and community

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| GitHub Free, private repos: Actions minutes | 2,000 per month | n/a | [S] | https://github.com/pricing | 2026-12-25 |
| GitHub Actions Linux 2-core | 0.006 per minute (newer docs); 0.008 (older docs); arm64 0.005 | USD | [2] Conflict | https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions (search summary) | 2026-12-25 |
| GitHub Actions Windows 2-core, macOS | 0.016 and 0.08 per minute (older docs) | USD | [2] Not confirmed for current | same | 2026-12-25 |
| GitHub Free storage | 500 MB artifacts; 10 GB cache | n/a | [2] | same | 2026-12-25 |
| .com domain at Cloudflare | About 11.17 per year (Nov 2026 tracker); 10.11 (PriceWorld, Feb 2026); 10.46 (older listing) | USD | [2] Not confirmed | https://www.cloudflare.com/application-services/products/registrar/buy-com-domains (search summary) | 2026-12-25 |
| Discord | Free to use; Nitro and Server Boosts are optional paid products | USD | [2] | https://discord.com/terms/paid-services-terms (search summary) | 2026-12-25 |

## 10. Moderation and translation

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| OpenAI moderation endpoint | Free, rate-limited; model omni-moderation-latest; text and images | USD | [2] | https://developers.openai.com/api/docs/guides/moderation (search summary) | 2026-12-25 |
| OpenAI moderation scope | A community post quotes OpenAI saying it is free for monitoring OpenAI API inputs and outputs; other use is disallowed. Check before using it for a game chat | USD | [2] Not confirmed | https://community.openai.com/t/can-the-moderation-api-be-used-or-non-openai-related-content/566304/2 | 2026-12-25 |
| Perspective API | Sunset: stops working 31 December 2026; no migration support (vendor blogs); new quota approvals stopped earlier | n/a | [2] Not confirmed on the official page | https://perspectiveapi.com/ | 2026-12-25 |
| Google Cloud Natural Language, text moderation | Free for the first 50,000 units per month; then 5.00 per unit up to 10 million; 2.50 up to 50 million; 1.25 above. The page gives the unit as 100 characters; check the unit against the page | USD | [S] unit to check | https://cloud.google.com/natural-language/pricing | 2026-12-25 |
| Google Cloud Translation Basic (v2) | First 500,000 characters per month free (a 10 monthly credit, no rollover); then 20 per million characters; 18 with 1-year plan, 16 with 3-year | USD | [S] | https://cloud.google.com/translate/pricing | 2026-12-25 |
| Google Cloud Translation Advanced (v3) | Same character price for the NMT model: 20 per million over 500,000 | USD | [S] | same | 2026-12-25 |
| DeepL API Free | 500,000 characters per month | n/a | [2] | https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-Free (search summary) | 2026-12-25 |
| DeepL API Pro | Base 5.49 per month plus 25 per million characters (currency conflicts: EUR on one listing, USD on another) | EUR or USD | [2] Conflict | https://metronome.com/pricing-index/deepl-api (search summary) | 2026-12-25 |

## 11. Assets and sound

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Kenney individual packs | Free, CC0 (public domain) | USD | [2] | https://kenney.nl/support (search summary) | 2026-12-25 |
| Kenney All-in-1 bundle | Minimum 19.95; pay more to support; more than 60,000 assets; CC0 | USD | [2] | https://kenney.itch.io/kenney-game-assets/purchase (search summary) | 2026-12-25 |
| Unity Asset Store, examples | Mobile Adventure Pack 5; Micro Mobile Pack 18; Low Poly Icon Pack 20; Toon City 43; Easy Mobile Game Kit Bundle 149.99; Medical Pack 129 | USD | [2] | https://assetstore.unity.com/ (search summaries) | 2026-12-25 |
| Freesound | Each clip has its own licence: CC0, CC BY or CC BY-NC; the licence filter is exclusive (CC0 hides CC BY); CC0 needs no credit | n/a | [2] | https://freesound.org/help/faq (search summary) | 2026-12-25 |
| Sound pack price range | Not found | USD | Not confirmed | https://assetstore.unity.com/ | 2026-12-25 |

## 12. Acquisition

| Item | Figure | Currency | Status | Page | Date read |
|---|---|---|---|---|---|
| Google Ads app campaigns, minimum budget | No official App-campaign floor found | USD | Not confirmed | https://support.google.com/google-ads (not reachable) | 2026-12-25 |
| Google Ads Demand Gen daily floor (not App) | 5 per day per campaign, enforced by the API on edits (from Feb 2026) | USD | [2] | https://developers.google.com/ads/blog/posts/2026/02/minimum-budget-requirement-for-demand (search summary) | 2026-12-25 |

## Unsure or not found

- **Official pages not opened:** Google Play fees and registration, Supabase, Firebase (Spark products, FCM, Blaze rates), Cloudflare, Hetzner, Heroic Cloud, PlayFab, Unity, Godot, Capacitor, AdMob, AppLovin, RevenueCat, Sentry, PostHog, GameAnalytics, the .com domain, Discord, OpenAI moderation, Perspective API, DeepL, Kenney, Freesound, Google Ads. Every such figure is [2] or "not confirmed".
- **Conflicts to resolve on the live pages:** Google Play 2026 service fee; Supabase file storage overage and edge function rate; Cloudflare Durable Objects on Free; PlayFab free limit; RevenueCat threshold (2,500 or 1,000); Sentry Team price; GitHub Actions per-minute rate; Hetzner CX22 price.
- **Not found:** Supabase Free realtime and edge function quotas; Heroic Cloud price; GameAnalytics event cap; a Google Ads App-campaign minimum; AppLovin publisher share; sound pack price range.
- **Items with no figure:** Apple subscription commission detail; Firebase FCM and Remote Config quotas.
- **Perspective API:** if the 31 December 2026 date is confirmed, it is six days away from this read.

## Sources

Read on the official page (2026-12-25):
- https://developer.apple.com/programs/whats-included/
- https://developer.apple.com/app-store/small-business-program/
- https://cloud.google.com/firestore/pricing
- https://cloud.google.com/natural-language/pricing
- https://cloud.google.com/translate/pricing
- https://github.com/pricing

Second-hand, from search summaries (2026-12-25):
- https://support.google.com/googleplay/android-developer/answer/6112435
- https://support.google.com/googleplay/android-developer/answer/112622
- https://android-developers.googleblog.com/2026/06/play-expanded-billing.html
- https://supabase.com/pricing.md
- https://supabase.com/docs/pricing
- https://supabase.com/docs/guides/platform/billing-on-supabase
- https://supabase.com/docs/guides/realtime/pricing
- https://supabase.com/docs/guides/platform/manage-your-usage/compute
- https://firebase.google.com/pricing
- https://firebase.google.com/docs/projects/billing/firebase-pricing-plans
- https://developers.cloudflare.com/workers/platform/pricing/
- https://developers.cloudflare.com/durable-objects/platform/pricing
- https://developers.cloudflare.com/d1/platform/pricing/
- https://developers.cloudflare.com/pages/platform/limits
- https://developers.cloudflare.com/workers/ci-cd/builds/limits-and-pricing/
- https://heroiclabs.com/pricing
- https://blog.photonengine.com/multiplayer-pricing-made-simple/
- https://developer.microsoft.com/games/products/playfab/pricing/
- https://unity.com/products/pricing-updates
- https://godotengine.org/license/
- https://github.com/ionic-team/capacitor
- https://support.google.com/admob/answer/2772208
- https://www.applovin.com/max/
- https://www.revenuecat.com/pricing/
- https://sentry.io/pricing/
- https://posthog.com/pricing
- https://posthog.com/session-replay/pricing
- https://posthog.com/feature-flags/pricing
- https://posthog.com/faq
- https://www.gameanalytics.com/pricing
- https://docs.github.com/en/billing/managing-billing-for-github-actions/about-billing-for-github-actions
- https://www.cloudflare.com/application-services/products/registrar/buy-com-domains
- https://discord.com/terms/paid-services-terms
- https://developers.openai.com/api/docs/guides/moderation
- https://community.openai.com/t/can-the-moderation-api-be-used-or-non-openai-related-content/566304/2
- https://perspectiveapi.com/
- https://support.deepl.com/hc/en-us/articles/360021200939-DeepL-API-Free
- https://metronome.com/pricing-index/deepl-api
- https://kenney.nl/support
- https://kenney.itch.io/kenney-game-assets/purchase
- https://assetstore.unity.com/
- https://freesound.org/help/faq
- https://developers.google.com/ads/blog/posts/2026/02/minimum-budget-requirement-for-demand
