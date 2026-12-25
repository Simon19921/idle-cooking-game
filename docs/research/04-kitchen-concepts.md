# Kitchen Inventory: concepts to reuse as game mechanics

Read 2026-12-24 from `/home/user/kitchen-inventory` (nothing changed there; no web used). Marks: **[S]** read in that repo (file named), **[G]** my own design idea, rating or inference. Every "Game" line below is [G], every "App" line is [S]. Paths: `lib/`, `pages/`, `components/` are under `apps/web/src/`. "Fun n/5" is a judgement, not a test.

## The ten things that matter for our game

1. **Perishability is the original hook** [G]. The app estimates how long 326 foods keep, by place [S, `lib/shelfLife.data.json`]. An idle game where stock ages gives a reason to choose, not only to wait.
2. **Never destroy value while the player is away** [G]. Old stock drops to a lower use (stew, stock, compost), never to zero.
3. **Fridge, freezer, pantry are a ready-made three-way storage puzzle**, with open/closed and a "days left" memory through freezing [S, `lib/shelfLife.ts`, migration `20261223150000_days_left.sql`].
4. **"Cook from what you have" is the core verb** [G], from `lib/chefPick.ts`: soonest-expiring first, then fewest missing.
5. **Leftovers make production chains**: a dish becomes an ingredient [S, `lib/leftovers.ts`].
6. **Most app features are chores** (confirm a list, rename, fix an amount). Automate them or drop them [G].
7. **Real store prices are out**: GroceryPulse's terms cover comparing prices for a shopper only [S, `docs/PRICES.md`]. Invent prices.
8. **Cleanly reusable**: food pictures (MIT), USDA times (public domain in the US), bilingual food names, the colour system.
9. **No game engine here**: the code is React forms plus a server. Offline cache is read-only, so the game needs its own save system [S, `lib/cache.ts`].
10. **Identity** [G]: a Québec home kitchen (Chef Popote, sugar shack, réveillon), waste-nothing cooking, bilingual from day one.

## Concepts and mechanics

### A. Storage and time

**1. Inventory by place** (`pages/InventoryPage.tsx`). App: fridge, freezer, pantry, grouped by category, soonest first.
- Game: each place has slots and an age rate. Pantry: large, only dry goods last. Fridge: medium, days. Freezer: small, months, but needs thawing. Player chooses what gets a slot; each slot upgrade costs ×1.15 the last. Idle: chefs draw from shelves by a priority rule you set. Scales to cold rooms, cellar, warehouses.
- Fun 4: real trade-off, instantly readable.

**2. Expiry dates** (`lib/shelfLife.ts`, `data/foodkeeper/`). App: estimate by food and place. Fridge examples: ground beef 1 day, chicken breast 2, milk 7, carrot 14; rice 730 in the pantry.
- Game A: freshness f from 1 to 0 over the food's life (1 game day ≈ 10 min). Sale value = base × (0.5 + f). Choose: sell now fresh, or hold for a bigger recipe. Offline, stale stock auto-becomes stock or compost (a second currency).
- Game B: fragile foods earn more (value ∝ 1/√days): meat is a risky, rich line, rice a safe, poor one.
- Fun 4 as a value curve; 1 as plain loss (punishes absence).

**3. Expiring soon, alerts, Chef's voice** (`lib/chefPick.ts`, `components/ExpiryAlerts.tsx`, `supabase/functions/send-expiry-push`). App: one digest each morning, signed by Chef Popote.
- Game: "Rescue board": 3 ageing foods; cooking all before they turn gives ×3 and a chain counter. One opt-in notification a day, never a scolding.
- Fun 4 for the board, 2 for notifications (nag).

**4. Closed and opened** (`lib/shelfLife.ts`, "Opened today", "one of many"). App: opening shortens the date (milk 3 days).
- Game: ingredients come in cases. A case never ages much; opening it releases 12 units with a short clock. "Auto-open" upgrades trade speed against waste.
- Fun 3: neat batching choice, fiddly if manual.

**5. Frozen, days-left memory** (migration `days_left`). App: opened food frozen then thawed has only the days it had before.
- Game: the freezer pauses the clock, never resets it; freeze cost grows with quantity. A "blast freezer" prestige upgrade restores 10% freshness. Skill: freeze early.
- Fun 4: simple, fair, strategic.

**6. Thawing** (`lib/thaw.ts`). App: warns the evening before what to take out for tomorrow's plan.
- Game: thaw takes real minutes (size × 2). Queue it before logging off so tomorrow's banquet is ready. A "sous-chef" automates it later (Paperclips-style unlock).
- Fun 3: a good session-end hook; boring if mandatory.

**7. Best before versus gone bad** (`docs/DECISIONS.md`, `shelfLife.ts`). App: dry goods say "check it", others "maybe gone bad".
- Game: "Inspect" a stale pantry item: 80% fine, 20% compost; a Nose skill raises the odds. Perishables never gamble.
- Fun 2: minor flavour. Do not suggest eating risky food as a reward.

**8. Running low, half left, usual amounts** (`components/Regulars.tsx`, `lib/atHome.ts`). App: regulars are re-added when below half their usual amount.
- Game: "standing orders": set a minimum per staple; a buyer restocks while away. Too high wastes, too low stalls the line. More order slots with levels.
- Fun 4: the best idle automation in the app.

**9. Clear them, This month, money saved** (`lib/moneySaved.ts`, `components/ThisMonth.tsx`). App: used versus thrown out, percent eaten, estimated dollars saved.
- Game: a "waste-free %" meter multiplies income (1 + rate²); monthly report card and cosmetic titles. Offline summary: "while away: cooked X, rescued Y".
- Fun 3: strong as a return screen, dull as statistics.

### B. Recipes and cooking

**10. Recipes from what is left** (`pages/RecipesPage.tsx`, `supabase/functions/suggest-recipes`).
- Game A: combinator: put 2 to 4 ingredients in the pot; a fixed table (no AI) reveals a dish. Discovery book; each dish has mastery (×1.02 per 10 cooks).
- Game B: daily menu draws 3 dishes favouring ageing stock; pick one for ×2.
- Fun 5: discovery plus stock pressure. Needs a hand-written recipe table; the repo has none (recipes come from AI at run time).

**11. Have / missing** (`lib/recipes.ts`). App: each card lists missing items and adds them to the list.
- Game: locked dishes show silhouettes and the one missing item: a visible next goal. Tap to order it.
- Fun 4: clear short-term target.

**12. Substitutions** (`lib/substitutes.table.ts`). App: hand-written swaps with ratios and notes (shallot for onion, lentils for ground beef).
- Game: a swap cooks at 60 to 100% quality; finding a new one adds an edge to a "pantry web" tree. Mastered swaps unblock production when a supply runs out.
- Fun 4: rare in cooking games, gives a skill tree grounded in real cooking.

**13. "Which meat?"** (`components/WhichFood.tsx`). App: generic "meat" or "fish" asks which one.
- Game: recipes with wildcard slots; the choice sets price, time and tags. 12 recipes × fillers = many variants cheaply.
- Fun 3: good content multiplier.

**14. Portions and servings** (`lib/scale.ts`). App: 1 to 24 servings.
- Game: batch size slider: bigger pots cost less per portion but sell slowly and may stale. Pots unlock ×1, ×4, ×24.
- Fun 3: standard, works.

**15. Leftovers** (`components/LeftoversPrompt.tsx`, `lib/leftovers.ts`). App: portions saved to fridge or freezer; a week in the fridge; eaten one by one.
- Game: unsold portions become ingredients (roast → sandwich → soup), each step worth more if the chain completes. Idle: a "next day" counter sells them.
- Fun 5: turns overproduction into depth.

**16. Cooking mode and timers** (`components/CookingMode.tsx`, `lib/cookTimers.ts`). App: tick steps; several timers.
- Game: stations with parallel timers; tapping a finished one in a 5 s window gives +25% (never a penalty). Automate station by station.
- Fun 3: needed, but every idle cooking game has it.

**17. Safe inside temperatures** (`docs/DECISIONS.md`). App: warns below 74/71 °C.
- Game: a "doneness" tap on a gauge for a critic's order.
- Fun 2: tiny and overused.

**18. I made it** (`components/CookedReview.tsx`, `lib/cooked.ts`). App: check what is left of each ingredient.
- Game: automatic deduction; at most an off-cut bonus ("peels → broth").
- Fun 1: pure bookkeeping.

**19. Favourites, last made, Did you like it, Don't suggest again** (`pages/SavedRecipesPage.tsx`). App: favourites rotate; dislikes hidden.
- Game: "signature dishes" (limited slots, ×2); a dish not served for a while earns a "comeback" bonus, forcing rotation.
- Fun 3.

**20. Week plan, AI fill, cook extra, restaurant and no-cook meals** (`pages/WeekPlanPage.tsx`, `lib/week.ts`, `components/PlanGenerator.tsx`).
- Game: the offline queue is a week of 7 slots (breakfast, lunch, supper). Plan it, leave, the kitchen runs it. Supper cooked double feeds next lunch free. "Night off" slot (restaurant) gives a buff and a doggy bag. Auto-fill unlocks late and is deliberately 10% worse than a good player.
- Fun 4: ideal offline-progression screen; a chore if required daily.

**21. Seasons and Québec holidays** (`lib/occasions.ts`). App: dates for Christmas and réveillon, sugar shack, Saint-Jean, barbecue, Thanksgiving, Halloween, etc., computed offline, Easter included.
- Game: calendar events with limited dishes and decorations, no server needed.
- Fun 4: cheap, distinctive live content.

**22. Diet and disliked foods** (`lib/dislikes.ts`). Game: regulars at the counter each refuse one food and love another; serving them well builds friendship perks.
- Fun 3: good customer personality.

**23. Ask Chef, change a recipe, chat** (`components/AskRecipe.tsx`, `ChangeWithAi.tsx`, `TellBar.tsx`, `supabase/functions/_shared/ai/`). App: free text to an AI.
- Game: no live AI (cost, offline, unpredictable output). Keep Chef Popote as a scripted mentor with tips, or "request cards" ("more servings", "no cream") the player solves with swaps.
- Fun 2 as chat, 4 as a mascot.

**24. Recipes from a link, text or photo; recipe sites** (`pages/RecipeLinkPage.tsx`, `lib/share.ts`). Game: "torn cookbook pages" drop as collectibles that complete a recipe. Never use real sites' content.
- Fun 2.

### C. Shopping and money

**25. Grocery list and aisles** (`pages/ShoppingListPage.tsx`, `lib/aisles.ts`, `AislesPage.tsx`). App: grouped by 9 aisles, reorderable.
- Game: the supply truck visits aisles in your order; same-aisle orders are loaded faster. Choose a route once, improve with upgrades.
- Fun 2: a plain list is a chore; the route is a small puzzle.

**26. Price comparison, split shopping, best per litre** (`lib/prices.ts`, `pages/PricesPage.tsx`).
- Game: 3 to 4 invented suppliers with rotating prices and pack sizes; splitting an order saves money but each stop costs time. An "accountant" later auto-picks.
- Fun 3: a light economy; per-unit maths is a chore unless hinted.

**27. Flyers and sales with end dates** (`pages/FlyerScanPage.tsx`). App: deals valid until a date, then the usual price returns.
- Game: a weekly flyer (seeded from the date, offline) with 5 deals; buy, then freeze or cook the glut. Rewarded ad option: one extra deal.
- Fun 4: a timed opportunity that feeds the freezer.

**28. Price history, usual price, estimates** (`lib/priceEstimates.ts`). Game: price graph, "22% under usual" tag.
- Fun 2: only for a market fan.

**29. Receipt, barcode, groceries photo, written-list scan, package sizes** (`pages/ScanPage.tsx`, `components/BarcodeScan.tsx`, `pages/ListScanPage.tsx`, `lib/barcode.ts`).
- Game: "delivery unpack": swipe crate items into the right place for a combo (optional, 10 s). Scanning real barcodes: not recommended (network, camera permission, cheating).
- Fun 3 for the swipe, 1 for scanning.

**30. AI certainty, unsure questions, Look again, one jar counted once** (`components/PhotoReview.tsx`, `PhotoReport.tsx`).
- Game: "mystery crate": items with blurry labels and a % guess; keep, or pay to look again. A small gacha with no money in it.
- Fun 3: surprise is good; watch loot-box rules if ever sold.

### D. People

**31. Households, up to 5** (`state/household.tsx`, `components/HouseholdsCard.tsx`). App: separate kitchens per household.
- Game: up to 5 locations (home, cottage, parents'), each with its own storage and climate; a van moves surplus. This is prestige or expansion.
- Fun 4 for locations. Later the basis of guilds (server needed).

**32. Member levels** (`supabase/migrations/20261219010000_member_rights.sql`). App: Owner, Manager, Member, Recipes and list.
- Game: hired staff with the same ladder, each rank unlocking what it may do alone (cook, then buy, then plan). Guild ranks later.
- Fun 3: a nice automation ladder.

**33. One-time invite codes, guests, live sync, share the list** (`services/supabase.ts`, `lib/share.ts`). Game: later, gift a crate of surplus by code; guild shared fridge.
- Fun 1 offline, 3 online.

### E. Less obvious

**34. Restaurant "We're back"** (`components/TodayMeals.tsx`): covered by 20. Fun 2.
**35. Evening reminder "Did you eat anything?"** (`lib/eaten.ts`): end-of-day closing-time bonus, opt-in. Fun 2.
**36. Undo everywhere; removal reason** (used, thrown, mistake): interface quality, not a mechanic. Fun 1.
**37. Rename check, translate names, metric/imperial, "counts only as"** (`components/RenameCheck.tsx`, `TranslateNames.tsx`, `lib/metric.ts`, `usedNames.ts`): chores. Fun 1. Only idea: a French/English name book for collectors.
**38. Daily AI quota per household** (`migrations/...ai_usage.sql`): an energy/stamina cap. Fun 1: players dislike energy; do not copy.
**39. Touch-and-hold shortcuts, accent colour, app icon colour** (`lib/shortcuts.ts`, `theme.ts`): colour themes as free or earned cosmetics. Fun 2.
**40. Weekly "Fridge rescue" (idea only, not built)** (`docs/BACKLOG.md`): 3 foods to save per week, "3 of 3 saved". Game: the weekly quest, and later the guild goal. Fun 4.

**41. Clear a place** (`components/ClearPlace.tsx`; `docs/SPEC.md`: empty the fridge, freezer or pantry before a big cleanup).
- Game: **prestige as "the big clean-out"**: empty the kitchen, turn all stock into permanent stars, reopen with a better cold room. The player chooses when; a preview shows stars gained (∝ √ of lifetime sales).
- Fun 4: a prestige reset that fits the theme without inventing one.

## What can be reused

### Data

| Dataset | In repo | Licence as recorded | Commercial game? |
| --- | --- | --- | --- |
| USDA FoodKeeper (661 foods, 25 categories) | `data/foodkeeper/foodkeeper-en.json` | "public domain in the US; public access" (README there) | Yes in the US; abroad very likely but not recorded [G] |
| Derived table: 326 foods, 1,444 English/French names, days by place, aisle, 57 with opened times | `lib/shelfLife.data.json` | Mixed: FoodKeeper, Health Canada, Thermoguide+, hand-written values | **Check first.** `LICENSE` names "published storage times" of Health Canada but records no licence; none recorded for Thermoguide+. Safest: keep FoodKeeper values and owner-written names, or use our own game numbers [G] |
| Statistics Canada average prices; table of 98 foods | `lib/typicalPrices.data.json` | Statistics Canada Open Licence, name the source; "does not constitute an endorsement" | Yes with attribution [S `build_typical_prices.py`] |
| Substitution table | `lib/substitutes.table.ts` | None third-party named; covered by the repo's all-rights-reserved notice | Yes if the game's owner is that rights holder [G] |
| GroceryPulse prices | fetched, not stored | Free shopper comparison use; no bulk copy or database | **No** |
| Open Food Facts | fetched | ODbL (attribution; share-alike for derived databases); picture licence not recorded | Possible with duties; avoid [G] |
| Store flyers, store sites, recipe sites | not stored | Their own terms (Metro: non-commercial) | **No** |

Categories (15), aisles (9) and places (3) are simple lists, free to reuse [G].

### Pictures
- 114 files in `apps/web/src/assets/food3d/` (Microsoft Fluent Emoji 3D, 160 px WebP, **MIT**: commercial use allowed, ship the licence text) [S]. Includes the cook used for Chef Popote. `data/food-pictures/build.py` downloads more; `lib/foodPictures.ts` maps names to pictures. Weakness: emoji look is generic and seen elsewhere [G].
- App icons (chef's hat, `apps/web/public/icons/`): own work, but give the game a new icon [G].
- `docs/ui/mockup.png`: origin and licence of its photos not recorded: do not reuse.

### Colours and style
`apps/web/src/index.css`: background `#0f0f0f`, card `#1a1a1a`, raised `#242424`, border `#2a2a2a`, text `#f5f5f5`, muted `#a3a3a3`, accent `#ff7a00`, ok `#3fbf55`, warn `#f5b400`; card radius 14 px, pill buttons, 44 px touch target, system font. Eight accents with contrast helpers (`lib/accents.ts`, `theme.ts`). "One filled button per screen, the rest folded" (`docs/SPEC.md`, "Crisp screens"). Good for menus; a game scene needs more colour and motion [G].

### Translations
`apps/web/src/i18n/locales/en.json` (1,540 strings) and `fr-CA.json` (Québec French). Reusable: places, categories, aisles, expiry phrases, common, crash, help/feedback form, parts of install: roughly 100 strings [G]. The rest is app-specific. The `my-add-ui-text` skill carries the French rules.

### Code
All "all rights reserved" (`LICENSE`); reuse assumes the same owner. Libraries keep their own licences.
- Useful: `lib/appUpdate.ts` (safe-moment self-update), `retry.ts`, `online.ts`, `cache.ts`, `remember.ts`, `errorLog.ts`, `theme.ts`, `occasions.ts`, `securityHeaders.ts`, Help and feedback with a 5-a-day limit (migration `help_and_crashes`), `android/` (WebView shell, about 1,200 lines of Java, local notifications, crash capture), CI and review workflows.
- Not useful offline: live sync (`state/inventory.tsx`), Supabase rules, AI functions. Keep for later online releases.
- Missing: game loop, offline earnings, save/migration, anti-clock-cheat. Note `ClockChange.test.ts` shows clock changes were handled for dates, not for cheating [S test name only].

## Five concepts that can give the game its own identity [G]

1. **The freshness clock that never wipes out** (2, 3, 7): value slides, old food moves down to stock and compost.
2. **Three places, open/closed, days-left memory** (1, 4, 5, 6): a storage strategy layer under the idle loop.
3. **Cook from what you have, with swaps** (10, 11, 12, 13): discovery and a skill tree from real kitchen logic.
4. **Leftovers chain and the week queue** (15, 20): yesterday's supper is today's ingredient and your offline plan.
5. **A Québec kitchen with Chef Popote** (21, 23, 27, 40): holiday events, weekly flyer and rescue quest, all offline, in two languages.

Weakest to copy: confirmations, amounts editing, renaming, scanning, price entry, quotas.

## Unsure or not found

- Health Canada and Thermoguide+ reuse terms for a paid product: not recorded; check the official pages before shipping their values.
- Public-domain status of FoodKeeper outside the US: not recorded.
- Whether the game's publisher is the holder of the repo's copyright: assumed, not confirmed.
- "Chef Popote": chosen for the app (`docs/DECISIONS.md`); no trademark search recorded.
- Provenance of the French food names and swap notes (hand-written or AI-drafted) not checked line by line.
- Fun ratings and all numbers in game rules are untested guesses. Loot-box rules not researched.
- Only partly read or skimmed: `docs/SPEC.md`, `PRICES.md`, `PROGRESS.md`, `DECISIONS.md`, most feature code (headers and exports).
- This file is longer than the 2,500-word guide because every concept was asked for.

## Sources (all in `/home/user/kitchen-inventory`)

`README.md`, `LICENSE`, `docs/SPEC.md`, `docs/GUIDE.md`, `docs/BACKLOG.md`, `docs/PRICES.md`, `docs/PROGRESS.md`, `docs/DECISIONS.md`, `docs/SERVICES.md`, `docs/ui/mockup.png`, `data/foodkeeper/`, `data/typical-prices/build_typical_prices.py`, `data/food-pictures/build.py`, `apps/web/src/` (files named above), `supabase/`, `android/`.
