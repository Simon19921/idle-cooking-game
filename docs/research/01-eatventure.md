# Eatventure (Lessmore): research for our idle cooking game

Read 2026-12-25 (UTC). **Method warning:** this session's network blocked direct page fetches (fandom, Play Store, App Store, guide sites). Everything below comes from web-search summaries, so it is marked **[2]** at best. **[G]** is my own inference. Re-check numbers and prices on the live pages before using them.

**Checked 2026-12-26** against the pages themselves: the US App Store and Google Play listings, the fan wiki (eatventure-games.fandom.com, its page text), eatventuregear.com (fan site) and the mobilegamer.biz acquisition article. Facts read there are now marked **[S]** with the source. Corrections are marked **Corrected 12-26**. Two kinds of [S]: the store pages are official; the wiki and gear site are fan-made, so they are good for numbers but not official. Anything still marked [2] was not re-checked.

## The ten things that matter for our game

1. A very small, readable loop: tap a food station to upgrade it, staff serve customers automatically, finish the venue, move to the next. AppQuantum praises it as streamlined and free of clutter [2][AQ]. One reviewer calls it "extremely linear" [2][JL].
2. Station maths: **cost x1.20 per level, profit x1.08 per level** (outside events) [S][W-FS], with profit doublings when a station's bar fills [2][LW].
3. Each venue reset wipes cash and station levels but keeps gems, gear, pets and vault. That permanent layer is why the reset feels good [2][AR][ET].
4. **Ads are optional** (no forced ads) and are widely praised [2][KK][AP]. This matches the owner's rule.
5. Monetisation is light by genre standards: few offers, boosters, gem packs, a couple of chests, event passes [2][AQ].
6. Weekly and limited events with new themes (mine, middle ages, potion shop, seaport, space) carry much of the long-term content [2][AQ][AS].
7. Clubs are cooperative (donate gear, everyone gets the level reward, seasonal reset), not PvP [2][EG-C].
8. Gear is a three-slot-style collection you can use flexibly (any Hat, Body or Hand item), so no single item is mandatory [2][AQ].
9. Late game slows sharply; players also report lost cloud saves and resented system redesigns [2][AP][JU][CB].
10. Scale: 69.3M downloads and about $28M in-app purchase revenue since February 2022 (AppMagic estimate, quoted March 2025) [S][MG]; ad revenue is on top and reportedly larger [2][MO].

## 1. Minute-to-minute loop

- **Stations. Corrected 12-26.** Every city follows the same order [S][W-CITY]: 1st venue 1 station (max level 25), 2nd venue 2 stations (50), 3rd venue 3 stations (75), 4th to 6th venues 4 to 7 stations each (150), and the last venue **10 stations (250)**. So venues have up to 10 stations, not 7. The short "Food station" wiki page still shows an older table with caps of 100 [S][W-FS]; the city page and the gem levels below agree on 150 and 250.
- **Filling the bar.** Tapping a station raises its profit and fills a bar. Filling it gives a gem and a star and doubles that product's profit [2][LW]. The star (and its gem) comes at station levels **10, 25, 50, 75, 100, 150, 200 and 250** [S][W-GEM]. That the doubling happens at the same levels is likely but not stated [G].
- **Upgrades menu.** Opened by an arrow at bottom right. It holds venue-wide permanent upgrades (for that venue), listed cheapest first; you need them bought to renovate [2][LW][W-FS]. The player is told to read each one, not tap blindly [2][LW].
- **Staff and customers.** You hire staff and add customers (best in pairs); a new worker starts only after you tap their crate [2][LW]. Upgrading stations also unlocks expansions that let more staff prepare food [2][LW][ET]. One player complains about a change to a "single chef" system [2][JU].
- **Popular Dish.** You can set a product as popular so customers order it for a few minutes; the advice is to pick your weakest one after upgrading it [2][LW]. This is one of the few real choices in the loop [G].
- **Investor.** A visitor appears at random and leaves after 15 seconds; it offers cash for watching a 30-second ad, sized from your current production including active boosts [S][W-INV][W-CASH]. With the Pickaxe vault card it can offer a fixed 6 gems instead, with a 10% to 50% chance [S][W-GEM][W-VAULT].
- **Delivery drivers** (missing from the first version of this file). A truck icon offers three drivers; each wants a quantity of one product and pays a stated sum of cash. Food sent to the driver earns nothing else. One driver may be a "VIP" who pays 10 gems for an ad. Watching an ad doubles a normal driver's cash. A 3-minute pause follows [S][W-CASH]. [G] It is the closest thing in Eatventure to an order with a choice.
- **Boost.** Watching an ad gives a temporary profit multiplier of 5 minutes, stackable up to about an hour in the 2023 guide [2][LW]; vault cards raise both multiplier and duration (section 4).
- **Tips** are dropped by customers and picked up by some pets every 30 seconds (15 for the best ones) [S][W-PET].
- **Finishing.** Max the venue, buy its upgrades, renovate to the next one; after the last venue of a city you fly to the next city. A city has 7 venues, except every fifteenth city which has 6, and a venue type can recur in later cities [S][W-CITY]. There are **60 cities, after which they repeat** [S][W-CITY] (wiki page from 2023). Each renovation gives 1 to 3 Small Boxes, each new city 5 [S][W-BOX].

## 2. What resets and what persists

| Resets on each venue/city | Persists |
|---|---|
| Cash, station levels, venue upgrades, staff [2][LW][W-CITY] + [G] | Gems, equipment, pets, vault cards, event badges [2][AR][ET] |
| Club level and club profit at season end (about two weeks) [2][EG-C] | Members' club rewards already granted [G] |
| Event currency stays inside the event [2][W-GEM] | Event rewards (gear, gems) [2] |

## 3. Currencies and resources

- **Cash:** per venue; buys upgrades [2].
- **Gems:** premium but earnable. Sources: filling station bars, event milestones, event ranking, investor offers, VIP delivery drivers, being invited as a helper (1 gem per invite, cloud save needed), packs [S][W-GEM]. Restaurant Race paid 600 / 200 / 100 / 50 / 25 gems for places 1 to 5 [S][W-GEM].
- **Stars:** progress measure, also used to rank Restaurant Race players [S][W-GEM].
- **Pet food, eggs, gear duplicates, blueprints** [2][W-BOX][EG].
- **Ad tickets** (skip an ad) existed and were removed; packs were 25 / 90 / 280 for $2.99 / $9.99 / $29.99 [S][W-AT].

## 4. Permanent layers

**Equipment.** Rarities run Common to Ultimate (guides mention Rare, Epic, Legendary, Mythic in between); event-only "Unique" items sit above [2][ET]. One gear site lists 190 items over Head, Body, Tool, Ring and Necklace slots, with 8 mythic items and 52 forge recipes [2][EG]; the slot count is inconsistent between summaries (3 categories in 2023 [2][AQ], 5 or 6 now). On 12-26 the wiki showed Hat, Shirt and Hand items in event boxes and Rings and Necklaces farmed in Adventures, which fits five slots [S][W-BOX][W-VAULT]. Stats are things like All Profit +81%, Faster Food +200%, Instant Food chance, Perfect Food chance [2][W-CL]. Forging uses **specific recipes** (for example 2 Mafia Hats make an Elder Beard-type result), not only generic 3-to-1 merging [2][W-BP]. Advice: don't level gear outside your final build; keep spares for forging and club donation [2][ET].

**Chests (gem prices)** [S][W-BOX] (loot table dated 9 December 2024): Small 40, Big 200, Event 250, Pet 500; a fifth, the Club Box, cannot be bought. Pet Box egg odds: common 59%, rare 28%, epic 11%, legendary 1.40%, ultimate 0.50%, plus 150 pet food guaranteed. Small Box: common egg 1%, rare egg 0.25%. Big Box: epic egg 2%, legendary 0.25%. Event Box: Ultimate blueprint 2%. Small boxes are the usual reward for finishing venues and cities. **New since the first version:** the game itself now shows drop rates on a Chest Probability screen (version 1.54.0, September 2025) [S][AS-US].

**Pets** [S][W-PET]: from eggs; five tiers. Examples: Chicken (common, no bonus), Cat/Dog (rare, collect tips every 30 s), Panda (legendary, delivers food for +1000% profit and instant ordering), Vroomba (legendary, +5% all profit per hired worker, tips every 15 s), Dark Horse/Tortoise (epic, perfect food worth +100%). Merging takes your pet plus 2 others of the same rarity and costs the pet some levels. Eggs also merge (for example 1 + 5 common make a rare). A second pet slot opens at City 120.

**Vault** ("artifacts", bought and levelled with gems). **Corrected 12-26:** **12 cards** [S][W-VAULT]; the twelfth is the Keycard (chance to refund a key in Adventures, a mode the first version of this file missed):

| Card | Effect | Max |
|---|---|---|
| Tip Jar | tip chance 12% to 50% | 20 |
| Piggy | tip value x1.2 to x10 | 45 |
| Remote | ad boost multiplier up to x6 | 50 |
| TV | ad boost duration 5:30 to 40:00 | 24 |
| Pickaxe | investor gem chance 10% to 50% | 14 |
| Suitcase | investor cash up to x10 | 45 |
| Hourglass | offline cap 4 h at level 1, +1 h a level, about 32 h at max | 29 |
| Knife | offline earnings x1.2 to x10 | 45 |
| Register | faster ordering | 10 |
| Mop | faster walking | 20 |
| Check | starting cash for each new venue, 100 to 3.64B | 20 |
| Keycard | 5% to 35% chance a key is refunded in an Adventure | 30 |

The other max levels and ranges in the table were confirmed [S][W-VAULT]. **Corrected 12-26:** unlocking all cards costs **1,650 gems** and maxing all **401,030 gems** [S][W-VAULT] (the first version said 2,650 and 536,180, from a search summary of [EG-V]). Still a very long sink. The wiki's guide suggests Remote, Pickaxe, Register, Mop and Check first [S][W-VAULT].

**Talents:** nothing found under that name.

**Helpers.** Your avatar, built from your collection, can be "invited" into other players' restaurants while you are away, paying you some gems; bigger collections are invited more [2][AQ]. A cheap asynchronous social hook.

## 5. Scaling

- Level n cost ≈ base x 1.20^(n-1); profit ≈ base x 1.08^(n-1) x 2^(filled bars) [2][W-FS][LW]. Events use different numbers [2][W-FS].
- [G] arithmetic: from level 1 to 50, cost grows about 7,600x, the 1.08 factor about 43x, and two doublings make profit about 174x. So payback keeps stretching and the player hits a wall inside each venue unless they switch station, boost, or bring better gear. The doublings are what create the "one more level" spikes.
- Global multipliers (gear, vault, pets, club up to x2, ad boost up to x6) stack on top [2][EG-C][EG-V].
- Community tools for more detail: the "Eatventure Handbook" spreadsheet on Scribd, eatventuregear.com, eatventuretools.app (blocked here).

## 6. Offline earnings

Capped at a few hours by default, extended by Hourglass, rate raised by Knife [S][W-CASH][W-VAULT]. The Hourglass's first level gives 4 hours and is listed as x1.33, so the default cap is probably **3 hours** [G from S]; at the top level it is about 32 hours. On return you can watch an ad to multiply the sum; 2x, and one old article says 4x [2][WP]. The wiki warns that offline earnings are an estimate and inefficient for active players [S][W-CASH].

## 7. Events

- Weekly events rotate with their own venue, currency and theme; they unlock early (when you move from food truck to café, per an old guide) [2][WP][AQ].
- Milestones give gems, boxes and bronze/silver/gold badges by how many you complete [2][W-EV]. Some events rank players by stars [S][W-GEM].
- Themes: **Middle Ages** (farm, then tavern, then castle, with royal gear blueprints in a 250-gem box), **Mine** (mine ore, customers arrive by lift, mining gear) [2][W-MA][W-MINE]; **Seaport, Moon** and a **Merchant** event (oranges traded for boxes) [S][W-BOX]; **Potion Shop**, **Farmer's Harvest** [S][AS-US]. **Corrected 12-26:** Potion Shop was added as a test in 1.34.0 (26 March 2025) and opened to everyone in 1.35.0 (12 April 2025) [S][AS-US].
- An **Event Pass** (paid track) was rolled out to all players in 1.29.0, December 2024 [2][AS].
- Guides advise playing every event [2][ET], so events are probably the main gem and gear source for free players [G].

## 8. Clubs

Unlock at City 7 [S][EG-C][W-BOX]. Up to 10 members, 50 levels, 241,950 XP to the top [S][EG-C]. Members salvage gear (and pet eggs) for club XP; each level pays everyone (Club All Profit up to x2, gems, boxes; the Club Box is the only source of Mythic blueprints) [S][EG-C][W-BOX]. Level and bonus reset each season [S][EG-C]; the season length (about two weeks) was not confirmed. Creating a club costs 1,000 gems; kicking a member removes the XP they gave [S][EG-C]. No boss fights, club shop, chat or club-vs-club war found. [G] This leaves clear room for our guild wars.

## 9. Ads and purchases

**Ads:** boost, investor cash/gems, offline multiplier; all player-initiated [2][KK][LW][AP].

**Prices seen** (USD unless noted; storefronts and dates differ; verify):

**Corrected 12-26.** The US App Store lists these as its ten top purchases [S][AS-US] (page copy of 3 November 2026):

| Offer | Price (US App Store) |
|---|---|
| Permanent Boost | **$5.39** (the first version said $2.49; the wiki says $5.00 US, $6.99 CA) [S][W-CASH] |
| Tiny / Small / Medium Gem Bundle | $2.19 / $5.39 / $10.99 |
| Small / Medium Chest Offer | $2.19 / $13.99 |
| Small / Big Event Offer | $5.39 / $26.99 |
| Event Pass (Potion Shop) | $10.99 |
| Daily Offer | $0.99 |

Plain gem packs [S][W-GEM]: 100 / 255 / 550 / 1,100 / 2,700 / 5,500 gems for $1.99 / $5.49 / $10.99 / $21.99 / $54.99 / $109.99.

Not confirmed (not in the store's top ten, not on the wiki): the Giant gem bundle at $45.99, a $4.99 Starter Pack, and timed no-ads offers of 3 / 10 / 30 days at $1.99 / $4.99 / $12.99 [2][AS].

- Patch notes describe a **test** of 3, 7 and 30 day no-ads offers on some players, some with bonus gems [2][W-PATCH] (that wiki page no longer exists). **No permanent remove-all-ads purchase was found** on the US store list or the wiki (checked 12-26).
- A reviewer mentions paying $5 for a "2x profit forever" item and still being asked to watch ads for other bonuses [2][JU]. A current Play review says good progress needs both "x2 profit and no ads" bought [S][Play].
- AppQuantum (2023) noted no rewarded speed-ups and no starter pack then [2][AQ]; newer listings show a starter offer.
- Gem-bought boosts: 45 gems for x2 for 20 min, 70 gems for x5 for 5 min, 30 gems for instant cash [S][W-CASH][W-GEM]. Boosts became stackable in 1.50.0 (April 2026) [S][AS-US].

## 10. Session length and pacing

Hard data was not found. What sources say:

- Early cities clear in under an hour if you keep reinvesting; "cities 1 to 10" is framed as days 1 and 2 [2][ET].
- Resets can happen several times an evening, and the game wants more attention than most idlers [2][ranking article].
- City 7 (clubs) is the first social gate [2].
- [G] Likely shape: first session 10 to 30 minutes with a renovation in the first few minutes; then check-ins of 2 to 10 minutes, several a day, around boost and offline cap; week 1 ends somewhere past the first club unlock, driven by weekly events. Treat as a guess and measure by playing it for a week.

## 11. Layout, navigation, art

- Vertical, one-screen restaurant view; stations tapped directly; upgrades arrow bottom right [2][LW]; menu-driven, no controlled avatar [2][AP].
- [G] (from general familiarity, not verified): cash at top, gems beside it, side buttons for boost, investor and events, bottom bar for gear, pets, vault, shop and map; popups for station upgrades. **Needs screenshots or hands-on check.**
- Art: simple bright **low-poly 3D-style**, small chunky characters, clear queues [2][AQ search], compared with the cuter Cat Snack Bar. Ad creatives closely imitate real gameplay [2][AQ].

## 12. Praise and complaints

**Praise** [2][Play listing/AP/KK]: optional ads, playable free, easy to get into, calm, satisfying. Ratings [S]: Google Play 4.7 from 422K reviews, 50M+ downloads, "Everyone", contains ads and in-app purchases [Play]; US App Store 4.8 from 80K ratings, 13+ [AS-US].

**Complaints** [2]: ads of uneven length (5 to 60+ s), unmutable, redirecting, some 17+ ads [Play]; freezes or unpaid rewards after ads; lost progress or gear after cloud sync or phone change [AP]; purchases lost [Play]; late-game slowness and spending pressure [AP]; linear and samey [JL]; updates that changed systems, removed boosts or refunded gems [JU][CB]. No Reddit threads were reachable.

## 13. Business figures

- 69.3M downloads, about $28M in-app revenue since Feb 2022 (AppMagic, quoted 4 March 2025) [S][MG]; $29.4M in another report [2][WN]. Play shows 50M+ installs [S][Play].
- Moloco case study: most revenue comes from in-app ads [2][MO].
- About 1.5M Google Play downloads in July 2022 during its breakout [2][AQ].
- Lessmore: German, fully remote team of 33, **acquired by Miniclip (owned by Tencent), deal completed at the end of 2024, price not disclosed** [S][MG]. Founded 2021 fits the store's "© 2021 Lessmore UG" [S][AS-US]. "Berlin" was not confirmed. The seller is now Lessmore GmbH [S][AS-US].
- Copycat Cat Snack Bar: 20M+ downloads, $4M+ excluding ads by late 2023, about half Eatventure's US revenue per download despite more ads and offers [2][AQ].
- **Retention (D1/D7/D30): not found.**

## Verdict

**Essential to its appeal**
1. Instant, tap-to-improve readability; you see the restaurant get busier.
2. Short arcs with a clear finish line (renovate, fly) and frequent doublings.
3. A permanent collection that makes the next reset faster.
4. Optional, rewarded ads tied to things you already want.
5. Rotating themed events with a fresh ruleset.

**Weak points**
- Every venue plays the same; almost no decisions beyond "which is cheapest" [2][JL] + [G].
- A very long gem sink and growing walls [G].
- Random boxes and eggs with sub-1% top drops [S][W-BOX] (the odds are now shown in the game).
- Thin social layer: no competition between clubs, no chat found.
- Save reliability and disruptive redesigns [2].

**What an original game could do better** (all [G])
1. Real choices per venue: menu composition, ingredient stock and freshness from Kitchen Inventory (expiry, using leftovers, waste penalty), kitchen layout, specialist chefs.
2. Automation as progression, Universal Paperclips style: each phase removes a chore and reveals a new system, not just a new skin.
3. Deterministic crafting (recipes, pity timers) in place of sub-1% drops. Showing the odds is no longer a difference: Eatventure added that in 2025.
4. A permanent "no ads ever" bundle that still grants the rewards; none was found for Eatventure on 12-26.
5. Guild wars scored on normalised performance (week-limited venue with equal starting gear) so spending matters less.
6. Offline-first local saves with export and restore from version 1.
7. A stated offline cap, a "what happened while you were away" screen, and no-attention-needed play.

## Unsure or not found

- On 12-26 the store pages, the fan wiki and the gear site were read; items still marked [2] were not.
- Current staff model (several chefs/waiters or a single chef), exact screen layout and bottom bar.
- Base costs, renovation cost; whether profit doubles at the same levels as the stars.
- Default offline cap (3 h is inferred) and current offline ad multiplier.
- Whether timed no-ads offers, a starter pack or the Event Pass of version 1.29.0 still exist (the store page lists only the top ten purchases and its history starts at 1.32.0).
- Number of gear slots, club season length; event durations and pass contents; how Adventures work.
- Session length, first-hour pacing, retention, ad revenue amount.
- Many guides are 1 to 4 years old; the game has changed.

## Sources (accessed via search 2026-12-25; those marked "read 12-26" were opened)

- [AS-US] https://apps.apple.com/us/app/eatventure/id1600871388 (read 12-26, page copy of 2026-11-03: price list, ratings, version history 1.32.0 to 1.55.5)
- [W-VAULT] https://eatventure-games.fandom.com/wiki/Vault (read 12-26, page revision 2025-09-24)
- Read 12-26: [W-FS], [W-CITY] (eatventure-games, revision 2023-07-19), [W-BOX] (revision 2025-07-23), [W-PET], [W-GEM], [W-CASH] (revision 2026-02-02), [W-INV], [W-AT], [EG-C], [MG], Play. The eatventure.fandom.com Patch 1.10.x page no longer exists.
- [W-FS] https://eatventure-games.fandom.com/wiki/Food_station
- [W-CITY] https://eatventure-games.fandom.com/wiki/Cities , https://eatventure.fandom.com/wiki/Cities
- [W-BOX] https://eatventure-games.fandom.com/wiki/Equipment_Boxes
- [W-PET] https://eatventure.fandom.com/wiki/Pets , https://eatventure-games.fandom.com/wiki/Pets
- [W-GEM] https://eatventure-games.fandom.com/wiki/Gems
- [W-CASH] https://eatventure-games.fandom.com/wiki/Cash
- [W-INV] https://eatventure-games.fandom.com/wiki/Investor
- [W-AT] https://eatventure-games.fandom.com/wiki/Ad_Tickets
- [W-PATCH] https://eatventure.fandom.com/wiki/Patch_1.10.x
- [W-CL] https://eatventure-games.fandom.com/wiki/Clothes
- [W-BP] https://eatventure-games.fandom.com/wiki/Blueprints
- [W-EV] https://eatventure-games.fandom.com/wiki/Category:Events
- [W-MA] https://eatventure-games.fandom.com/wiki/Middle_Ages_Event
- [W-MINE] https://eatventure-games.fandom.com/wiki/Mine_Event
- [ET] https://eatventuretools.app/guides/beginner ; https://earnlab.com/guides/eatventure
- [EG] https://www.eatventuregear.com/gear/ ; [EG-C] https://www.eatventuregear.com/clubs/ ; [EG-V] https://www.eatventuregear.com/vault/
- [SG] https://simplegameguide.com/eatventure-vault-items/ ; https://www.playoholic.com/guide-to-eatventure-vault-items-2023/
- [LW] https://www.levelwinner.com/eatventure-beginners-guide-tips-tricks-strategies/
- [WP] https://writerparty.com/party/eatventure-tips-cheats-tricks-and-strategy-guide/
- [KK] https://kashkick.com/guide/game-tips/eatventure-restaurant-tips/
- [AQ] https://appquantum.medium.com/appquantum-deconstructs-eatventure-and-cat-snack-bar-the-success-story-of-a-hit-and-its-copycat-e027b6e3026c ; https://pocketgamer.biz/feature/82671/eatventure-vs-cat-snack-bar-an-analysis-of-both-games
- [AR] / [AP] https://www.appireview.com/com.hwqgrhhjfd.idlefastfood
- [JL] https://jakelee.co.uk/aug-nov-idle-android-game-reviews/
- [JU] https://justuseapp.com/en/app/1600871388/eatventure/reviews
- [CB] https://www.complaintsboard.com/eatventure-b149061
- Play: https://play.google.com/store/apps/details?id=com.hwqgrhhjfd.idlefastfood
- [AS] App Store listings: https://apps.apple.com/us/app/eatventure/id1600871388 , https://apps.apple.com/mz/app/eatventure/id1600871388 , https://apps.apple.com/hk/app/eatventure/id1600871388
- [AD] https://adapty.io/paywall-library/eatventure/
- [MG] https://mobilegamer.biz/miniclip-has-acquired-lessmore-maker-of-eatventure-and-we-are-warriors/ ; [WN] https://wnhub.io/news/investment/item-47273
- [MO] https://www.moloco.com/zh/case-studies/lessmore-exceeds-roas-goal
- Ranking article: https://www.sportsplayoffidletycoon.com/best/idle-tycoon-games/
