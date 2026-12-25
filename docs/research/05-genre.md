# 05: The wider genre (Eatventure, Universal Paperclips and Steelborn are covered elsewhere)

Researched 2026-12-24. **Marks:** [2] = from a web search summary of the linked page; [G] = my inference or prior knowledge, not checked. **There is no [S] in this file:** the three article hosts I tried (gamedeveloper.com, blog.kongregate.com, code.tutsplus.com) are outside this session's allowed network domains, so no page was opened. Verify formulas before treating them as fact.

## The ten things that matter for our game

1. **Cost grows exponentially, output grows roughly linearly, multipliers close part of the gap.** This is the core of the genre ([Kongregate Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i)) [2].
2. **Milestones at 25/50/100 owned** that double speed or profit are the cheapest "one more" hook ([AdCap wiki](https://adventure-capitalist.fandom.com/wiki/Businesses)) [2].
3. **Automation is the reward,** not the starting state: cook by hand, then hire. [G]
4. **Offline earnings with a visible, upgradeable cap** turns absence into an upgrade path. [G]
5. **One prestige layer at launch,** square-root shaped. More layers are later releases. [G]
6. **Unfold the game:** show one stove, reveal systems one at a time (A Dark Room). [G]
7. **A collection book** (recipes, guests) gives goals that do not depend on bigger numbers. [G]
8. **Forced ads are the loudest complaint** in the cooking-idle reviews found, so our rewarded-only rule is a selling point. [2]
9. **Lost progress is the second complaint.** Robust local saves plus export/backup matter even offline. [2]
10. **An expiry-aware pantry inside an idle cooking game** was not found in any competitor. It is Kitchen Inventory's natural contribution. [2] for the searches, [G] for "nobody does it".

## Part 1: games and what to steal

### Idle and tycoon

**AdVenture Capitalist.** Businesses with a cycle timer; managers automate them; time per cycle halves at 25, 50, 100, 200, 300, 400 owned ([wiki](https://adventure-capitalist.fandom.com/wiki/Businesses)) [2]. Prestige "angels" wait in a pool until you claim them by resetting; each gives +2% profit ([guide](https://gameplay.tips/guides/adventure-capitalist-basic-guide-angels-events-suits-badges.html)) [2]. **Steal:** speed milestones (the bar visibly gets faster) and a "waiting for you" prestige counter, so the player sees what a reset is worth.

**Egg, Inc.** Prestige grants soul eggs; rare prophecy eggs, mostly from limited contracts, multiply them by 5% each and compound ([wiki](https://egg-inc.fandom.com/wiki/Egg_of_Prophecy?oldid=7373)) [2]. Some research survives resets [2]. **Steal:** two permanent currencies, one from grinding and one scarce one from events. The second makes events matter forever. Start it late: it inflates fast. [G]

**Idle Miner Tycoon.** Shaft, elevator and warehouse form a chain; managers automate each, unmanaged parts earn nothing offline; special "super managers" add abilities ([store](https://apps.apple.com/app/1116645064), [wiki](https://idleminertycoon.fandom.com/wiki/File:Ancient_Boost.PNG)) [2]. **Steal:** a three-stage bottleneck (prep, cook, serve). The slowest stage is highlighted, so the next purchase is a readable choice, not just the cheapest button. [G]

**Cookie Clicker.** Price = base × 1.15^owned ([wiki](https://cookieclicker.wiki.gg/wiki/Buildings)) [2]; golden cookies appear briefly for a burst; achievements become "milk" that kitten upgrades turn into production ([wiki](https://cookieclicker.wiki.gg/wiki/Cookie_Clicker)) [2]. **Steal:** achievements that raise output (collection has a payoff), and a rare tappable VIP customer.

**Antimatter Dimensions.** Stacked prestige layers; challenges (replay with a handicap) are the main source of autobuyers ([how-to](https://raw.githack.com/jacorb90/IvarK.github.io/master/howto.html), [wiki](https://antimatter-dimensions.fandom.com/wiki/Guide)) [2]. **Steal:** challenge kitchens ("no fridge", "one burner") that award an automation. Reuses existing content at almost no art cost.

**Melvor Idle.** Skills train while away; per-item mastery and a shared mastery pool with checkpoint bonuses ([wiki](https://wiki.melvoridle.com/w/Mastery_pool)) [2]. The offline limit is reported as 12, 18 or 24 h [2]. **Steal:** per-recipe mastery with stars, so old dishes stay worth cooking.

**Kittens Game.** Four 100-day seasons and hard storage caps gate progress ([TV Tropes](https://www.tvtropes.org/pmwiki/pmwiki.php/VideoGame/KittensGame)) [2]. **Steal:** seasonal produce and pantry capacity, which is our fridge/freezer mechanic. Caution: resources that decay offline must never punish; see this [offline starvation bug report](https://bitbucket.org/bloodrizer/kitten-game/issues/143/offline-progression-with-negative-catnip) [2].

**A Dark Room.** Starts with almost nothing; screen elements appear slowly and the first expansion teaches that the game will grow ([InformIT](https://informit.com/articles/article.aspx?p=2228802)) [2]. **Steal:** open with one pan and one button.

### Restaurant and cooking

**Idle Restaurant Tycoon (Kolibri).** 5M+ downloads, 4.5 rating ([Play](https://play.google.com/store/apps/details?id=com.kolibrigames.idlerestauranttycoon&hl=en_AU&gl=US)) [2]. Imbalanced chefs, waiters and tables are visibly shown and can cause losses ([dev blog](https://kolibrigames.com/blog/lets-build-a-restaurant/)); event restaurants give permanent rewards to your own ([guide](https://www.levelwinner.com/idle-restaurant-tycoon-guide-tips-tricks-strategies/)) [2]. **Steal:** the bottleneck shown in the scene (queue, idle waiter) and event rewards that carry home. One review dislikes the offline time cap [2].

**Cooking Fever.** Level-based time management, not idle; about 450M downloads since 2014 ([Wikipedia](https://en.wikipedia.org/wiki/Cooking_Fever)) [2]. Players complain premium gems are scarce and force replaying levels [2]. **Steal:** appliance upgrades that change what you see. Avoid: gating basic upgrades behind premium currency.

**Good Pizza, Great Pizza.** 300+ customers with personalities; some order by riddle ([Wikipedia](https://www.wikiwand.com/en/articles/Good_Pizza,_Great_Pizza), [Steam](https://store.steampowered.com/app/770810)) [2]. **Steal:** regulars with short text requests ("something warm that uses up the spinach"). Cheap writing, strong memory.

**Cats & Soup.** Cats keep cooking while closed; tap finished bowls to sell; limited events trade a gathered material for event items ([review](https://m-s-y.com/en/app/review/cats-and-soup/), [PocketGamer](https://www.pocketgamer.com/cats-soup/cat-tower/)) [2]. **Steal:** characters worth looking at and a screen that is pleasant to leave open.

**Animal Restaurant.** Guests and facilities to unlock; optional ads for more customers or bigger claims; holiday events with exclusive guests; reported US$2M+ in in-app purchases ([deconstruction](https://www.pocketgamer.biz/feature/81622/animal-restaurant-how-to-earn-2000000-in-iaps-with-a-cute-mobile-game/)) [2]. **Steal:** a guest book where the right dishes attract new guests, and every ad is an offer the player picks.

**Food Truck Chef.** Level cooking with limited-time challenges and a paid "Golden Ticket" bonus track; about 10M downloads ([listing](https://play.google.com/store/apps/eventdetails/4828980444228340858)) [2]. **Steal:** an event pass with a free track, later.

### Automation

**shapez.** Build machines that cut, paint and stack to fill ever harder orders, relaxed tone; free to level 7, then a paid unlock ([listing](https://apps.apple.com/us/app/shapez-mobile/id6450830779)) [2]. **Steal:** recipes as transformation chains (chop, simmer, plate). Full free-form belt layout is too costly and fiddly for a simple phone idle game. [G]

**Builderment Idle.** Casual bite-sized factory lines that sell items ([PocketGamer](https://www.pocketgamer.com/builderment-idle/out-now)) [2]. **Steal:** a slot-based line (3 to 5 stations in a row) as the phone-sized version of automation. [G]

### Recent hits, 2025-2026

**Capybara Go!** (Habby, text roguelike with idle elements): over US$100M gross player spending by February 2025 per AppMagic, then declining ([PocketGamer.biz](https://www.pocketgamer.biz/habbys-capybara-go-surpasses-100m-in-gross-player-spending)) [2]. **Steal:** tiny text events between progress ticks ("a food critic walks in") with a two-way choice. Very cheap content.

**A Game About Feeding A Black Hole** (PC, December 2025): 100,000 copies in under a month ([Automaton](https://automaton-media.com/articles/newsjp/20260108-400882/)) [2]. **Steal:** short, finite, very tactile growth can sell; make the kitchen visibly swell. [G] (Also **Bongo Cat**: huge player numbers, reported unprofitable on cosmetics ([PC Gamer](https://www.pcgamer.com/gaming-industry/game-development/top-10-steam-game-bongo-cat-is-actually-losing-us-money-says-dev-which-is-fine-because-its-been-great-for-business-before-we-knocked-on-50-doors-now-they-are-coming-to-us)) [2]: reach is not revenue.)

**The Tower** (older, still influential, not dated here): real-time research that continues while away, equippable cards, tournaments ([listing](https://apps.apple.com/app/1575590830)) [2]. **Steal:** one "slow cooking / fermentation" research slot with a real-time timer.

## Part 2: mechanics by game

Cells are my reading of the genre [G, partly supported by Part 1]; a blank means "not seen", not "certainly absent". Codes: ACap AdVenture Capitalist, Egg Egg Inc., Miner Idle Miner, Cook Cookie Clicker, AntiD Antimatter Dimensions, Melv Melvor, Kitt Kittens, ADR A Dark Room, IRest Idle Restaurant Tycoon, CFev Cooking Fever, Pizza Good Pizza Great Pizza, C&S Cats & Soup, AniR Animal Restaurant, Truck Food Truck Chef, shpz shapez, BuildI Builderment Idle, Tower The Tower, Capy Capybara Go. n = count of 18.

| Mechanic | n | ACap | Egg | Miner | Cook | AntiD | Melv | Kitt | ADR | IRest | CFev | Pizza | C&S | AniR | Truck | shpz | BuildI | Tower | Capy | Retention job | Build cost |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| Offline / closed-app earnings | 11 | ● | ● | ● | ● |  | ● |  |  | ● |  |  | ● | ● |  |  | ● | ● | ● | Reason to come back | Low |
| Automation bought or earned (managers, autobuyers) | 10 | ● | ● | ● | ● | ● |  |  |  | ● |  |  | ● |  |  | ● | ● | ● |  | Turns chores into goals | Low to medium |
| Limited-time events | 10 | ● | ● | ● | ● |  |  |  |  | ● | ● |  | ● | ● | ● |  |  |  | ● | Appointment, novelty | Medium, then content cost |
| Count milestones / goal lists / achievements | 9 | ● | ● | ● | ● | ● | ● |  |  | ● | ● |  |  |  |  |  |  | ● |  | Always a near target | Low |
| Rewarded-ad or premium boost | 9 | ● | ● | ● |  |  |  |  |  | ● | ● |  | ● | ● | ● |  |  |  | ● | Session spike, revenue | Medium (SDK) |
| Collection (recipes, guests, cards, decor) | 9 |  | ● | ● | ● |  |  |  |  | ● |  | ● | ● | ● |  |  |  | ● | ● | Completion drive | Low code, high art |
| Staged unlocking of new systems | 8 |  |  | ● | ● | ● | ● | ● | ● |  |  |  |  |  |  | ● |  | ● |  | Surprise, easy start | Low code, high design |
| Production chain / bottleneck | 7 |  | ● | ● |  |  |  | ● | ● | ● |  |  |  |  |  | ● | ● |  |  | Choice beyond 'buy next' | Medium |
| Customer orders / requests | 7 |  | ● |  |  |  |  |  |  |  | ● | ● |  | ● | ● | ● |  |  | ● | Short goals, personality | Medium |
| Active tap or skill burst | 7 |  | ● |  | ● |  |  |  |  |  | ● | ● |  | ● | ● |  |  | ● |  | Rewards attention | Low to medium |
| New location / stage with fresh start | 7 | ● | ● | ● |  |  |  |  |  | ● | ● |  |  |  | ● | ● |  |  |  | New visuals, new curve | Medium (art) |
| Prestige reset with permanent bonus | 6 | ● | ● | ● | ● | ● |  |  |  |  |  |  |  |  |  |  |  | ● |  | Long-term loop | Medium (balancing) |
| Competition / co-op | 3 |  | ● |  |  |  |  |  |  |  | ● |  |  |  |  |  |  | ● |  | Social retention | High (server) |

**Reading it** [G]: launch with offline earnings, automation, milestones, a collection, staged unlocking and one prestige. Events can start offline, driven by the device date. Competition recurs least and costs most.

## Part 3: balancing mathematics

**Generator cost and bulk buy** (b base, r growth, k owned, n to buy, c cash). First line from [Part I](https://gamedeveloper.com/design/the-math-of-idle-games-part-i) / [GDC slides](https://www.slideshare.net/slideshow/quest-for-progress-gdc-europe-2016/65405507) [2]; the other two are the geometric series, derived here.

```
cost(k)   = b * r^k
cost(k,n) = b * r^k * (r^n - 1) / (r - 1)
maxN      = floor( log_r( c*(r-1) / (b * r^k) + 1 ) )
rate      = baseRate * owned * multipliers
```

**Growth rates.** AdCap's lemonade stand: r = 1.07, b = 4, 1.67/s; at 10 owned, next cost 7.87 and 16.7/s ([Part I mirror](https://gameanalytics.com/?p=6634)) [2]. Cookie Clicker: r = 1.15 [2]. Guides quote 1.07 to 1.15 as the usual band ([guide](https://onirealms.com/guides/how-to-design-an-idle-game/)) [2].

**Milestones versus cost** [G, arithmetic]. Going from 25 to 50 owned multiplies the price by r^25: 5.4 at r = 1.07, 33 at r = 1.15. Output goes ×2 from count and ×2 from the milestone = ×4. So at 1.07 the wait grows gently (×1.36); at 1.15 it grows ×8 and a new dish or prestige must take over. Use about 1.07 for the first station and 1.10 to 1.15 for later ones.

**Choosing the next buy:** payback = cost / added rate. Simulate a player who always buys the lowest payback and plot time between purchases. [G]

**Prestige formulas** (E or L = lifetime earnings):

| Game | Formula | 2× currency needs | Source |
|---|---|---|---|
| AdCap angels | floor(150·√(E / 1e15)) | 4× earnings | [community doc](https://github.com/ac2522/IdleFramework/blob/main/IDLE_GAME_MECHANICS_RESEARCH.md) [2], unconfirmed; matches the ~44.4 billion first-angel figure ([forum](https://steamcommunity.com/app/346900/discussions/0/364039531219683031)) |
| Cookie Clicker | floor(∛(L / 1e12)) | 8× | [calculator](https://calculator.academy/cookie-clicker-calculator/), [wiki](https://cookieclicker.wiki.gg/wiki/Prestige) [2] |
| Realm Grinder | (√(1 + 8·c_max/1e12) − 1) / 2 | about 4× | [Part III](https://gamedeveloper.com/design/the-math-of-idle-games-part-iii) [2] |

**Proposal** [G]: `stars = floor(k * sqrt(lifetime / E0))`, award `stars - alreadyClaimed`, bonus `1 + 0.02 * stars`. Pick E0 so the first reset is worth +50% or more (25 stars) after 1 to 3 days. Using lifetime totals means resetting twice in a row gives nothing [2, Part III].

**Offline** [G]:

```
elapsed = clamp(now - lastSaved, 0, cap)
earned  = automatedRate * elapsed * efficiency
```

Reported examples: 8 h (Idle Ronin), 2 h raised to 8 by research (Idle AI Factory), 24 h (Idle Summoner) ([article](https://dev.to/hssolution/idle-game-offline-progress-the-cap-that-actually-matters-24d0)) [2]. Cookie Clicker with all upgrades: 91% for 7 days 8 hours [2]. **Proposal** [G]: 2 h at start, upgradeable to 12 h, efficiency 100% (simpler to explain), a rewarded ad doubles the claim. Temporary boosts do not apply offline. Offline has no server clock: ignore negative elapsed time, accept that clock cheating is possible, and do not build leaderboards on offline saves.

**Time-to-next-upgrade targets** [G]. One developer rule of thumb: first upgrade within 60 s, first automation within 3 min ([blog](https://wpnews.pro/news/i-built-7-idle-games-in-30-days-what-i-learned-about-incremental-design)) [2]. No published standard was found.

| Time played | Gap between meaningful purchases |
|---|---|
| 0 to 5 min | 5 to 20 s |
| 5 to 30 min | 30 s to 2 min |
| Day 1 | 2 to 10 min, plus one "next visit" goal |
| Days 2 to 7 | 15 min to a few hours, always under the offline cap |
| Before a prestige | stalls on purpose; after reset, old ground takes under 1/5 of the time |

**Big numbers.** A JavaScript double tops out near 1.8e308 and keeps exact integers only to 2^53 [G]. At r = 1.15 cost passes 1e308 after about 5,070 levels, at 1.07 after about 10,480 (arithmetic). [break_infinity.js](https://github.com/Patashu/break_infinity.js) (MIT) reaches about 1e(9e15) and is built for incremental games; [break_eternity.js](https://www.npmjs.com/package/break_eternity.js) goes further [2]. **Proposal** [G]: with one prestige layer, doubles are enough, but keep all money math behind one module so a big-number type can replace it. Show K, M, B, T, then aa, ab; format per language (French uses a decimal comma).

## Part 4: gaps and niches

**Asked for or complained about, and not delivered** (anecdotal store reviews, not a survey):

- No forced ads. Complaints of an ad on every cook level-up or within 15 seconds ([Idle Cook](https://play.google.com/store/apps/details?id=com.IdleRestaurant.sddy.dev&hl=en)) [2].
- "Remove ads" that really does: one summary reports buyers still pushed to ads for upgrades ([Restaurant Boss](https://chrome-stats.com/d/dreamtycoon.mini.buffet.burger.mart.idlegame)) [2]. So our bundle should **grant ad rewards instantly with no video**. [G]
- Saves that survive reinstall and freezes ([Idle Cook](https://play.google.com/store/apps/details?id=com.IdleRestaurant.sddy.dev&hl=en), [Olivers Idle Kitchen](https://play.google.com/store/apps/details?id=com.kitchen.idle&hl=en_CA)) [2].
- Progress without ads at higher levels ([Tap Chef](https://apps.apple.com/us/app/idle-cooking-tycoon-tap-chef/id1417972525?see-all=reviews&platform=iphone)) [2].
- Experimenting with recipes without one best answer: in Idle Cooking Emperor coffee reportedly dominates and recipes repeat ([forum](https://www.kongregate.com/forums/3-general-gaming/topics/1723318-idle-cooking-emperor-repeated-recipes), [Play](https://play.google.com/store/apps/details?id=com.shugasu.ice&hl=en_US)) [2].
- Less timer stress ([Cookingdom](https://play.google.com/store/apps/details?id=com.abi.cook.chill&hl=en) reviews) [2].

**Niches that look thin** [G; no Google Play competition data was obtained]:

1. **Pantry management idle cooking:** fridge, freezer, expiry, "cook what expires first" as a bonus, never a penalty. Only recipe apps do expiry ([example](https://play.google.com/store/apps/details?id=com.emptymyfridge&hl=en_US&gl=US)) [2]; no game found.
2. **Real regional dishes** (for example Québec and French cooking) with good French localisation.
3. **Honest premium-friendly idle:** works with no internet, no interstitials, one purchase removes all ads.
4. **Recipe discovery by combining ingredients,** with balance that rewards variety (diminishing returns on repeats).
5. **A finite story idle** (A Dark Room shape, cooking theme) with an ending.

The crowded space is the cute-animal and generic "tycoon" restaurant: several large polished titles above, plus many small ones with 10K to 100K downloads and weak ratings ([My Cooking Idle](https://play.google.com/store/apps/details?id=pampam.cooking.idle&hl=en_US), 2.2) [2]. A new cute-tycoon clone would be hard to discover. [G]

## Unsure or not found

- No page was opened; every sourced fact is from search summaries. To verify, allow gamedeveloper.com (and ideally blog.kongregate.com, fandom.com, cookieclicker.wiki.gg) in the session's network settings.
- AdCap angel formula: only in a community document. Egg Inc. soul egg formula: not found.
- Melvor offline cap: sources disagree.
- Food Truck Chef publisher and level counts differ between stores; the linked listing is an event page.
- No 2025-2026 breakout **idle cooking** hit was found. Cats & Soup: Magic Recipe (April 2026, a merge game) is the nearest new release ([news](https://gamingonphone.com/news/neowizs-cats-soup-magic-recipe-is-a-cozy-sequel-packed-with-more-cats-and-merge-fun-arriving-on-mobile-in-late-april)) [2]; its results are unknown.
- Download and revenue figures are store buckets or third-party estimates.
- Google Play competition levels, search volumes and typical player absence lengths: not found. Check niches with Play Store searches before committing.
- Google's rule against unexpected interstitials exempts opt-in rewarded ads ([help](https://support.google.com/googleplay/android-developer/answer/12271244)) [2]; store policy is for the monetization research to confirm.

## Sources

All are linked inline above; each was seen only through web search results on 2026-12-24.
