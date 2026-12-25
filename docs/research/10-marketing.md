# 10. Launch, benchmarks and marketing

Written 2026-12-25. Tags: **[S]** read on the source page, **[2]** search summary or second-hand, **[G]** my guess or inference. `support.google.com` and `play.google.com` are blocked in this session, so **no official page was opened: there are no [S] facts here**. Check the Google rules on the live pages before acting. Money is in US dollars unless noted.

## The ten things that matter for our game

1. A new personal Play account needs a closed test with **at least 12 testers opted in for 14 days in a row** before production. **[2]** ([help page](https://support.google.com/googleplay/android-developer/answer/14151465)) Recruit 20 to 25. **[G]**
2. A **monetized personal account shows the full legal address** on Google Play. **[2]** ([help page](https://support.google.com/googleplay/android-developer/answer/13628312)) Decide before creating the account.
3. Retention decides everything. Proposed "go" line: **D1 ≥ 35%, D7 ≥ 12%, D30 ≥ 4%**. **[G]**
4. Judge nothing on fewer than **about 500 new players from outside your circle** (about 1,000 for D30 and spending). **[G, computed below]**
5. Crash rate under **1.09%** and ANR under **0.47%** of daily users, or Play may show the game less. **[2]** ([vitals](https://developer.android.com/google/play/vitals))
6. r/incremental_games is the best free channel for this genre, and it can be used only a few times. **[G]**
7. A web demo on itch.io is a cheap second door and an early retention test. **[G]**
8. Short videos are a lottery: keep them cheap and do not plan installs from them. **[G]**
9. $100 to $500 of ads buys a small retention sample or a creative test, not growth. **[G]**
10. Most solo games get almost no players. Cap the time spent before the first gate. **[G]**

## 1. From private test to launch

**Accounts**
- *Personal*: a one-time $25 fee **[2]** ([guide](https://trystorewatch.com/blog/google-play-developer-account)), ID check, and the 12-tester rule (accounts created after 2023-11-13). The 14 days must be consecutive; testers who leave early do not count. **[2]** Google reduced the number from 20 to 12 in December 2024. **[2]** ([Android Authority](https://www.androidauthority.com/google-play-app-testing-requirement-3510580))
- *Organization*: exempt from the testing rule, needs a D-U-N-S number (can take up to 30 days), and shows the legal address, D-U-N-S, email and phone. **[2]** ([TestersHQ](https://testershq.com/blog/google-play-developer-verification-duns-number))
- Public on a personal account: legal name, country, developer email, plus the full address once monetized. The developer (studio) name can differ from the legal name. **[2]**
- Options for the address: accept it; or register a business with a business address and use an organization account. A personal account can reportedly be converted to organization, not the reverse. **[2]** Whether a rented mailing address is accepted: not found.

**Order of tracks**
1. *Internal test*: yourself and a few phones, at once. **[G]**
2. *Closed test*: 14 days, then apply for production access. Review is often about 7 days, sometimes longer. **[2]** ([App Growth Kit](https://appgrowthkit.com/blog/google-play-closed-testing/)) Collect tester feedback and ship 1 or 2 updates, because the application asks how testing went. **[G]**
3. *Open test*: only after production access. **[2]** Anyone can join from a link.
4. *Pre-registration*: up to 90 days per country, one optional reward that cannot be edited later, also locked until the testing rule is met. **[2]** ([help](https://support.google.com/googleplay/android-developer/answer/9859047), [guide](https://dev.to/playconsolestore1/google-play-pre-registration-campaigns-a-developers-setup-guide-4n7h)) Worth it only with a small audience already: use 3 to 4 weeks, reward a cosmetic. **[G]**
5. *Soft launch*: a production release limited to some countries. **[G]** Common test markets: Canada (US stand-in), Australia, New Zealand, Philippines. **[2]** ([PocketGamer.biz](https://www.pocketgamer.biz/feature/60621/soft-launch/entry/2/)) For us: Canada, Australia, New Zealand, plus the Philippines for cheap volume; widen after the gate. **[G]**
6. *Staged rollout*: for **updates**, not the first release **[G, from memory, verify]**. Use 10% → 50% → 100% over 3 to 5 days, halting if vitals worsen. **[G]**

**Programs**

| Program | State | For us |
|---|---|---|
| Indie Games Fund | 2026 round was for Africa (closed 31 July 2026); a Latin America round existed in 2025 **[2]** ([Google](https://developer.android.com/blog/posts/google-play-launches-the-first-indie-games-fund-in-africa)) | Not eligible **[G]** |
| Indie Games Accelerator | Latest cohort found was 2024; no 2025/2026 call found **[2]** ([Google blog](https://developers.googleblog.com/grow-your-game-on-google-play-with-the-indie-games-accelerator-submissions-now-open/)) | Do not plan on it |
| Play Pass | Developers can express interest **[2]** ([programs](https://play.google.com/console/about/programs/)) | Subscribers get no ads or IAP, which fits our model poorly **[G]** |
| Featuring | Requests go through promotional content in Play Console, no guarantee; some guides mention an indie corner form (team ≤ 15, rating ≥ 3.8) **[2]** ([Google guide](https://google.play/business/guides/featuring/), [guide](https://asomobile.net/en/blog/app-store-and-google-play-featuring-2026-how-to-get-into-editorial-collections/)) | Ask at week 4+ once rating is good; a bonus, not a plan |

## 2. Benchmarks and gates

**Published figures**

| Measure | Figure | Source and date |
|---|---|---|
| Median D1 / D7 / D30, all mobile games | about 22% / 4% / under 1% | GameAnalytics, 2025 data, second-hand **[2]** ([summary](https://gameindustrylibrary.com/documents/mobile-pc-gaming-benchmarks-2026)) |
| Top 25% D1, Android | 25 to 27% | same **[2]** |
| Sim / tycoon / idle D1 / D7 / D30 | 35–45% / 14–22% / 6–11% | unnamed secondary genre table in a search summary, weak **[2]** (possibly [AppAgent](https://appagent.com/blog/mobile-game-retention-benchmarks/)) |
| "Good" generic D1/D7/D30 | 35 / 15 / 5 | Playio, 2026 **[2]** ([link](https://blog.playio.co/d1-d7-d30-retention-benchmarks-2026)) |
| Median sessions per day / daily playtime | 3.8–3.9 / about 12 min | GameAnalytics 2026, all games **[2]** ([report](https://www.gameanalytics.com/reports/2026-mobile-pc-gaming-benchmarks)) |
| Lifetime payer share, free games | 2–5% | vendor roundups, 2025 **[2]** ([Omega Point](https://omegapoint.systems/benchmarks/iap-conversion-payer)) |
| Share of daily players watching a rewarded ad | 17% to 42% (single cases; Kongregate advises ≥ 30%) | **[2]** ([Kongregate](https://www.kongregate.com/en/pages/best-practices-in-game-ads), [Gamigion](https://www.gamigion.com/idle/)) |
| Vitals "bad behaviour" | crash 1.09%, ANR 0.47% of daily users; 8% on one phone model | Google docs **[2]** ([vitals](https://developer.android.com/google/play/vitals)) |
| Rating | apps under 3.0 reportedly left out of top charts; below 4.0 conversion drops sharply | **[2]** ([RevenueCat](https://www.revenuecat.com/blog/growth/why-ratings-and-reviews-in-aso-are-more-important-than-ever/), [AppsFlyer](https://www.appsflyer.com/blog/tips-strategy/app-ratings-reviews)) |

Idle-specific session length and payer conversion: not found.

**Gates** (all thresholds are **[G]**), read 30 days after soft launch and again at week 12:

| Measure | Go (build online) | Fix (one more offline version) | Stop |
|---|---|---|---|
| D1 | ≥ 35% | 25–35% | < 25% |
| D7 | ≥ 12% | 7–12% | < 7% |
| D30 | ≥ 4% | 2–4% | < 2% |
| Sessions per day / minutes per day | ≥ 4 / ≥ 15 | 3–4 / 8–15 | < 3 / < 8 |
| Store rating (≥ 50 ratings) | ≥ 4.4 | 4.0–4.4 | < 4.0 |
| Payers (30-day cohort) | ≥ 1.5% | 0.5–1.5% | < 0.5% |
| Rewarded ad, share of daily players | ≥ 35% | 20–35% | < 20% |
| Crash / ANR | < 0.5% / < 0.25% | up to 1.09% / 0.47% | above: fix before marketing |

How to decide:
- **Go**: D1 and D7 both "go", nothing in "stop" except money. Weak money with strong retention means fix the shop, not stop.
- **Fix**: at most two rounds of 4 to 6 weeks, each changing one thing (first session, offline earnings, prestige pacing).
- **Stop**: D1 or D7 still in "stop" after two rounds. Leave the game on sale and build no server.
- Also require pull: before guilds and chat, **at least 300 daily players** and 20 people asking for social features. Guild wars with 50 daily players are empty. **[G]**
- D30 is judged last and never alone.

**How many players.** 95% margin of error = 1.96 × √(p(1−p)/n). **[G: standard statistics]**

| New players in the cohort | D1 at 35% | D7 at 12% | D30 at 4% | Payers at 2% |
|---|---|---|---|---|
| 100 | ±9 pts | ±6 | ±4 | ±3 |
| 500 | ±4 | ±3 | ±1.7 | ±1.2 |
| 1,000 | ±3 | ±2 | ±1.2 | ±0.9 |
| 3,000 | ±1.7 | ±1.2 | ±0.7 | ±0.5 |

Under 200 players, only watch for disasters and read comments. Exclude friends and testers. Report each source (Reddit, search, ads, country) separately: Reddit fans of the genre will retain better than random installs. **[G]** A D30 figure needs players who installed 30 or more days ago.

**Measurement.** "Offline" must still mean *playable* offline with analytics queued and sent later (for example Firebase Analytics), with a privacy policy, the Play data safety form and Québec privacy duties (Law 25) handled. Log: first open, tutorial step, session start and end, prestige, ad offered and watched, purchase. **[G]**

## 3. Store page

- Title: 30 characters. Short description: 80. Full: 4,000. No "best", "free", rankings, emojis or keyword stuffing in title or icon; this also applies to translations. **[2]** ([Google](https://support.google.com/googleplay/android-developer/answer/9898842), [practices](https://support.google.com/googleplay/android-developer/answer/13393723))
- Title pattern: "Name: Idle Cooking" (name + genre words). Put "idle", "incremental", "clicker", "cooking", "restaurant", "offline" naturally in the descriptions. In French: "jeu idle", "cuisine", "restaurant", "incrémental", "hors ligne". **[G]**
- Icon: one big readable object with a face or flame, no text; test at phone size. **[G]**
- Screenshots: first two show the payoff (kitchen full, numbers climbing), then "earns while you're away", prestige, collection; one short caption each, per language. **[G]**
- Video: 20 to 30 s of real play, understandable muted. Skip if weak. **[G]**
- **Experiments**: up to 2 variants against the current page; one default test or up to 5 localized ones at once; 90–99% confidence; stop automatically after 6 months. **[2]** ([guide](https://dev.to/playconsolestore1/google-play-store-listing-experiments-a-practical-ab-testing-guide-4f8i), [second guide](https://blog.playio.co/store-listing-experiments-custom-product-pages-games))
- To detect a lift from 25% to 30% store conversion needs about **1,250 visitors per variant** (80% power). **[G, computed]** With low traffic: one bold test at a time, icon first.
- Localisation: English and Canadian French from day one, plus French (France) reusing most text. Watch per-country rating and conversion; add Portuguese (Brazil), German or Spanish only if installs show demand. **[G]**
- Reviews: use Google's in-app review prompt after a good moment (first prestige, day 3+). It has a quota and tells the app nothing; do not put it behind a button. **[2]** ([docs](https://developer.android.com/guide/playcore/in-app-review)) Never reward a review. **[G]**

## 4. Free players

| Channel | How | Realistic expectation |
|---|---|---|
| r/incremental_games (about 190k–199k members **[2]**) | One launch post, honest dev story, web link plus Play link, answer every comment; later only real updates. Sources disagree; one says one promotion a week, announcements excluded **[2]** ([directory](https://subriff.com/subreddits-that-allow-self-promotion)). **Read the sidebar first.** | Best single spike. A game reportedly went from about 60 downloads to 200+ in a day after a post **[2]** ([Flufftopia](https://www.gamedeveloper.com/business/flufftopia-postmortem-an-itch-io-game-by-the-numbers)) |
| r/AndroidGaming | [DEV] tag; rules conflict (allowed with limits vs. moderator permission) **[2]** ([rules list](https://threadfox.vip/rules/for/games)). Ask the moderators. | Broader, weaker fit **[G]** |
| itch.io web demo | Capped demo, tags idle / incremental / clicker, button to Play | One web demo: 0 to 10,000 Steam wishlists in 3 weeks, credited to tags, free web play and YouTubers (an outlier) **[2]** ([devlog](https://greenpixels.itch.io/gamblers-table/devlog/945763/wishlists-0-to-10000-in-just-three-weeks-)). Another demo week: players 378 → 561 **[2]** ([Neon Quarry](https://incrementalfoundry.itch.io/neon-quarry/devlog/1886523/numbers-going-up-week-3)) |
| TikTok / Shorts / Reels | 2 a week, same clip to all three, one hook: "my kitchen now cooks 1e12 soups" | Neon Quarry's TikTok followers went 318 → 321 in demo week **[2]**. A hit: Secret Shuffle, about 6.9M views and 130k installs (not an idle game); Tiny Terraces about 1.1M Shorts views **[2]** ([compilation](https://script2shorts.app/blog/get-more-game-downloads), attribution not checked) |
| YouTubers / streamers | 15 to 30 small idle channels: personal two-line mail, APK/web link, 20 s clip. Directory: [topincrementalgames.com/creators](https://www.topincrementalgames.com/creators) | Expect 1 to 3 videos **[G]**. One game saw about 13 small and mid creators play its demo, about 200 wishlists in week one **[2]** ([The Main Menu](https://cat-dev.itch.io/the-main-menu/devlog/1781582/week-18-200-wishlists-in-a-week-and-a-lot-of-streams)) |
| Discord | Small server once 30+ people ask; join genre servers as a member first | Retention and bug reports, not acquisition **[G]** |
| Press | One-page press kit; mobile game sites and Québec tech or culture media, local angle in French | Low odds, low cost **[G]** |
| Cross-promotion | Swap a "friend's game" card with another indie idle developer at similar size; rewarded and optional | Useful only with players to trade **[G]** |

Posting rule: disclose you are the developer, never use extra accounts or bought votes or reviews. A developer says a third post in r/incremental_games got their account banned as a bot. **[2]** ([dev.to](https://dev.to/anulagarwal12/a-solo-game-developer-generated-over-400000-in-12-months-from-his-game-with-only-2-reddit-posts-5ahn))

## 5. Paid

**Indicative Android cost per install** (vendor tables that disagree; no idle-specific or Canada/France casual figure found):

| Market | Casual / puzzle CPI |
|---|---|
| US | $1.50–3.50 (2026 ranges); puzzle table $4.81 |
| Canada, UK, Australia | $1.00–2.50 |
| Western Europe (incl. France) | $0.60–1.50 |
| Latin America / Brazil | $0.15–0.60 / about $0.49 |
| India | $0.08–0.30 |
| Global casual blend | $0.14 (Liftoff 2025), $0.35 (Singular Q2 2026) |

All **[2]**: [Playio](https://blog.playio.co/tier-1-countries-mobile-game-ua), [Linkrunner](https://linkrunner.io/tools/cost-per-install-benchmark), [Spreadcast](https://spreadcast.app/resources/cost-per-install-benchmarks).

- **When**: only after crash and rating gates pass, to fill a measurement cohort; scale only if revenue per player over 90 days beats CPI. At 2% payers and light ads, that is unlikely above about $0.50. **[G]**
- A common rule for Google App campaigns: daily budget ≥ 50 × target cost per install. **[2]** ([Playio](https://blog.playio.co/google-app-campaigns-mobile-games)) So $20/day supports a target of about $0.40 or less. **[G]**
- One developer reported about $500 giving about 1,600 installs. **[2]** (single case, search summary)
- **Test plan [G]**: $300 = Canada + Australia $150 (about 60–150 installs: what a tier-1 player costs), then Philippines or Brazil $150 (about 300–1,000 installs: a retention cohort). Run 10 days, 3 videos and 5 images, change nothing by more than 20% mid-test. It teaches which creative gets clicks, the real CPI and D1 by country. It cannot give a D30 or payer figure for tier-1 countries. $100: creative test only. $500: add a second round after a fix.
- No Meta, TikTok or influencer money at this budget. **[G]**

## 6. Solo developers: stories with numbers

| Who | Result | Lesson [G] |
|---|---|---|
| Tiny Terraces (solo, idle farm, $6.99, 2025) | $222,100 reported: Steam $136,195, Android $49,056, iOS $35,930 **[2]** ([Gamepressure](https://www.gamepressure.com/newsroom/how-much-can-you-earn-as-an-indie-dev-tiny-terraces-creator-share/zb889b)); about 28,000 wishlists before launch **[2]** ([compilation](https://script2shorts.app/blog/get-more-game-downloads), attribution not checked) | Audience built before launch; paid model; Android was the smaller part |
| Magic Research (solo, premium idle) | "$400,000 in 12 months", two Reddit posts, no paid ads **[2]** ([dev.to](https://dev.to/anulagarwal12/a-solo-game-developer-generated-over-400000-in-12-months-from-his-game-with-only-2-reddit-posts-5ahn)); the same author also headlines $150,000 in 8 months, so **unverified** | Genre fans pay for depth |
| Sprout: Cozy Idle Garden (solo, AI-built) | 121 downloads, about $6 ($4 purchases, $2 ads) after about 2 months **[2]** ([MobileGamer.biz](https://mobilegamer.biz/are-the-new-wave-of-solo-ai-game-makers-making-any-money-no-not-really/)) | The common case without a launch push |
| Dusk Climber (solo) | about 1,000 downloads, $0 after a month, about $1,500 spent on AI tools **[2]** ([36Kr](https://eu.36kr.com/en/p/4081600709170312)) | Downloads without retention or a shop earn nothing |
| Flufftopia (incremental, itch.io) | about 2,700 downloads; one Let's Play about 1,500 in two days; date unclear **[2]** | One creator can outdo weeks of posting |

A solo idle-specific *failure* post-mortem with retention data was not found. Plan for the Sprout case: success is first of all **learning cheaply**. **[G]**

## 7. Week-by-week plan

Week 0 = public launch. About 3–5 hours a week of marketing. All **[G]**. Avoid launching late November to late December (ads cost more, attention is elsewhere).

| Week | Do | Check |
|---|---|---|
| −8 | Choose account type and name (search it), create account, email, privacy page; 5 internal testers | ID verification passed |
| −7 | Closed test with 20–25 testers; start the 14 days; add analytics and in-game feedback | ≥ 12 opted in |
| −6 | Fix from feedback; first 3 short clips; itch page as draft | Crashes |
| −5 | Day 14: apply for production access; store page EN + FR | Tester D1, comments |
| −4 | Web demo public on itch.io; ask for feedback | Time played, comments |
| −3 | Open test and/or pre-registration; press kit | Sign-ups |
| −2 | Soft-launch release in CA, AU, NZ, PH (if access granted earlier, do this from −4) | Vitals daily |
| −1 | Fix worst tutorial drop; creator list; write posts | D1 ≥ 25% or delay |
| 0 | All countries. r/incremental_games post; creator mails | Answer everything same day |
| 1 | r/AndroidGaming (with permission); update 1, staged; review prompt on | Crash/ANR, rating |
| 2 | Icon experiment; 2 clips a week from now on | D1, D7 |
| 3 | Press and French-language angle; Discord if asked for | Sources of installs |
| 4 | Update 2 (content); first soft-launch cohort D30 if it started early | **Gate check 1** (D1, D7) |
| 5 | $150 ad test, tier-1 | CPI, D1 |
| 6 | $150 ad test, cheap market; screenshot experiment | D1, D7 by country |
| 7 | Fix round (one change) | Before/after cohort |
| 8 | Small themed event (cooking festival), promotional content, featuring request | Returning players |
| 9 | Update 3; second creator wave with the event clip | Installs per creator |
| 10 | Cross-promotion swap; itch devlog with real numbers | Engagement |
| 11 | Survey players: what next, would you join a guild | ≥ 20 social requests? |
| 12 | **Gate check 2**: go (design online version), fix (one more cycle) or stop | All gates, cohorts ≥ 500 |

If there are fewer than 500 outside players at week 12, the problem is reach or appeal: change the store page and theme pitch once before judging the game. **[G]**

## Unsure or not found

- No Google official page could be opened here (blocked hosts: `support.google.com`, `play.google.com`); every Google rule is second-hand.
- Whether the home address shows for a free game with rewarded ads only (probably counts as monetized **[G]**), and any accepted alternative to it. EU trader rules may add disclosure **[G]**.
- First release with staged rollout: from memory, not confirmed.
- Indie Games Accelerator's current state and the exact featuring form.
- Real r/incremental_games and r/AndroidGaming sidebar rules.
- Idle-specific session length, payer conversion, and CPI; casual CPI for Canada and France.
- Magic Research revenue; source of the Secret Shuffle and Tiny Terraces video numbers.
- French-language law (Charter) duties for the game and its terms; anti-spam law (CASL) for any mailing list: get these checked.

## Sources

All are linked in the text, reached through web search on 2026-12-25.
