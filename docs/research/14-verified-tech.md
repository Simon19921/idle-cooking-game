# 14. Verified tech facts

Checked 2026-12-25 against official pages, the npm registry and raw files on GitHub. **[S]** = read on the linked page, **[G]** = my inference. "Claim" is what files 07, 08 and 12 said.

## What changes the plan

1. **Branch rules are not available on a private repo with GitHub Free.** Rulesets and protected branches need a public repo or a paid plan. A "required check before merge" cannot be enforced; CI can only report. **[S]**
2. **No Play Games plugin is proven on Capacitor 9.** The current ones declare Capacitor 8 (two of them exclude 9) or are at 0.1.1 (`@byvik`, `>=8.0.0`). Plan our own small Kotlin plugin, or test `@byvik` in the spike. **[S]** peer ranges, **[G]** plan.
3. **Capacitor is at 9.2.1**, with minimum Android 8 (API 26), compile/target API 37, Node 24+, Android Studio 2026.1.4+, and R8 code shrinking on for release builds. **[S]**
4. **Accounts are the main online cost at scale.** Supabase charges $0.00325 per monthly active user above 100,000. At 100,000 daily players that is about $975 of about $1,185 a month (see the cost section). Create an online account only when a player uses an online feature.
5. **Supabase now meters logs:** 1 GB free, 20 GB on Pro, then $0.50 per GB, billed after a grace period that "runs through the start of 2027". Turn log volume down. **[S]**
6. **Remote Config is no longer unlimited:** since 2026-09-01, 100,000 fetches a day free, then paid or throttled. Our static JSON file on Cloudflare avoids it. **[S]**
7. **Nakama's managed cloud has a computable price from $600 a month.** Self-hosting is free software plus a server. **[S]**
8. **Unity's clause is narrower than "AI agents need Build Server".** It licenses headless automated runs, including AI-agent tasks, under Build Server, which Personal users may not use. It does not say every agent use needs it. Unity stays rejected.
9. **kenney.nl refused the connection**, so its licence and bundle price stay unverified. Check the licence file inside each pack before shipping art.

## 1. Supabase

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| Free: $0 | "Free: $0/month" | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Free: database 500 MB | "500 MB database size (Shared CPU, 500 MB RAM)" | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Free: 50,000 monthly active users | "50,000 monthly active users" | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Free: 200 live connections, 100 messages/s | 200 connections; 100 messages/s | [realtime limits](https://supabase.com/docs/guides/realtime/limits) | 2026-12-25 | confirmed |
| Free: 2 M realtime messages a month | "2 Million included" | [realtime pricing](https://supabase.com/docs/guides/realtime/pricing) | 2026-12-25 | confirmed |
| Free: edge function calls (08: not found) | 500,000 a month | [functions pricing](https://supabase.com/docs/guides/functions/pricing) | 2026-12-25 | changed (now found) |
| Free: 5 GB egress | 5 GB, plus 5 GB cached | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Free: paused after a week idle | "show low activity over a 7-day period"; "a few user requests to the database each day" usually prevents it; restorable for 1 year | [pausing](https://supabase.com/docs/guides/platform/free-project-pausing) | 2026-12-25 | confirmed |
| Free: 2 projects | 2 active, counted across all organizations where you are Owner or Administrator | [billing](https://supabase.com/docs/guides/platform/billing-on-supabase) | 2026-12-25 | confirmed |
| Free: backups | "Automatic backups: Not included". Export yourself | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed (was not stated) |
| Pro: $25 a month | "from $25/month", with $10 compute credit covering one Micro; each further project adds its compute (Micro $10) | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Pro: 100,000 MAU, then $0.00325 | same. A MAU is anyone who signs in **or refreshes a token** in the cycle | [MAU usage](https://supabase.com/docs/guides/platform/manage-your-usage/monthly-active-users) | 2026-12-25 | confirmed |
| Pro: 8 GB disk, then $0.125/GB | same | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Pro: 250 GB egress, then $0.09 | same; cached 250 GB then $0.03 | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed |
| Pro: file storage 100 GB, then $0.021 or $0.125 | $0.0213 per GB | [pricing](https://supabase.com/pricing.md) | 2026-12-25 | confirmed $0.021; $0.125 wrong |
| Pro: 500 live connections or 10,000 | 500 **included** ($10 per 1,000 above); **limit** 10,000 | [realtime limits](https://supabase.com/docs/guides/realtime/limits) | 2026-12-25 | confirmed, both true |
| Pro: 5 M messages, then $2.50/M | same | [realtime pricing](https://supabase.com/docs/guides/realtime/pricing) | 2026-12-25 | confirmed |
| Pro: 500 messages per second (08) | 2,500 | [realtime limits](https://supabase.com/docs/guides/realtime/limits) | 2026-12-25 | wrong |
| Pro: 2 M function calls, then $2 or $0.60/M | $2 per million | [functions pricing](https://supabase.com/docs/guides/functions/pricing) | 2026-12-25 | confirmed $2; $0.60 wrong |
| Pro: backups | daily, last 7 days; point-in-time $100/month per 7 days | [backups](https://supabase.com/docs/guides/platform/backups) | 2026-12-25 | confirmed |
| Pro: spend cap on by default | yes. It covers MAU, egress, disk, function calls, realtime and logs; **not compute**. With it on, going over quota leads to a grace period and restriction, not a bill | [cost control](https://supabase.com/docs/guides/platform/cost-control) | 2026-12-25 | confirmed |
| Log ingestion (new, not in our files) | Free 1 GB, Pro 20 GB, then $0.50/GB; grace period "through the start of 2027" | [logs ingest](https://supabase.com/docs/guides/platform/manage-your-usage/logs-ingest) | 2026-12-25 | changed |

## 2. Firebase

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| Crashlytics free, no Blaze | "no charge ... even if you have several million users" (custom logs limited to 64 kB) | [plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | 2026-12-25 | confirmed |
| Analytics free | "Analytics: No-cost" | [pricing](https://firebase.google.com/pricing) | 2026-12-25 | confirmed |
| Cloud Messaging free | "Cloud Messaging (FCM): No-cost" | [plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | 2026-12-25 | confirmed |
| Remote Config free without limit | Listed under "products with a paid-tier". 100,000 fetches/day free; then $0.06 per 10,000 on Blaze, or throttling on Spark from day 31 after first exceeding | [Remote Config pricing](https://firebase.google.com/docs/remote-config/pricing) | 2026-12-25 | changed |
| Cloud Functions need the paid plan | "Access to Cloud Functions" is listed under Blaze only | [plans](https://firebase.google.com/docs/projects/billing/firebase-pricing-plans) | 2026-12-25 | confirmed |
| Realtime Database: 100 connections on Spark | 100 | [pricing](https://firebase.google.com/pricing) | 2026-12-25 | confirmed |

## 3. Cloudflare

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| Workers Free: 100k requests/day, 10 ms CPU | same | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | confirmed |
| Workers Paid: $5, 10 M requests, then $0.30/M | same; 30 M CPU-ms included, then $0.02/M; no egress charge | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | confirmed |
| Static files (balance file, web demo) | "Requests to static assets are free and unlimited" | [static assets](https://developers.cloudflare.com/workers/static-assets/billing-and-limitations/) | 2026-12-25 | confirmed (cost $0) |
| Pages Free: 500 builds, or 100 | 500 a month, 1 at a time; 20,000 files; **25 MiB per file** | [Pages limits](https://developers.cloudflare.com/pages/platform/limits/) | 2026-12-25 | confirmed 500 |
| Durable Objects on Free (conflict) | Available, SQLite-backed only: 100,000 requests/day, 13,000 GB-s/day, 100,000 rows written/day, 5 GB | [DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) | 2026-12-25 | confirmed |
| Durable Objects Paid: 1 M then $0.15/M | same; 400,000 GB-s then $12.50/M | [DO pricing](https://developers.cloudflare.com/durable-objects/platform/pricing/) | 2026-12-25 | confirmed |
| R2 free and paid (not in our files) | Free: 10 GB-month, 1 M writes, 10 M reads, egress free. Paid: $0.015/GB-month, rising to **$0.0185** on 2027-01-01 (existing subscriptions 2027-03-15) | [R2 pricing](https://developers.cloudflare.com/r2/pricing/) | 2026-12-25 | changed |
| Workers KV Free | 100,000 reads, 1,000 writes a day, 1 GB | [Workers pricing](https://developers.cloudflare.com/workers/platform/pricing/) | 2026-12-25 | confirmed (new) |

## 4. Godot and Unity

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| Godot current stable 4.8, 10 December | "4.8-stable, 10 December 2026" | [archive](https://godotengine.org/download/archive/) | 2026-12-25 | confirmed |
| Godot MIT | "permissive MIT license (also named Expat license)" | [licence](https://godotengine.org/license/) | 2026-12-25 | confirmed |
| Headless Android export | `--headless` with `--export-release <preset> <path>`; Gradle builds use OpenJDK 17 (higher also supported) | [command line](https://docs.godotengine.org/en/stable/tutorials/editor/command_line_tutorial.html), [Android export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_android.html) | 2026-12-25 | confirmed |
| C# limits | "cannot be exported to the web platform"; Android and iOS "experimental" | [C# docs](https://docs.godotengine.org/en/stable/tutorials/scripting/c_sharp/index.html) | 2026-12-25 | confirmed |
| Web export limit | Compatibility renderer, WebGL 2.0 only | [web export](https://docs.godotengine.org/en/stable/tutorials/export/exporting_for_web.html) | 2026-12-25 | confirmed (new) |
| 16 KB support since 4.5 | "Godot 4.5 supports this feature out of the box" (.NET needs .NET 9) | [4.5 notes](https://godotengine.org/releases/4.5/) | 2026-12-25 | confirmed |
| Unity Personal under $200,000 | "$200,000 USD for the most recent twelve (12) month period" | [Software Terms](https://unity.com/legal/editor-terms-of-service/software) | 2026-12-25 | confirmed |
| Terms updated 2026-11-16 | "Last updated: November 16, 2026" | [Software Terms](https://unity.com/legal/editor-terms-of-service/software) | 2026-12-25 | confirmed |
| AI-agent use needs a Build Server licence | s. 2.5: Build Server is "for the sole purpose of running automated processes on your Projects, including builds, testing, and tasks performed by AI agents acting on your behalf", without the Editor interface. "You may not use Unity Build Server with the Unity Personal tier" | [Software Terms](https://unity.com/legal/editor-terms-of-service/software) | 2026-12-25 | confirmed as worded in s. 2.5; a ban on all agent use was not found |
| (related) | "AI agents or other automated callers that you operate yourself are authorized when they access our Offerings through the Unity CLI" | [Terms of Service](https://unity.com/legal/terms-of-service) | 2026-12-25 | changed (nuance) |

## 5. Capacitor and plugins

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| Current major (07: 8.6 or 9?) | 9.2.1, 2026-12-22; 9.0.0 on 2026-11-30; MIT | [npm](https://registry.npmjs.org/@capacitor%2Fcore) | 2026-12-25 | changed: 9 is stable |
| Minimum Android | "API 26+ (Android 8 or later) is supported"; WebView Chrome 60+ | [Android docs](https://capacitorjs.com/docs/android) | 2026-12-25 | confirmed (new) |
| Defaults, Node | compileSdk 37, targetSdk 37, minSdk 26; Node 24+; R8 on in release builds | [9.0 guide](https://capacitorjs.com/docs/updating/9-0) | 2026-12-25 | confirmed Node 24, compileSdk 37 |
| Play target API | Since 2026-08-31 new apps and updates must target API 36+ (extension to 2026-11-01) | [target API](https://developer.android.com/google/play/requirements/target-sdk) | 2026-12-25 | confirmed |
| 16 KB deadline | "Starting February 1, 2027, if your app updates don't support 16 KB memory page sizes, you won't be able to release these updates" | [page sizes](https://developer.android.com/guide/practices/page-sizes) | 2026-12-25 | confirmed |
| Capacitor's own 16 KB statement | None in the docs pages read. Check the built .aab, including every plugin | [9.0 guide](https://capacitorjs.com/docs/updating/9-0) | 2026-12-25 | not found |
| R8 required by Play (new) | Capacitor docs: "Google Play will require code optimization for larger apps from February 2027" (second-hand) | [9.0 guide](https://capacitorjs.com/docs/updating/9-0) | 2026-12-25 | changed; check on Play's page |
| `native-purchases` uses Billing 9.1.0 | `billing_version = "9.1.0"` | [build.gradle](https://raw.githubusercontent.com/Cap-go/capacitor-native-purchases/main/android/build.gradle) | 2026-12-25 | confirmed |

All exist on npm. Read 2026-12-25. A peer range shows what the author declares, not that it was tested.

| Plugin | Latest | Published | `@capacitor/core` peer | Verdict |
|---|---|---|---|---|
| Ads: `@capacitor-community/admob` ([npm](https://registry.npmjs.org/@capacitor-community%2Fadmob)) | 9.1.2 | 2026-12-21 | >=9.0.0 | confirmed |
| Purchases: `@revenuecat/purchases-capacitor` ([npm](https://registry.npmjs.org/@revenuecat%2Fpurchases-capacitor)) | 15.5.1 | 2026-12-24 | >=8.0.0 | confirmed |
| Purchases, alternative: `@capgo/native-purchases` (MPL-2.0) ([npm](https://registry.npmjs.org/@capgo%2Fnative-purchases)) | 9.0.1 | 2026-12-11 | ^9.0.0 | confirmed |
| Purchases, other: `capacitor-plugin-cdv-purchase` ([npm](https://registry.npmjs.org/capacitor-plugin-cdv-purchase)) | 13.20.1 | 2026-12-11 | ^6, ^7, ^8 (**not 9**) | not proven on 9 |
| Local notifications: `@capacitor/local-notifications` ([npm](https://registry.npmjs.org/@capacitor%2Flocal-notifications)) | 9.0.1 | 2026-12-18 | >=9.0.0 | confirmed |
| Push: `@capacitor/push-notifications` ([npm](https://registry.npmjs.org/@capacitor%2Fpush-notifications)) | 9.0.3 | 2026-12-21 | >=9.0.0 | confirmed |
| Haptics: `@capacitor/haptics` ([npm](https://registry.npmjs.org/@capacitor%2Fhaptics)) | 9.0.0 | 2026-11-30 | >=9.0.0 | confirmed |
| Play Games: `@byvik/capacitor-play-games` ([npm](https://registry.npmjs.org/@byvik%2Fcapacitor-play-games)) | 0.1.1 | 2026-10-07 | >=8.0.0 | not proven on 9 |
| Play Games: `@idleflowgames/capacitor-play-games` ([npm](https://registry.npmjs.org/@idleflowgames%2Fcapacitor-play-games)) | 0.4.0 | 2026-12-11 | ^8.5.1 (**not 9**) | not proven on 9 |
| Play Games: `@modbender/capacitor-play-games` ([npm](https://registry.npmjs.org/@modbender%2Fcapacitor-play-games)) | 0.5.1 | 2026-11-21 | ^8.0.0 (**not 9**) | not proven on 9 |
| Play Games, old: `capacitor-play-games-services` ([npm](https://registry.npmjs.org/capacitor-play-games-services)) | 2.0.1 | 2023-07-04 | ^5.0.0 (stale) | not proven on 9 |
| Crashlytics: `@capacitor-firebase/crashlytics` ([npm](https://registry.npmjs.org/@capacitor-firebase%2Fcrashlytics)) | 9.0.0 | 2026-12-14 | >=9.0.0 | confirmed |
| Analytics: `@capacitor-firebase/analytics` ([npm](https://registry.npmjs.org/@capacitor-firebase%2Fanalytics)) | 9.0.0 | 2026-12-14 | >=9.0.0 | confirmed |
| In-app review: `@capacitor-community/in-app-review` ([npm](https://registry.npmjs.org/@capacitor-community%2Fin-app-review)) | 9.0.0 | 2026-12-19 | >=9.0.0 | confirmed |
| In-app review: `@capawesome/capacitor-app-review` ([npm](https://registry.npmjs.org/@capawesome%2Fcapacitor-app-review)) | 9.0.0 | 2026-12-14 | >=9.0.0 | confirmed |
| App update: `@capawesome/capacitor-app-update` ([npm](https://registry.npmjs.org/@capawesome%2Fcapacitor-app-update)) | 9.0.0 | 2026-12-14 | >=9.0.0 | confirmed |
| Preferences: `@capacitor/preferences` ([npm](https://registry.npmjs.org/@capacitor%2Fpreferences)) | 9.0.3 | 2026-12-21 | >=9.0.0 | confirmed |
| Filesystem: `@capacitor/filesystem` ([npm](https://registry.npmjs.org/@capacitor%2Ffilesystem)) | 9.0.0 | 2026-11-30 | >=9.0.0 | confirmed |
| SQLite: `@capacitor-community/sqlite` ([npm](https://registry.npmjs.org/@capacitor-community%2Fsqlite)) | 9.0.0 | 2026-12-14 | >=9.0.0 | confirmed |

## 6. Rendering and numbers

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| PixiJS current | 8.24.0, 2026-12-18, MIT | [npm](https://registry.npmjs.org/pixi.js) | 2026-12-25 | confirmed (new) |
| PixiJS renderers | WebGL, WebGPU and Canvas; automatic order in the package is webgl, webgpu, canvas | [README](https://raw.githubusercontent.com/pixijs/pixijs/dev/README.md), [npm](https://registry.npmjs.org/pixi.js) | 2026-12-25 | confirmed (new) |
| Phaser 4 since April 2026 | 4.0.0 on 2026-04-10; latest 4.3.0, 2026-12-10, MIT | [npm](https://registry.npmjs.org/phaser) | 2026-12-25 | confirmed |
| Phaser renderers | "WebGL and Canvas rendering" | [README](https://raw.githubusercontent.com/phaserjs/phaser/master/README.md) | 2026-12-25 | confirmed (new) |
| Which renderers work on Android WebView | No official statement read. **[G]** WebGL is the safe target; test on the phone | n/a | 2026-12-25 | not found |
| React + Pixi integration | `@pixi/react` 9.0.1, 2026-12-22; needs React >=19, pixi.js ^8.2.6 | [npm](https://registry.npmjs.org/@pixi%2Freact) | 2026-12-25 | confirmed: current |
| `break_infinity.js` maintained | 2.2.0, last published 2023-02-26, MIT | [npm](https://registry.npmjs.org/break_infinity.js) | 2026-12-25 | changed: quiet for almost 4 years |
| `break_eternity.js` maintained | 2.2.2, 2026-11-13, MIT; README of the older one calls it "the sequel" | [npm](https://registry.npmjs.org/break_eternity.js) | 2026-12-25 | confirmed: maintained |

## 7. GitHub Free

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| 2,000 free minutes (private repos) | Now money: "$12 USD" of compute a month, shared by all private repos of the account. $12 / $0.006 = 2,000 Linux 2-core minutes; Windows ($0.010) 1,200; macOS ($0.062) about 193 | [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | 2026-12-25 | changed (same for Linux) |
| Rounding | "rounds the minutes and partial minutes each job uses up to the nearest whole minute" | [runner prices](https://docs.github.com/en/billing/reference/actions-runner-pricing) | 2026-12-25 | confirmed |
| Linux price $0.006 or $0.008 | $0.006; arm64 $0.005 | [runner prices](https://docs.github.com/en/billing/reference/actions-runner-pricing) | 2026-12-25 | confirmed $0.006; $0.008 wrong |
| Windows $0.016, macOS $0.08 | $0.010 and $0.062 | [runner prices](https://docs.github.com/en/billing/reference/actions-runner-pricing) | 2026-12-25 | changed |
| Artifact storage 500 MB, cache 10 GB | 500 MB; cache 10 GB per repository | [Actions billing](https://docs.github.com/en/billing/concepts/product-billing/github-actions) | 2026-12-25 | confirmed |
| Branch protection on private repo, Free | Protected branches: public repos on Free; private needs Pro, Team or Enterprise | [protected branches](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches) | 2026-12-25 | not available |
| Rulesets on private repo, Free | same: public only on Free | [rulesets](https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets) | 2026-12-25 | not available |

## 8. RevenueCat, Kenney, Heroic Labs

| Claim | Exact figure or short quote | Link | Read | Verdict |
|---|---|---|---|---|
| RevenueCat free up to $2,500 or $1,000 | "Pay nothing for up to $2,500 in monthly tracked revenue" | [pricing](https://www.revenuecat.com/pricing/) | 2026-12-25 | confirmed $2,500; $1,000 wrong |
| 1% of all tracked revenue above | At $2,500: "we'll charge you $25". Tracked revenue is before the store's cut | [pricing](https://www.revenuecat.com/pricing/) | 2026-12-25 | confirmed |
| Kenney CC0, bundle $19.95 | kenney.nl answered 403 (curl) and did not resolve (WebFetch) | [kenney.nl](https://kenney.nl/support) | 2026-12-25 | not found (unverified) |
| Nakama Apache 2.0 | "Apache License Version 2.0" | [LICENSE](https://raw.githubusercontent.com/heroiclabs/nakama/master/LICENSE) | 2026-12-25 | confirmed |
| Heroic Cloud: no public price | The page's calculator computes 400 x server CPUs + 200 x database CPUs; smallest choice 1 + 1 = **$600/month**. A smaller development tier is mentioned without a price | [pricing](https://heroiclabs.com/pricing/) | 2026-12-25 | wrong: there is one |
| Satori from $1,800 or $600 | "Starts from $600/month" | [pricing](https://heroiclabs.com/pricing/) | 2026-12-25 | confirmed $600; $1,800 wrong |

## 9. Monthly online cost

The game runs offline. Online: cloud save, 3 war submissions a day, leaderboards, guild chat fetched only while open. No Realtime. Every traffic figure below is an assumption **[G]**; prices are from the tables above. Excluded: tax, store fees, ad and RevenueCat fees, chat translation or moderation, domain, developer accounts, people's time.

### Assumptions, per daily player per day

| Use | Count | Data sent to the phone |
|---|---|---|
| Sessions | 4 | |
| Cloud save: version check + upload | 4 + 4 calls | 4 x 1 KB + 4 x 0.5 KB = 6 KB |
| Full save download (new phone, conflict) | 0.1 x 20 KB | 2 KB |
| Sign-in token refresh | 4 | 4 x 2 KB = 8 KB |
| War submissions (edge function) | 3 | 3 x 1 KB = 3 KB |
| Guild and war screen | 4 | 4 x 3 KB = 12 KB |
| Leaderboard, 50 rows | 3 | 3 x 5 KB = 15 KB |
| Chat: 3 openings, each 10 KB history + 8 refreshes of 1 KB (every 15 s for 2 min) | 27 | 3 x 18 KB = 54 KB |
| **Total** | **about 49 requests** | **about 100 KB** |

- Monthly active (MAU) = 4 x daily players, all signed in: 4,000 / 40,000 / 400,000.
- Registered accounts after a year = 3 x MAU, 25 KB each (20 KB save + 5 KB rows). Database: 0.3 / 3 / 30 GB. Chat capped at 200 messages a guild, negligible.
- Log volume = 1 KB per request.
- Compute size: Micro ($10) at 1,000, Small ($15) at 10,000, Large ($110) at 100,000. Average load is daily x 49 / 86,400 = 0.6 / 6 / 57 requests a second. Not load-tested.

### Formulas

- Egress GB = daily x 100 KB x 30 / 1,000,000 = 3 / 30 / 300.
- Function calls = daily x 3 x 30 = 90,000 / 900,000 / 9,000,000.
- Log GB = daily x 49 x 30 x 1 KB / 1,000,000 = 1.5 / 14.7 / 147.
- Pro bill = 25 + compute - 10 + 0.00325 x max(0, MAU - 100,000) + 0.09 x max(0, egress - 250) + 0.125 x max(0, disk - 8) + 2 x max(0, calls in millions - 2) + 0.50 x max(0, log GB - 20).

### Result (US$ per month)

| Line | 1,000 daily | 10,000 daily | 100,000 daily |
|---|---|---|---|
| Plan + compute - credit | 25 | 30 | 125 |
| MAU over 100,000 | 0 | 0 | 975 |
| Egress | 0 | 0 | 4.50 |
| Disk | 0 | 0 | 2.75 |
| Function calls | 0 | 0 | 14 |
| Logs (from 2027 billing) | 0 | 0 | 63.50 |
| Cloudflare static balance/event file and web demo | 0 | 0 | 0 |
| Crashlytics, Analytics, Cloud Messaging | 0 | 0 | 0 |
| **Recommended (Pro)** | **$25** | **$30** | **about $1,185** |
| Cheapest possible | $0 (Free) | $30 | about $210 without per-user charges |

- **$0 at 1,000** fits the limits (0.3 of 0.5 GB, 3 of 5 GB egress, 4,000 of 50,000 MAU, 90,000 of 500,000 calls) but has no backups, can pause if traffic stops, logs exceed 1 GB (turn volume down), and the database has little room. Twice the egress (6 GB) would not fit.
- **$210 at 100,000** means not being billed per MAU, for example our own anonymous device token checked by our function instead of Supabase Auth. That is security work we would own **[G]**.
- At 100,000, turn the spend cap **off** or the project gets restricted over quota.
- Sensitivity at 100,000: MAU = 3 x daily gives $975 -> $650. Double the egress adds $27. One compute size up (XL, $210) adds $100. Realtime chat instead of refresh is not priced here.
- A second project in the same Pro organization (for example another app) adds its compute, from $10 a month. Free projects elsewhere count toward the limit of 2.

## Still unconfirmed

- Kenney licence and price (site refused).
- Capacitor or plugin 16 KB alignment; which renderers WebView really uses; any plugin's behaviour on a device.
- pixijs.com is outside the allowed hosts (not read).
- Play's R8 requirement and next target API on Google's own pages.
- Every traffic, size and compute assumption in section 9.
- Not rechecked here: Play fees, AdMob, moderation and translation prices, law and store policy items in file 12.
