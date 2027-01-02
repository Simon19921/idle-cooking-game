# Leftover Lane: the recommended game

Idea 1 of [GAME-IDEAS.md](GAME-IDEAS.md), in depth. Proposal of 2026-12-25, adapted on 2026-12-27 to the owner's request: single player first, with a loop that never ends, and a livelier kitchen. Nothing here has been played. Its name is **Leftover Lane**, chosen by the owner on 2026-12-26 in place of the working title "Second Helping" ([name check](research/15-name-check.md)).

> Run a kitchen where nothing is wasted. Yesterday's roast is today's sandwich, tomorrow's soup and next week's garden. Then pack up, and open the next kitchen of the tour.

## Promises to the player
1. You never lose anything by being away.
2. No ad ever plays unless you press the button, and it always pays what it says.
3. Nothing random is sold.
4. Your save survives updates and can be exported.
5. The game never runs out: after the last place, the tour goes on.
6. If brigades come one day, money never helps in their war.

## The first ten minutes
The screen starts almost empty and grows. Each step below adds one thing.

| When | What appears | Why it matters |
|---|---|---|
| 0:00 | One order ticket: "Toast". One button, a greyed hint of the upgrade row with the coins that open it, and the kitchen printed in ink | Cooking by hand, one tap, one coin sound |
| 0:20 | Upgrade row | First purchase |
| 1:10 | Soup, and the first cook | Automation is a reward |
| 2:00 | The line: Prep → Cook → Serve, the slowest step marked | First real decision |
| 4:00 | Roast, and the first leftover: "3 slices left" | The game's idea shows itself |
| 5:00 | The fridge. Roast → sandwich | First chain, the No waste meter appears |
| 7:00 | First recipe card: "Label maker" | Oldest food is used first, automatically |
| 10:00 | First goals beyond today: "Pie", and a postcard of the next place, greyed with its condition | A reason to come back |

## The five systems of version 1

### 1. The line
- Dishes are **stations**, six in each place (in the first: toast, soup, roast, pie, pasta, curry). Levels cost more each time; output doubles at 10, 25, 50, 100, 150, 200.
- Every dish goes through Prep, Cook and Serve. Each step has a speed; income follows the slowest. One upgrade button per step, the slowest marked with a sign and a colour.
- A speed upgrade helps the dish already on that step at once: it keeps the share already done, and the rest runs at the new speed.
- Buy x1, x10 or up to the next milestone. Hold to repeat.

### 2. Freshness and storage
| State | Shown as | Sold as is | In soup, pie, sandwich |
|---|---|---|---|
| Fresh | full circle, green | x1.5 | x1 |
| Good | three quarters, yellow | x1 | x1 |
| Tired | half, orange | x0.7 | **x1.2** |
| Scraps | quarter, brown | not sold | becomes compost |

- Food moves one state per period; the period depends on the place. Pantry: only dry food keeps. Fridge: slow. Freezer: clock stopped.
- **While you are away the clock stops at Tired.** Nothing becomes scraps in your absence.
- The player sets two things only: what gets the freezer slots, and which dish the kitchen favours. From the "Label maker" card on, oldest-first is automatic.
- Game numbers are our own, not real storage advice. The game never suggests that spoiled food is good to eat.

### 3. Leftovers and the No waste meter
- Unsold portions go to the fridge and feed the next dish of the chain: roast → sandwich → soup → compost → herbs. Herbs raise one dish's price for a while.
- The meter is the share of food used over the last hour of play. Income x1 at 0% to x2 at 100%. It never goes under x1, and it holds its value while you are away.

### 4. Recipe cards
About 60 in version 1. Each is bought once, has one joke, and does one of four jobs: multiply, automate, open a system, or tell a bit of story. Costs mix coins and compost. **Once bought, a card is kept for good,** through every place and lap. Up to 5 can be "framed on the wall": a framed card counts double, and the player changes them freely.

### 5. The big clean-out: moving to the next place
- Packs up the kitchen and opens the next place of [the tour](#the-tour-the-loop-that-never-ends). Leaves behind coins, stations and stock. Keeps stars, recipe cards, the [garden](#the-kitchen-garden-10), purchases, decor.
- It opens when the stars waiting are at least the stars a player who left every place as soon as it opened would hold there, plus 50: so 50 for the first place, then 100, 200, 400. On that path, that is the stars already held plus 50. The player can stay longer for more; nothing is lost by waiting. Half of the stars a player holds beyond that path are asked again, so staying longer still makes the next places shorter, without letting the stars run away from the prices.
- Stars earned = `25 x √(lifetime income ÷ 2 billion)`, minus those already taken. Each star adds 5% income. Same as the stations table, which the pace table below was tested with (owner's choice, 2026-12-27).
- The button always shows the stars waiting and what they are worth.

## The tour: the loop that never ends
Six places at launch. Each has six dishes, its own cut-paper scenery, and **one rule that changes how you play**, not only the numbers.

| # | Place | Its rule |
|---|---|---|
| 1 | **Corner Kitchen** | None: it teaches the line, freshness and leftovers |
| 2 | **Bakery** | *Rise:* dough rests before baking. Portions come in big batches, so the order in which you start them matters |
| 3 | **Harbour Grill** | *Tide:* the catch ages twice as fast, but sells for more while fresh |
| 4 | **Mountain Hut** | *Frost:* the freezer is free and large, but thawing takes a step of its own |
| 5 | **Night Market** | *Crowd:* guests come in waves. Stock up between them |
| 6 | **Banquet Hall** | *Full table:* dishes sell as a set, so the weakest station holds back the feast |

**The next laps.** After the Banquet Hall the tour comes back to the Corner Kitchen, with bigger numbers:
- **Laps 2 to 5:** each place also borrows one rule from another place, a different one each lap.
- **Laps 6 to 11:** two borrowed rules. No place ever has more than three rules at once.
- **After that** the mixes return in another order, forever. The robot player tries every mix. When two rules make a place impossible or trivial together, the strength of one is changed for that pair, so that no mix is dropped and none comes back early.
- **To see it change:** each lap has its own paper and light (day, evening, autumn, snow), and a stamp in the passport.
- **At four visits a day,** the first eleven laps take almost four months, each with a new mix.

**Why the numbers can go on for ever.** Each place is 4 times dearer (the second one 6 times, because the first is a quick start) and 2 times richer than the one before, while the stars about double. The three cancel out, so a place always takes about the same time ([the simulation](#does-the-pace-work-first-simulation)). Large numbers are exact enough for this from the start.

**How the rules play (WO-20).** The rules are in [the places table](../packages/data/src/tables/places.json), with their numbers; the robot player plays each mix of the first 11 laps against the same place without rules, and 20 laps ([the report](../ops/reports/tour.md)).
- *Rise:* what the kitchen earns waits in the oven and comes out every 2 minutes in one batch, 10% larger.
- *Tide:* food ages twice as fast; what sells fresh brings 1.5 times as much.
- *Frost:* every leftover goes to a freezer four times as large, where nothing ages; leftovers come back at half speed while they thaw.
- *Crowd:* for one minute in four, guests buy three times as much, and between waves a third, so a whole round sells what a plain place sells. Leftovers stocked between waves are used during them.
- *Full table:* every dish earns 0.7 times as much, and 1.3 times more for each milestone that all six dishes have reached, up to twice as much. A dish not bought yet holds the feast at 0.7.
- **Framed cards** count double from the second place on: a card that doubles a dish triples it.

**Old places are not lost.** From the second lap a cook stays behind in each place you finished: it sends a postcard with a small gift each day you play: a minute of what the kitchen earns, for each cook. Chapter 2 turns this into real kitchens you delegate.

**New places** are the main content of later updates. One more place makes every lap longer and adds a rule to every mix.

## A living kitchen
The owner's request: more animation, stations that act on each other, faster as they improve, without losing the details. Everything is jointed cut paper, as in [look 2](LOOKS.md#look-2-taken-further-2026-12-26).

**What passes between the stations is really there.** Each portion is a paper piece handed from one cook to the next; none appears by itself.

| Kind | Examples |
|---|---|
| **Handing over** | The prep cook slides the board along the counter; the cook tips it into the pot; the plate runs down the line to the server. The van and the fridge door open for leftovers: a slice of roast is carried back and becomes a sandwich |
| **Helping** | When a step waits, its cook leans over, passes the pepper, or holds the next plate ready. The slowest step gets worried looks, and its flag flutters |
| **Reacting** | Steam from the soup fogs the baker's glasses. A dropped lid makes everyone jump. A milestone is a high five that travels down the line |
| **Small moments** | A cook tastes and nods, sweeps, naps on a flour sack when there is no work. One at a time, rare enough to stay a surprise |
| **The place itself** | Boats pass at the Harbour, lanterns swing at the Night Market, snow is brushed off at the Hut |

**Speed**
- Each milestone of a step makes its movements 20% faster, **up to 1.8 times** the first speed, and never more.
- Past that, efficiency shows in other ways: fuller trays, two plates at once, then a second pair of hands. A strong kitchen looks *busy*, not *fast-forwarded*.
- Small moments and faces always play at their normal speed.

**Limits**
- The scene only shows what the rules decide. An animation never delays, blocks or changes what is earned.
- At most about 150 moving pieces, half of what the trial phone drew without a late image; fewer on a slow phone, by itself.
- The "less movement" setting keeps the handing over and stops the rest. Nothing flashes.

## Currencies: four, no more
| Currency | Earned by | Spent on |
|---|---|---|
| **Coins** | Dishes | Stations, steps |
| **Compost** | Scraps, chains | Cards, [the garden](#the-kitchen-garden-10) |
| **Stars** | Clean-out | Nothing: they simply count |
| **Spice** | Play (goals, events, daily jar), small amounts in bundles | Decor, extra framed card, event entry. Never war power |

## Does the pace work? First simulation
The draft numbers are in [the stations table](../packages/data/src/tables/stations.json) and were played by a simple robot player ([`balance/sim.mjs`](../balance/sim.mjs)). It buys whatever pays back fastest and leaves out the line, freshness choices, cards and the rules of the places, so it checks the skeleton only, not the fun.

| | Light: 2 short visits a day | Normal: 4 visits | Keen: 6 visits, with boosts |
|---|---|---|---|
| Second dish | 86 s | 72 s | 51 s |
| Third dish | 5 min | 4 min | 3 min |
| Fourth dish | next morning | 19 min | 13 min |
| Clean-out worth doing (+50 stars) | 4 days | 42 h | 37 h |
| Each later place of the tour | about 3.6 days | about 42 h | about 27 h |
| First lap of six places | 23 days | 10.5 days | 8 days |
| Twentieth lap | 21.5 days | 10.5 days | 7 days |

**What it taught:**
- The +2% per star found in other games is too weak here. At +5%, each new kitchen takes about as long as the last while the numbers double.
- Typical wait between purchases in the first five minutes: 2 to 3 seconds. That is busy; the cards and the line will take part of that attention.
- **The loop holds:** the twentieth lap takes as long as the second, with no wall and no runaway, even when the player leaves late with more stars than needed.
- In one kitchen the seventh and eighth dishes came long after the best moment to leave. So each place has six dishes.
- A curious player sees the six places in 8 days to 3 weeks. After that, the new mixes of rules carry the interest: they must feel different, and only players can say so.

**On the real rules (WO-08):** the robot player now plays the rules themselves in every check, against targets drawn from this table; [its latest pace](../ops/reports/pace.md). It is faster than this table, most of all for the keen player (about a day a place), because the line, the meter and the guests pay more than the first simulation counted.

## Later systems, one per update
**All of the single-player ones come before anything multiplayer** (owner, 2026-12-27).

| System | Version | Summary |
|---|---|---|
| **Small moments and long goals** | 0.1 to 1.2 | Callers and parcels at the back door, Full steam, certificates, the inspector, errand cooks and house rules ([below](#small-moments-and-long-goals)) |
| **Kitchen garden** | 1.0 | Compost grows small bonuses kept for good: the first talent system ([below](#the-kitchen-garden-10)) |
| **Event kitchens** | 1.0 | A small separate kitchen for 7 to 10 days with one twisted rule and its own economy. Dates come from a calendar inside the app |
| **Chapter 2: the street** | 1.1 | Up to five finished places reopen as kitchens you delegate; a van moves leftovers between them and the place you are in |
| **Regulars** | 1.2 | Eight guests with tastes and written requests; friendship brings small permanent perks |
| **Signature dish and service rush** | 1.3 | Six parts, a test kitchen with shown odds, a standing order, automatic stages with critics (idea 3). Nothing random is sold: spoons for the test kitchen come from play only |
| **Chapter 3: the city** | 1.4 | Supply lines and joke brands (ideas 5 and 10) |
| **New places** | every update | One or two more stops on the tour, each with its dishes, scenery and rule |
| **Brigades and the banquet war** | 2.1, only if gate 2 says go | See below |

## The kitchen garden (1.0)
The first talent system, chosen by the owner on 2026-12-28 ([decision](DECISIONS.md#2026-12-28--the-kitchen-garden-is-the-first-talent-system)). Nothing is wasted, not even the waste: compost grows small bonuses that are kept for good, through every place and lap.

- **Opens** when you leave the first place, so the first place stays as it is. Three beds at first, one more each lap, up to nine.
- **One bed, one plant.** Planting a seed costs compost. It grows on game time, also while you are away, and works the moment it is grown: there is nothing to collect.
- **Ranks:** each plant grows to rank III in its own bed. The next rank costs 3 times the compost and takes twice as long to grow.
- **Nothing is sold:** no seeds, no faster growth, no extra bed. Spice and ads never touch the garden.
- **Look:** an empty bed is printed in ink. Planting tears it into coloured paper, and the plant rises as it grows, like every other unlock.
- **New places** each bring one plant of their own, so the beds after the fifth have something to hold.

| Plant | Rank I costs | Grows in | Each rank gives |
|---|---|---|---|
| Thyme | 400 compost | 8 h | Income +4% |
| Rosemary | 700 compost | 12 h | Away earnings +1 h |
| Tomato vine | 1,200 compost | 24 h | Stations and steps 6% cheaper |
| Bay tree | 2,500 compost | 3 days | No-waste meter max +0.1 |
| Lemon tree | 4,000 compost | 5 days | Fridge +30%, tips +20% |

**Fully grown** (all five at rank III): income +12%, prices 17% lower, 3 more hours away, meter up to x2.3, fridge 2.2 times larger, tips 1.7 times larger. The lemon tree alone takes 35 days to grow its three ranks, so a full garden takes over a month.

**Pace, first estimate.** The robot player of WO-08, with the garden added as changes to its tables (2026-12-28, not yet in the checks): the first place is unchanged; in the first lap later places get 20% shorter for the light player and 7 to 8% for the normal and keen ones; from place 19 on, about a fifth shorter for light and normal, and no change for keen. The garden helps most those who visit least.

## Small moments and long goals
Chosen by the owner on 2026-12-29 ([decision](DECISIONS.md#2026-12-29--small-moments-and-long-goals)), from a review of another idle game: it showed that small things happening every minute while you watch keep a short visit lively. Here they are earned by play, add no currency, and are never sold.

**Rules for all of them**
- **Only from play.** Nothing here is sold, and no ad unlocks it, except the errand taxi below. Where chance decides, its odds are on a card in the recipe book.
- **Nothing opens by itself.** A caller waits at the door, a certificate shows a dot on the wall. One popup at a time.
- **Temporary boosts add, they don't multiply.** Rush hour's x2 and a bus tour's x9 make x10, not x18, so the Rush hour ad keeps its worth and the pace holds.
- **Game time.** Everything that waits or refills counts game time, never the phone's clock that a player can move.
- **No chores:** anything done by hand more than ten times gets an automation card.
- **Tested:** the robot player plays each one before its version is done.

### While you play
| Idea | From | What happens |
|---|---|---|
| **Tips on the counter** | 0.1 | Guests sometimes leave a tip on the counter: a tap gives a few seconds of income. The *Tip jar* card, in the first place, then collects them by itself |
| **Callers at the back door** | 0.5 | While you play, someone knocks every 1 to 2 minutes. Tap the door to let them in: a food blogger (tips x10 for 15 s), a bus tour (income x9 for 60 s), a neighbour with spare vegetables (compost), and rarely a wholesaler (an hour of income at once). Nobody knocks while you are away, and ignoring a knock costs nothing |
| **Parcels by the door** | 0.5 | Every 30 minutes of game time, also while away, a parcel is left at the back door, up to 12. Open them when you like: each is a caller with twice the effect |
| **Perfect plate** | 0.5 | About 2% of plates come out perfect, with a gleam and a nod from the cook, and sell for x5. A few recipe cards raise the chance |
| **Full steam** | 1.0 | A bell over the pass. Ringing it gives 20 s where every step runs at its top speed, each portion counts double on the No waste meter, and callers come in by themselves. It refills over 10 minutes. The kitchen shows it with shouts, flames and extra hands, never faster than the 1.8x limit of [a living kitchen](#a-living-kitchen) |
| **The catering order** | 1.0 | A few times a day, while you play, a huge order arrives (a 200-plate wedding). The whole line works on it for a minute, for a large payment and plenty of leftovers. It suits the Banquet Hall's *Full table* rule |

### Long goals
| Idea | From | What happens |
|---|---|---|
| **Certificates on the wall** | 0.5 | Framed goals such as "1,000 soups served", "A week at 100% No waste", "Every place of lap 3". Each adds income +0.5% for good, through every place and lap. About 60 at first; new places bring more |
| **Dishes that grow up** | 0.5 | At the 50th and 150th level a dish changes into a finer one, such as toast, then bruschetta, then a crostini board, with its own drawing. Only the look changes: the price follows the usual milestones |
| **Hidden things** | 0.5 | Small jokes to find: wake the cook asleep on a flour sack with ten taps, turn a recipe card over, open the fridge during the night lap. Each find adds a story card. None is needed to go on |
| **Goals say where they work** | 0.5 | Every goal and recipe-card condition is marked "while playing" or "also while away" |
| **Night shift cards** | 0.5 | Two recipe cards, each raising away earnings by 25%, beside the garden's rosemary |
| **Today's specials** | 0.8 | Three specials a day from the calendar ("Sell 40 tired soups", "Keep 90% No waste for an hour"), each doable in two short visits. They fill the daily spice jar; a weekly market list gives a piece of decor. Missing a day costs nothing: there is no streak |
| **The inspector's visit** | 1.0 | Once the sixth dish of a place is open, the health inspector can come for 60 s and watch freshness and waste. Passing frames a certificate and gives that place income +10% on every later lap. Failing costs nothing, and they come back the next day. The visit never stands in the way of leaving. The brigade Inspector of 2.2 is a separate thing |
| **Outfits from play** | 1.0 | Chef outfits won with certificates (a hundred perfect plates gives the pastry chef's whites), and seasonal hats in event kitchens. Looks only, like the outfits of the shop |

### Helpers and house rules
- **Errand cooks (1.1, with Chapter 2).** The cook who stays behind in each finished place can run an errand: the market (3 h, compost), the docks (8 h, leftovers for the van), a farm (1 day, a rare herb that raises one dish's price for a day). Each errand makes them a little better, up to level 10. One button sends them all, and they come back on game time, also while away. Once a day an optional **taxi** ad brings every cook home 3 h early ([the plan's ads](PLAN.md#6-money-ads-bundles-events)).
- **House rules (1.2).** Rules pinned on the kitchen wall, each with a bonus and a drawback, switched on or off at any time and free to undo. For example: *Leftovers only* (compost x2, fresh food sells x0.8), *Slow cooking* (steps 30% slower, every dish x1.6), *Freezer off* (tips +40%). About eight at first, opened by certificates. Two at most at once, on top of the place's own rules. The robot player tries them with every mix; one that makes a mix impossible or trivial is weakened there, as for the laps.

### Kept in mind, not planned
Each could come later, once the systems it leans on exist and players have been heard:
- **Plating sprint:** a rare 30-second tapping game, plates sliding past, paying parcels. To weigh when the service rush of 1.3 is designed, with large tap targets and no tight timing.
- **Fridge raid:** open the back fridge's boxes one at a time; the forgotten one ends the raid. The joke must stay dry, and never suggest spoiled food is good to eat.
- **Apron of patches:** already kept for later in the [garden decision](DECISIONS.md#2026-12-28--the-kitchen-garden-is-the-first-talent-system).
- **A door to an old place:** ten minutes back in a finished place for its special leftover, if Chapter 2's delegated kitchens leave room for it.
- **The lane:** a street view of the neighbours, the supplier and the regulars, with bits of story; with Regulars or Chapter 2.

## The testers' board, from 0.1
A friendly ranking for the testers of versions 0.1 to 0.9, so they can see who got furthest. It is not a system of the game: it gives nothing and is cleared at launch ([decision](DECISIONS.md#2026-12-28--a-testers-board-from-version-01)).
- **Ranked by** kitchen (the first kitchen is 1, each clean-out adds one), then stars, then who got there first. Each row also shows the furthest dish reached.
- **Shown** on its own screen inside the game: the top 20 and your own row.
- **Offline:** the game keeps the last list it loaded and sends your best progress when it is online again. Playing never waits for it.
- **Name:** chosen by the player when they first open the board, 3 to 16 letters, digits or spaces, through a word filter. Nothing is sent before that.

## Brigades (guilds) and the Banquet war
*Everything from here to "Regions" waits until the single-player game is complete and players come back.*

- **Brigade:** up to 30 cooks. A Head Chef, up to 3 Sous-chefs, Cooks. Open, on request, or by invitation code.
- **War:** 5 days, then 2 days of rest. Five brigades of similar rating per table.
- **Orders:** three a day per cook. Each is a tiny puzzle: a request ("something warm with leftovers"), a shared basket of six ingredients, choose three. 50 to 150 points for how well it fits: request, freshness, a swap well used.
- **Score:** points earned ÷ points the signed-up cooks could have earned (at least five counted). Six keen cooks can beat thirty sleepy ones.
- **Catching up:** orders wait two days, so people who play at weekends still count.
- **Fair:** everybody has the same basket. Stars, purchases and ads change nothing. The server deals the orders and computes the points.
- **Rewards:** titles, decor, recipe pages, a little spice. A personal chest at 600 points, whatever the rank.
- **Few players:** empty places are filled by kitchens clearly marked "Computer rival", or by a brigade's own last week.
- **Second format, later:** the Health Inspector, a weekly boss that a brigade beats together, with no loser.

## Chat
1. **First:** preset phrases and food stickers, translated by the app itself, nothing to moderate except names.
2. **Then, only if players ask:** free text inside the brigade, off until switched on, with report, block, mute and word filter.
3. **Never:** private messages, images, voice, links.

## Regions
One world and one database at any size. The game has no live action, so distance does not matter. Players are grouped by league, language and three war start windows (Americas, Europe and Africa, Asia and Pacific). Separate servers would only create empty ones.

## What it must not become
- A kitchen of chores: any task done by hand more than ten times gets an automation card.
- A pile of currencies, badges and popups: one popup at a time, a dot only when something can be collected.
- A cartoon for children: adult characters and dry humour. This also matters for Québec's advertising law (see the plan).
