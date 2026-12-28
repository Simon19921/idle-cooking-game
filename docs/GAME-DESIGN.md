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
| 0:00 | One order ticket: "Toast". One button | Cooking by hand, one tap, one coin sound |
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
- It opens when the stars waiting are at least the stars already held, plus 50 (so 50 for the first place). The player can stay longer for more; nothing is lost by waiting.
- Stars earned = `25 x √(lifetime income ÷ 2 billion)`, minus those already taken. Each star adds 5% income. Same as `balance/stations.json`, which the pace table below was tested with (owner's choice, 2026-12-27).
- The button always shows the stars waiting and what they are worth.

## The tour: the loop that never ends
Six places at launch. Each has six dishes, its own cut-paper scenery, and **one rule that changes how you play**, not only the numbers.

| # | Place | Its rule |
|---|---|---|
| 1 | **Corner Kitchen** | None: it teaches the line, freshness and leftovers |
| 2 | **Bakery** | *Rise:* dough rests before baking. Portions come in big batches, so the order in which you start them matters |
| 3 | **Harbour Grill** | *Tide:* the catch ages twice as fast, but sells for double while fresh |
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

**Old places are not lost.** From the second lap a cook stays behind in each place you finished: it sends a postcard with a small gift each day you play. Chapter 2 turns this into real kitchens you delegate.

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
The draft numbers are in [`balance/stations.json`](../balance/stations.json) and were played by a simple robot player ([`balance/sim.mjs`](../balance/sim.mjs)). It buys whatever pays back fastest and leaves out the line, freshness choices, cards and the rules of the places, so it checks the skeleton only, not the fun.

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

## Later systems, one per update
**All of the single-player ones come before anything multiplayer** (owner, 2026-12-27).

| System | Version | Summary |
|---|---|---|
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
