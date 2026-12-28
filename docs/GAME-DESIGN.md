# Leftover Lane: the recommended game

Idea 1 of [GAME-IDEAS.md](GAME-IDEAS.md), in depth. Proposal of 2026-12-25; nothing here has been played. Its name is **Leftover Lane**, chosen by the owner on 2026-12-26 in place of the working title "Second Helping" ([name check](research/15-name-check.md)).

> Run a kitchen where nothing is wasted. Yesterday's roast is today's sandwich, tomorrow's soup and next week's garden.

## Promises to the player
1. You never lose anything by being away.
2. No ad ever plays unless you press the button, and it always pays what it says.
3. Nothing random is sold.
4. Your save survives updates and can be exported.
5. Money never helps in a guild war.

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
| 10:00 | First goal beyond today: "Pie" and the clean-out, greyed with its condition | A reason to come back |

## The five systems of version 1

### 1. The line
- Dishes are **stations** (toast, soup, roast, pie, pasta, curry, bakery, banquet). Levels cost more each time; output doubles at 10, 25, 50, 100, 150, 200.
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
About 60 in version 1. Each is bought once, has one joke, and does one of four jobs: multiply, automate, open a system, or tell a bit of story. Costs mix coins and compost. They return after a clean-out, except the ones marked "framed on the wall" (up to 5, chosen by the player).

### 5. The big clean-out
- Empties the kitchen: coins, stations, stock and cards. Keeps stars, recipes, framed cards, purchases, decor.
- Stars earned = `25 x √(lifetime income ÷ 2 billion)`, minus those already taken. Each star adds 5% income. Same as `balance/stations.json`, which the pace table below was tested with (owner's choice, 2026-12-27).
- The button always shows the stars waiting and what they are worth.

## Currencies: four, no more
| Currency | Earned by | Spent on |
|---|---|---|
| **Coins** | Dishes | Stations, steps |
| **Compost** | Scraps, chains | Cards, garden |
| **Stars** | Clean-out | Nothing: they simply count |
| **Spice** | Play (goals, events, daily jar), small amounts in bundles | Decor, extra framed card, event entry. Never war power |

## Does the pace work? First simulation
The draft numbers are in [`balance/stations.json`](../balance/stations.json) and were played by a simple robot player ([`balance/sim.mjs`](../balance/sim.mjs)). It buys whatever pays back fastest and leaves out the line, freshness choices and cards, so it checks the skeleton only, not the fun.

| | Light: 2 short visits a day | Normal: 4 visits | Keen: 6 visits, with boosts |
|---|---|---|---|
| Second dish | 86 s | 72 s | 51 s |
| Third dish | 5 min | 4 min | 3 min |
| Fourth dish | next morning | 19 min | 13 min |
| Clean-out worth doing (+50 stars) | 4 days | 42 h | 37 h |
| Each later kitchen, doubling the stars | about 3.5 days | about 40 h | about 30 h |

**What it taught:**
- The +2% per star found in other games is too weak here. At +5%, each new kitchen takes about as long as the last while the numbers double.
- Typical wait between purchases in the first five minutes: 2 to 3 seconds. That is busy; the cards and the line will take part of that attention.
- The last dish needs several clean-outs, and the first two chapters' worth of content should be planned for about four weeks of play. **Chapter 2 must be ready about a month after launch.**

## Later systems, one per update
| System | Version | Summary |
|---|---|---|
| **Event kitchens** | 1.0 | A small separate kitchen for 7 to 10 days with one twisted rule and its own economy. Dates come from a calendar inside the app |
| **Chapter 2: the street** | 1.1 | Up to five kitchens you delegate; a van moves leftovers between them; the first kitchen keeps paying |
| **Regulars** | 1.2 | Eight guests with tastes and written requests; friendship brings small permanent perks |
| **Signature dish and service rush** | 1.3 | Six parts, a test kitchen with shown odds, a standing order, automatic stages with critics (idea 3). Nothing random is sold: spoons for the test kitchen come from play only |
| **Brigades and the banquet war** | 2.1 | See below |
| **Chapter 3: the city** | after 2.1 | Supply lines and joke brands (ideas 5 and 10) |

## The testers' board, from 0.1
A friendly ranking for the testers of versions 0.1 to 0.9, so they can see who got furthest. It is not a system of the game: it gives nothing and is cleared at launch ([decision](DECISIONS.md#2026-12-28--a-testers-board-from-version-01)).
- **Ranked by** kitchen (the first kitchen is 1, each clean-out adds one), then stars, then who got there first. Each row also shows the furthest dish reached.
- **Shown** on its own screen inside the game: the top 20 and your own row.
- **Offline:** the game keeps the last list it loaded and sends your best progress when it is online again. Playing never waits for it.
- **Name:** chosen by the player when they first open the board, 3 to 16 letters, digits or spaces, through a word filter. Nothing is sent before that.

## Brigades (guilds) and the Banquet war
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
