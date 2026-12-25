# Tech stack, architecture and deployment

Pages read 2026-12-25. **[S]** = read on the page. **[2]** = search summary or second-hand. **[G]** = my inference. Prices appear only where they decide something.

## The ten things that matter for our game

1. **Recommendation: TypeScript + React (menus) + PixiJS (kitchen view), wrapped with Capacitor.** Runner-up: **Godot 4.8**. **[G]**
2. An idle game is mostly menus, numbers and a small animated scene. A web stack draws that well, and Claude Code can test nearly all of it in a container with no screen (Vitest, Playwright screenshots). **[G]**
3. **16 KB deadline: from 2027-02-01, updates without 16 KB page support cannot be released** ([Android](https://developer.android.com/guide/practices/page-sizes)) **[S]**. Use current tools and SDKs from the first commit.
4. **Target Android 16 (API 36)** for new apps and updates since 2026-08-31 ([Android](https://developer.android.com/google/play/requirements/target-sdk)) **[S]**.
5. **Play Billing:** version 8 is accepted until 2027-08-31, version 9 until 2028-08-31 ([Android](https://developer.android.com/google/play/billing/deprecation-faq)) **[S]**. Start on 9.
6. **A new personal Play account needs 12 testers opted in for 14 days in a row** before production ([Play Help](https://support.google.com/googleplay/android-developer/answer/14151465)) **[2]**. Recruit 15 to 20, early.
7. **The game logic is a pure, deterministic TypeScript package** with no screen, clock or random calls of its own. Offline earnings, tests, balancing bots and later anti-cheat all reuse it. **[G]**
8. **Offline versions need no server.** Later online: **Supabase** (already known to the project), with guild and war rules in server code. **[G]**
9. **An offline save can never be trusted.** Competitive scores must be earned from online launch onward and checked by the server. **[G]**
10. **Balance numbers live in data files**, so they can be tuned without touching code, and later without a store release. **[G]**

## 1. Engine comparison

| | TS + Pixi/Phaser + Capacitor | Godot 4.8 | Unity 6 | Flutter + Flame | Defold | Kotlin + libGDX |
|---|---|---|---|---|---|---|
| Agent builds and tests without an editor **[G]** | Best: all text, browser screenshots | Good: text scenes, but visual layout is harder to write blind | Weakest: editor-centred, licence needed in CI | Good: all code, golden-image tests | Good: text files, command-line builder | Good: all code |
| Headless signed .aab **[G]** | Gradle, already done here for APK | Command-line export with Gradle | Possible, licence friction | `flutter build appbundle` | `bob` tool | Gradle |
| 2D on cheap phones **[G]** | Adequate if careful (WebView) | Good | Good | Good | Very good | Very good |
| Download size **[G]** unless said | About 5 to 15 MB | About 25 to 40 MB; empty arm64 25 MB **[2]** | 30+ MB; empty 32 MB **[2]** | About 10 to 20 MB | Smallest, empty 2.6 MB **[2]** | About 5 to 18 MB |
| Store plugins | Community, several choices | Community | Best, mostly official | Mostly official (Google/Flutter) | Official-foundation extensions | You write the glue |
| Licence | MIT and free | MIT and free | Free under $200k; see below | BSD/MIT, free | Free, source-available | Apache, free |
| iPhone later **[G]** | Yes, same code | Yes | Yes | Yes | Yes | Weaker |

Size figures come mainly from [Defold's own comparison](https://defold.com/product/), so treat them with caution **[2]**.

### Notes and plugin evidence

**Capacitor (recommended)**
- The existing Kitchen Inventory Android app is a hand-written Java wrapper, not Capacitor, so its Gradle and signing steps carry over but its bridge code does not **[S]** (`android/README.md`).
- Billing: [Cap-go native-purchases](https://github.com/Cap-go/capacitor-native-purchases) declares Billing **9.1.0** in its [build file](https://raw.githubusercontent.com/Cap-go/capacitor-native-purchases/main/android/build.gradle), MPL-2.0 **[S]**. Its README still says "7.x", so check the built manifest. RevenueCat's plugin is an alternative (not checked).
- Ads and consent: [@capacitor-community/admob](https://github.com/capacitor-community/admob) has rewarded ads, server-side verification and Google's consent form (UMP) **[S]**. Version 9.x is for Capacitor 9, 8.x for Capacitor 8 **[S]**.
- AppLovin: no official Capacitor plugin found **[2]**. Start with AdMob; AppLovin can be added as an [AdMob mediation adapter](https://developers.google.com/admob/android/mediation/applovin) in Gradle **[G]**.
- Play Games sign-in: community only, for example [byVik/capacitor-plugins](https://github.com/byVik/capacitor-plugins) (sign-in, leaderboards, saved games) **[2]**. This is the weakest link. A 200-line Kotlin plugin of our own is the fallback **[G]**.
- Notifications (Capacitor local notifications), analytics and Crashlytics (Capawesome Firebase plugins): exist, not checked today **[G]**.
- Performance: no trustworthy low-end Android benchmark of PixiJS against Phaser 4 was found. Sources agree garbage collection and overdraw matter more than the renderer at hundreds of sprites **[2]**. PixiJS is smaller and only draws; Phaser (v4 since April 2026 **[2]**) is a full game framework. React already handles menus, so PixiJS is enough **[G]**.

**Godot 4.8 (runner-up)**
- 4.8-stable is dated 10 December ([releases](https://github.com/godotengine/godot/releases)) **[S]**. 16 KB support is built in since 4.5 ([PR](https://github.com/godotengine/godot/pull/106358)) **[2]**.
- Billing: [official-community plugin 3.3.0](https://github.com/godot-sdk-integrations/godot-google-play-billing/releases) uses Billing **9.1.0** **[S]**.
- Ads: [Poing AdMob](https://github.com/poingstudios/godot-admob-plugin) with rewarded and consent **[2]**. AppLovin's official Godot plugin looks stale (April 2025) **[2]**.
- Play Games: [godot-play-game-services](https://github.com/godot-sdk-integrations/godot-play-game-services) 3.1.0 **[2]**, stronger than Capacitor's options. Crashlytics and analytics plugins: not checked.
- Headless mode has no renderer: logic tests run headless, screenshots need a virtual display (xvfb + Mesa) ([example](https://github.com/laaielichter/Godotwright/pull/63)) **[2]**.
- Cost of choosing it: new language (GDScript), nothing reused from Kitchen Inventory **[G]**.

**Unity 6 (rejected)**
- Personal is free under $200,000 of revenue and funding over 12 months; terms updated 2026-11-16 ([terms](https://unity.com/legal/editor-terms-of-service/software)) **[2]**.
- The same summary says build-server use now covers tests and **tasks run by AI agents**, and that Build Server cannot be used with Personal **[2]**. That is exactly our way of working. Read the terms before ever reconsidering.

**Flutter + Flame:** solid, with official purchase and ad packages ([games toolkit](https://docs.flutter.dev/resources/games-toolkit)) **[2]**. It means learning Dart and reusing little. Third choice. **[G]**

**Defold:** tiny and fast; [extension-iap](https://github.com/defold/extension-iap/releases) and [extension-admob](https://github.com/defold/extension-admob/releases) are maintained **[2]**. Lua, smaller community, less agent familiarity **[G]**.

**libGDX:** maintained (1.14.2, May 2026) **[2]**, but UI, ads and sign-in are largely hand-built. Poor fit for a menu-heavy game **[G]**.

### When to switch to the runner-up
Build a **one-week spike** first **[G]**: 60 animated sprites, a scrolling upgrade list updating 10 times a second, one rewarded test ad and one test purchase, on the owner's phone and the cheapest phone available. Keep Capacitor if it holds 50+ fps, starts in under 3 s and both plugins work. Otherwise move to Godot.

## 2. Offline architecture

```text
packages/sim      pure TS: state + actions + elapsed time -> new state. No DOM, no Date, no Math.random
packages/data     balance tables (JSON), checked by a zod schema
apps/game         React menus, Pixi scene, storage, ads, billing (each behind an interface)
android/          Capacitor project
```

**Deterministic simulation [G]**
- API: `step(state, ticks, data)` and `apply(state, action, data)`. Time in whole ticks (for example 100 ms). Random numbers from a seeded generator kept in the state.
- Offline progress is computed in closed form or in large steps, with a cap (8 to 12 h, extendable as a reward). Test: 1 step of 1,000 ticks equals 1,000 steps of 1.
- Balancing: a headless bot plays 30 simulated days in seconds, and CI fails if the first prestige lands outside its target window.

**Big numbers [G]**
- Plain `number` is exact to about 9×10^15 and overflows near 1.8×10^308. Idle games pass the first quickly.
- Use a mantissa/exponent type such as [break_infinity.js](https://github.com/Patashu/break_infinity.js) from day one, wrapped in our own `Num` module. Store as strings. Switching later means rewriting the sim.

**Save format [G]**
```json
{"v":3,"created":"…","savedAt":1798200000000,"seq":812,"data":{…},"sum":"sha256…"}
```
- Migrations are a chain `1→2→3`, never edited once released. CI keeps a real save from every released version and loads it.
- Write atomically to app storage (Capacitor Preferences or Filesystem, not bare `localStorage`, which the system can clear). Keep the last 3 good copies.
- Unknown newer version: refuse to overwrite and ask the player to update. Keep unknown fields.
- Export/import code in settings, as a support tool.
- Turn on Android Auto Backup for the save file, free recovery on a new phone.

**Clock cheating [G]**
- While running, use the monotonic clock. Across restarts, wall clock: negative gap gives zero earnings, gap is capped, remember the highest time seen.
- With a connection, compare against a server time header. Do not punish: offline, a changed clock only hurts the player's own game.
- Daily rewards keyed on the highest day seen, so rolling back gives nothing.

**Cloud save [S] for the API**
- Play Games [Saved Games](https://developer.android.com/games/pgs/android/saved-games) stores bytes, caches offline, and hands back both versions on conflict. Show the player both (playtime, progress) and let them choose. Do not pick "newest" silently. Needs the Play Games plugin, so it can come after version 1.

## 3. Backend for the online part

Needs: accounts, guilds, weekly war scores, leaderboards, chat, regions.

| Option | Fit | Free limits | Verdict |
|---|---|---|---|
| **Supabase** | SQL suits guilds, ranks and weekly resets; row security, Realtime chat, cron, functions | 500 MB, 50k monthly users, 200 live connections, 2M messages, pauses after a week idle, 2 projects ([pricing](https://supabase.com/pricing)) **[2]** | **Recommended** |
| Cloudflare Workers + Durable Objects | One object per guild or chat room is very natural; placed near players | 100k requests/day, 100k rows written/day, 5 GB ([limits](https://developers.cloudflare.com/durable-objects/platform/limits/)) **[2]** | Best add-on for chat if Supabase's 200 connections bind |
| Firebase | Good SDKs; NoSQL makes ranks awkward | 50k reads, 20k writes per day ([pricing](https://firebase.google.com/pricing)), Realtime DB 100 connections ([limits](https://firebase.google.com/docs/database/usage/limits)) **[2]**; Cloud Functions need the paid plan **[G]** | No |
| Nakama | Guilds, chat, leaderboards, tournaments built in; Apache 2.0 | Self-host only; you run a server ([site](https://heroiclabs.com/pricing/)) **[2]** | Too much operations for a solo beginner |
| PlayFab | Game services ready-made | Free tier cut in 2026, sources conflict (1,000 lifetime accounts?) **[2]** | No |

**Fit details [G]**
- Weekly war: tables `guild`, `member`, `war`, `contribution(player, war, points, day)`. A scheduled job matches guilds Monday, closes Sunday, writes rewards. Leaderboards are indexed queries cached for a minute.
- **200 connections is the first wall.** Do not hold a live connection outside the chat screen. Poll scores every 30 to 60 s. Keep the last 100 chat messages per guild.
- Chat needs, before launch: rate limit, word filter, report, block, delete (Play requires moderation for user content **[G]**).
- **Regions:** one database in one region. 200 ms is fine for an idle game. A "server" for players is a `world_id` column (separate leaderboards per world), not a separate deployment.
- Free projects pausing is unacceptable for a live game: budget the paid plan at online launch.
- Keep the Kitchen Inventory project and the game's in separate projects; note the 2-free-project limit.

### Anti-cheat for a game that began offline [G]
1. Offline progress stays personal. Never rank lifetime totals from uploaded saves.
2. War points come from **time-boxed weekly goals** that start at zero and are **normalised** to the player's own production (for example "minutes of your output delivered"), with a daily cap.
3. The client sends actions or summaries; the server rejects impossible rates using the same `sim` package in a function.
4. Purchased multipliers are read from the server's ledger, never from the save.
5. [Play Integrity](https://developer.android.com/google/play/integrity/setup) (10,000 requests/day by default **[2]**) on war submissions only, as a signal rather than a hard block.
6. Flag outliers and remove them from boards quietly; keep a reset tool.

### Purchase validation ([Android](https://developer.android.com/google/play/billing/security)) **[S]**
- Send `purchaseToken` to the server; use it as a unique key (not `orderId`).
- Check with the Play Developer API; grant only when `PURCHASED`; handle `PENDING`.
- Acknowledge or consume. **Unacknowledged purchases are refunded after 3 days.**
- Poll the Voided Purchases API and claw back refunds.

**Offline versions [G]:** no server, so verify with the billing library on the phone, acknowledge immediately, restore "no ads" by querying purchases at start. Some piracy is accepted. One small Supabase or Cloudflare function can add server checks before online launch. Rewarded ads: grant only on the "rewarded" event, not on "closed" **[S]** ([plugin](https://github.com/capacitor-community/admob)); server-side ad verification comes with online.

## 4. Deployment

### Tracks
| Track | Use | Wait |
|---|---|---|
| Internal (up to 100 testers **[G]**) | Every build for the owner | Usually minutes **[2]** |
| Closed | The 12-tester/14-day test | First review can take up to 7 days or more **[2]** |
| Open | Optional public beta, soft launch | Hours to days **[2]** |
| Production | Staged 10% → 25% → 50% → 100% over 3 to 5 days | Plan 1 to 3 days for updates, allow 7 **[G]** |

- Production access review after the closed test: usually 7 days or less ([help](https://support.google.com/googleplay/android-developer/answer/14151465)) **[2]**. Budget **4 to 6 weeks** from first upload to public **[G]**.
- [Staged rollouts](https://support.google.com/googleplay/android-developer/answer/6346149) apply to updates only. Halting stops new installs of that version; phones that have it keep it **[2]**. [A 100% release can also be halted](https://support.google.com/googleplay/android-developer/answer/16285429), not the first one **[2]**.
- **There is no downgrade.** Fix forward with a higher version code **[G]**.

### Updates on the phone
- [In-app updates](https://developer.android.com/guide/playcore/in-app-updates): **flexible** (background) or **immediate** (blocking) **[S]**. Set priority 0 to 5 at upload (`inAppUpdatePriority`) ([action](https://github.com/r0adkll/upload-google-play)) **[2]**.
- **Forced minimum version:** remote file holds `minVersionCode`; older builds show an update screen. Needs a connection; offline players continue **[G]**.

### Changes without a store release
- Policy: no downloading executable code (dex, JAR, .so) from outside Play; interpreted code such as JavaScript in a WebView is excepted, but must not break policies ([policy](https://support.google.com/googleplay/android-developer/answer/16559646)) **[2]**.
- **Our rule [G]:** remote **data only** (balance numbers, event calendar, texts, feature switches) as a signed JSON file on free static hosting. Cache it, keep the bundled copy as fallback, validate against the schema, never let it change a price or what was already bought. Ship event art in the app and switch it on by date.
- Web-code live updates (Capacitor live update tools) are possible but skip the tested release path. Not for version 1.

### Versions and compatibility [G]
- `versionName` = `1.4.2` (by hand), `versionCode` = CI run number (as Kitchen Inventory does **[S]**, `android/app/build.gradle.kts`).
- Separate numbers for save format, balance data and server API.
- Saves migrate forward only. Data files declare `minVersionCode`.
- Database (online): hand-written Supabase migrations, tested locally, deployed by CI. **Expand, then contract**: add first, remove only after the forced minimum version passes. Old apps stay around for weeks.

### GitHub Actions pipeline [G]
1. **Every pull request:** lint, typecheck, sim tests, save-migration tests, balance bot, data schema check, web build, Playwright run with screenshots at 360×800 uploaded as artifacts, independent review (reuse Kitchen Inventory's).
2. **Android check** (when native or dependencies change): `bundleRelease`, check target API, Billing version and 16 KB alignment (`bundletool dump config`, `zipalign -c -P 16`) **[S]** ([Android](https://developer.android.com/guide/practices/page-sizes)).
3. **Nightly or pre-release:** emulator smoke test on Ubuntu with KVM ([runner action](https://github.com/marketplace/actions/android-emulator-runner)) **[2]**. Watch minutes: private repos have 2,000 free a month (noted in Kitchen Inventory's workflow) **[S]**.
4. **Merge to main:** signed `.aab` uploaded to the internal track with [upload-google-play](https://github.com/r0adkll/upload-google-play).
5. **Manual button:** promote to closed or production with a rollout fraction; another to halt.
6. Store listing text and notes (French and English) kept in the repo.

Setup only the owner can do: Play account (one-time $25 plus identity check, [details](https://developer.android.com/developer-verification)) **[2]**, **upload the very first .aab by hand** ([action README](https://github.com/r0adkll/upload-google-play)) **[2]**, create the service account, add the key as GitHub secrets. Use Play App Signing so a lost upload key can be reset **[G]**.

Crash reports: Crashlytics plus Play Console vitals, with the version and save format attached **[G]**.

### Phone testing and iPhone [G]
- Owner installs from the internal track (needed for real billing and test ads). A web preview link serves for quick looks.
- iPhone later: add the Capacitor iOS project, macOS CI runners, Apple's yearly fee, StoreKit (the purchase plugin covers it), and replace Play Games with Game Center or own sign-in. Keep all store services behind interfaces now; do nothing else.

## Unsure or not found

- **Blocked in this container:** support.google.com, supabase.com, unity.com, developers.cloudflare.com, firebase.google.com and godotengine.org could not be opened. Their facts are **[2]**.
- Capacitor's current major version: results disagreed (8.6 with 9 in alpha, against plugins already at 9). Check `npm view @capacitor/core version` before starting; Capacitor 9 asks for Node 24 and compileSdk 37 ([README](https://github.com/Cap-go/capacitor-native-purchases)) **[S]**.
- Play Games, Crashlytics, analytics and notification plugins for Capacitor: maturity not verified on their pages.
- App sizes and cheap-phone performance: estimates; the spike settles them.
- Whether every ad and Play Games SDK in the final app is 16 KB aligned: check the built .aab.
- Unity's AI-agent wording: read from a summary only.
- Supabase Pro live-connection limit: sources say 500 and 10,000.
- Review times come from blogs and vary.
- Play's next target API (likely API 37 around August 2027) not announced in anything read.

## Sources

Read directly: [16 KB pages](https://developer.android.com/guide/practices/page-sizes) · [target API](https://developer.android.com/google/play/requirements/target-sdk) · [Billing deprecation](https://developer.android.com/google/play/billing/deprecation-faq) · [billing security](https://developer.android.com/google/play/billing/security) · [in-app updates](https://developer.android.com/guide/playcore/in-app-updates) · [Saved Games](https://developer.android.com/games/pgs/android/saved-games) · [Godot releases](https://github.com/godotengine/godot/releases) · [Godot billing releases](https://github.com/godot-sdk-integrations/godot-google-play-billing/releases) · [native-purchases](https://github.com/Cap-go/capacitor-native-purchases) · [admob plugin](https://github.com/capacitor-community/admob) · Kitchen Inventory `android/`, `.github/workflows/android.yml`, `docs/ARCHITECTURE.md`.

Search summaries: the other links above.
