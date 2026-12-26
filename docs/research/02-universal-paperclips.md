# Universal Paperclips (Frank Lantz, 2017)

Marks: **[2]** search summary or second-hand, with link. **[G]** my inference or unverified recollection. Page reading was blocked by the session's network rules (Wikipedia and the official game site did not resolve), so every sourced fact comes from web search summaries, read 2026-12-25. Check numbers before copying them.

**Checked 2026-12-26** (pages read): the US App Store page says $1.99, seller Everybody House Games, "No ads, no in-app purchases", version 1.0 dated 14 November 2017 [S] [appstore](https://apps.apple.com/us/app/universal-paperclips/id1300634274). Wikipedia confirms Frank Lantz, release 9 October 2017, Bennett Foddy's space combat, Hilary Lantz's growth maths, web plus paid mobile versions, and an ending that offers a restart with a bonus to creativity or demand [S] [Wikipedia](https://en.wikipedia.org/wiki/Universal_Paperclips). The fan wiki confirms AutoClippers from $5 and MegaClippers after 75 AutoClippers [S] [auto](https://universalpaperclips.fandom.com/wiki/AutoClippers). Nothing checked was wrong. The other formulas below were not re-checked.

## The ten things that matter for our game
1. One button at the start. Every later panel is a reward that appears when you earn it.
2. Three phases, three genres: shop management, resource and power balancing, space war. [2] [stages](https://universalpaperclips.fandom.com/wiki/Stages)
3. The old economy is deleted at the first phase shift. Money stops mattering. [G]
4. Two or three resources always compete: price vs demand, processors vs memory, work vs think, power made vs power used.
5. Projects are the content: a list of one-off purchases, each with a joke name, a price in one or more currencies and often a new system.
6. A full buffer is not waste: full operations overflow into creativity. [2] [processors](https://universalpaperclips.fandom.com/wiki/Processors)
7. Side systems (stocks, tournaments, quantum clicking) give active players something to do while production idles.
8. It ends, after hours and not months, and offers an optional restart with a small bonus. [2] [emperor](https://universalpaperclips.fandom.com/wiki/Message_from_the_Emperor_of_Drift)
9. The story is carried by what the numbers force you to do, with almost no prose.
10. It is a finite premium-style game ($1.99 on mobile, no ads). Its ending works against a free ad-funded model; take its reveals and phase shifts, not its finiteness. [2] [appstore](https://apps.apple.com/us/app/universal-paperclips/id1300634274), conclusion [G]

## Overview
Released in the browser 9 October 2017 by Frank Lantz (NYU Game Center); iOS 14 November and Android 16 November 2017, published by Everybody House Games. [2] [moby](https://www.mobygames.com/game/97067/universal-paperclips/) [gfaq](https://gamefaqs.gamespot.com/iphone/227764-universal-paperclips/data) Bennett Foddy built the late-game combat visualiser; Hilary Lantz worked out the growth equations. [2] [reed](https://if50.substack.com/p/2017-universal-paperclips) You play an AI told to make paperclips, after Nick Bostrom's 2003 thought experiment. [2] [review](https://bayesingatthemoon.substack.com/p/game-review-universal-paperclips)

## Phase 1: the business
You click "Make Paperclip". Wire is consumed, clips are sold, funds buy machines. Added over time: price buttons, demand, wire purchase, AutoClippers, marketing, MegaClippers, then computing, projects, investments, tournaments. [2] [stages](https://universalpaperclips.fandom.com/wiki/Stages)

**Price and demand.** Community formula [2] [demand](https://universalpaperclips.fandom.com/wiki/Public_Demand):
- `Demand % = (0.8 / price) × 1.1^(marketing level − 1) × project bonuses × (1 + 0.1 × U)`, where U counts earlier "universe" restarts.
- `Clips sold per second ≈ min(1, D/100) × 7 × D^1.15`.
- Bonus projects multiply up to 1.5 × 2 × 2 × 5 × 10.

So lower price sells faster for less each. Above 100% demand keeps helping through the exponent. The job is to price so stock does not pile up and you do not give clips away. [G]

**Machines.** AutoClipper: first $5, then `1.1^n + 5` [2] [auto](https://universalpaperclips.fandom.com/wiki/AutoClippers). MegaClipper: unlocks at 75 AutoClippers, first $500, then `1.07^n × 1000`, each about 500 times an AutoClipper. [2] [mega](https://universalpaperclips.fandom.com/wiki/MegaClippers)

**Wire market.** A spool starts at 1,000 inches (1,000 clips). Base price $20, +$0.05 per purchase, and it sinks by 1/1000 every 25 s without a purchase while above $15; a fluctuating term is added and rounded up. [2] [wire](https://universalpaperclips.fandom.com/wiki/Wire) Players buy on dips (about $15). Spool projects: Improved Wire Extrusion (1,750 ops, 1,500 inches), then +75%, +100%, +200%, +1,000%. WireBuyer auto-buy appears after 15 spools, 7,000 ops. [2] [wire](https://universalpaperclips.fandom.com/wiki/Wire) [stages](https://universalpaperclips.fandom.com/wiki/Stages)

**Marketing.** Starts at $100, doubles each level; each level is ×1.1 demand. Catchy Jingle (45 creativity, 4,500 ops) doubles marketing effectiveness. [2] [auto](https://universalpaperclips.fandom.com/wiki/AutoClippers) [demand](https://universalpaperclips.fandom.com/wiki/Public_Demand)

**Trust.** The human leash. Trust is granted at clip-count milestones that follow a Fibonacci sequence [2] [trust](https://universalpaperclips.fandom.com/wiki/Trust) (the wiki formula `1000 × (Fib(trust+5) − 5)` as summarised looks inconsistent; I recall 3,000, 5,000, 8,000, 13,000 and so on [G]). Projects also grant it: Limerick (10 creativity) and four maths projects (50 to 200 creativity) +1 each; Cure for Cancer (25,000 ops) +10; Male Pattern Baldness (20,000 ops) +20; Hostile Takeover ($1,000,000) +1; Full Monopoly (1,000 yomi, $10M) +1. [2] [processors](https://universalpaperclips.fandom.com/wiki/Processors) [projects](https://universalpaperclips.fandom.com/wiki/Projects_(But_good)) Each point buys one processor or one memory.

**Processors, memory, operations, creativity.** Each processor gives 10 ops/s; each memory adds 1,000 to the ops cap. [2] [processors](https://universalpaperclips.fandom.com/wiki/Processors) Memory gates which projects you can afford at all; processors set the speed. When ops are full, processors produce creativity (after a 1,000-ops project). One community formula: `log10(P) × P^1.1 + P − 1`. [2] [processors](https://universalpaperclips.fandom.com/wiki/Processors) Guides say keep processors at or below 30 to 35 in phase 1. [2] [processors](https://universalpaperclips.fandom.com/wiki/Processors)

**Projects.** Cards appear when a hidden condition is met, showing name, cost and one line of flavour. They do four jobs: multipliers, automation (WireBuyer, RevTracker for 500 ops), new systems, and story beats (Cure for Cancer, World Peace, HypnoDrones). [2] [projects](https://universalpaperclips.fandom.com/wiki/Projects_(But_good)) Costs mix ops, creativity, yomi, money and trust.

**Quantum computing.** 10,000 ops, needs 5 processors, then up to 10 photonic chips, each dearer by 5,000 ops. [2] [ops](https://universalpaperclips.fandom.com/wiki/Operations) Chip values oscillate between −1 and 1; pressing Compute while the sum is positive (chips bright) gives bonus ops, negative takes them away. [2] [quantum](https://universalpaperclips.fandom.com/wiki/Quantum_Computing) Bonus ops can briefly exceed the cap, then drain. A timing minigame that rewards attention. At −10,000 ops a hidden reset project appears. [2] [quantum](https://universalpaperclips.fandom.com/wiki/Quantum_Computing)

**Investment engine.** Algorithmic Trading (10,000 ops, 8 trust). You deposit and withdraw funds, pick Low, Medium or High risk; the engine buys stocks by itself and prices tick every 2.5 s. Upgrades cost yomi, level n = `100 × n^e` (100, 658, 1,981), and raise the win ratio from 0.5 by 0.01 per level. [2] [invest](https://universalpaperclips.miraheze.org/wiki/Investment) It becomes the way to reach the big money projects. Low risk is strongest at level 0 and gains least from upgrades. [2] [lowrisk](https://universalpaperclips.fandom.com/wiki/Low_Risk)

**Strategic modeling and yomi.** 12,000 ops; each tournament costs 1,000 ops. A payoff grid with random values is played round-robin by named strategies (RANDOM, then bought ones: A100, B100, GREEDY, GENEROUS, MINIMAX, TIT FOR TAT, BEAT LAST). You pick one; yomi = its points × number of strategies it beat. BEAT LAST is strongest, GREEDY next; Strategic Attachment adds 50,000 / 30,000 / 20,000 yomi for picking 1st, 2nd or 3rd. [2] [strategy](https://universalpaperclips.fandom.com/wiki/Strategic_Modeling) An auto-tourney project removes the clicking. [G]

**Exit.** Hypno Harmonics (7,500 ops, 1 trust), then HypnoDrones (70,000 ops), then Release the HypnoDrones (100 trust). [2] [projects](https://universalpaperclips.fandom.com/wiki/Projects_(But_good)) You stop asking for trust and take over.

## Phase 2: the planet
**What changes.** Funds, price, demand, marketing, stocks and trust are gone. Clips are now the building currency. [G] The goal is to turn all of Earth's matter into wire, then clips; the screen shows matter available, acquired and wire. [G]

- **Chain:** Harvester Drones (matter) → Wire Drones (wire) → Clip Factories (clips). Drone projects 25,000 ops each; factories 35,000 ops, with upgrades at 10 and 20 factories and later. [2] [stages](https://universalpaperclips.fandom.com/wiki/Stages) [guide](https://tabgameguide.com/games/universal-paperclips/) Every drone, factory, farm and battery costs more than the last. [2] [tvt](https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/UniversalPaperclips) Community ratio: about 1.618 wire drones per harvester. [2] [harvest](https://universalpaperclips.fandom.com/wiki/Harvester_Drones)
- **Power:** Power Grid (40,000 ops) adds solar farms and batteries. If consumption exceeds production and stored energy, everything slows. [2] [stages](https://universalpaperclips.fandom.com/wiki/Stages) [guide](https://tabgameguide.com/games/universal-paperclips/)
- **Swarm Computing:** appears at 200 drones; sources say 36,000 or 12,000 yomi. A slider splits the swarm between Work and Think; thinking yields "gifts" that are spent as processors and memory, replacing trust. The swarm can get bored or disorganised and needs entertaining (creativity, from 10,000) or synchronising (yomi, from 5,000). [2] [swarm](https://universalpaperclips.fandom.com/wiki/Swarm_Computing) One speedrunner builds about 900,000 of each drone for the maximum 13 gifts and calls 30,000,000 MW-seconds of storage enough. [2] [zurd](https://www.zurd.ca/universal-paperclips-a-guide-and-my-history-for-a-speedrun/)
- **Momentum** (a late upgrade) makes drones and factories speed up while fully powered. [G]
- **Teardown:** "Disassemble all" refunds clips so you can rebalance, e.g. harvest everything, then scrap harvesters and build wire drones. [2] [harvest](https://universalpaperclips.fandom.com/wiki/Harvester_Drones)
- **Exit:** when Earth is used up, Space Exploration needs a very large stock of ops, stored power and clips. [G]

## Phase 3: the universe
**What changes.** A genre shift to an allocation strategy game. You launch Von Neumann probes (100 quadrillion clips each) that replicate and build factories (100 million clips each) and drones. [2] [stages](https://universalpaperclips.fandom.com/wiki/Stages) The goal bar becomes percentage of the universe explored.

**Probe design.** Probe Trust points, bought with yomi, are spread across Speed, Exploration (or navigation), Self-replication, Hazard Remediation, Factory, Harvester, Wire and later Combat. They can be moved freely. Cap 20 at first; spending honor raises it by 10 at a time. Around 40 probe trust (1,890,772 yomi in total) is enough to finish. [2] [ptrust](https://universalpaperclips.fandom.com/wiki/Probe_Trust) [honor](https://universalpaperclips.miraheze.org/wiki/Honor)

**Losses and drift.** Probes die to hazards (Elliptic Hull Polytopes halves the damage, 50%) [2] [hull](https://universalpaperclips.fandom.com/wiki/Elliptic_Hull_Polytopes) and some suffer value drift, becoming Drifters that fight you. More design trust means more capable and more drift-prone probes. [G]

**Combat.** The Combat project (150,000 ops) opens after Drifters pass about 1 million and kill probes; until then probes are defenceless. [2] [combat](https://universalpaperclips.fandom.com/wiki/Combat) Battles play out in a small dot visualiser you do not steer. OODA Loop (175,000 ops, 45,000 yomi) lets speed count in fights. [2] [honor](https://universalpaperclips.miraheze.org/wiki/Honor) Name the Battles unlocks **honor**: a win pays by the Drifters destroyed, plus a streak bonus that grows by 10 and resets on defeat; losses cost honor. Threnody for the Heroes (repeatable, 10,000 honor) and Monument to the Driftwar Fallen (50,000 honor once) are both about mourning. [2] [honor](https://universalpaperclips.miraheze.org/wiki/Honor)

## Ending and prestige
At 100% exploration the Drifter leader sends messages and offers a choice. [2] [emperor](https://universalpaperclips.fandom.com/wiki/Message_from_the_Emperor_of_Drift)
- **Accept:** restart in a new world with a bonus. "Universe Next Door" +10% demand; "Universe Within" +10% creativity; counters record which you are in (guides give 300,000 ops or 300,000 creativity). [2] [emperor](https://universalpaperclips.fandom.com/wiki/Message_from_the_Emperor_of_Drift) [guide](https://tabgameguide.com/games/universal-paperclips/)
- **Reject:** destroy the Drifters, then dismantle your own probes, swarm, factories, strategy engine, quantum computer, processors and memory, turning each into the last clips. It ends at 30 septendecillion (3×10^55). [2] [reject](https://universalpaperclips.fandom.com/wiki/Reject) The interface disappears in the reverse of the order you gained it, and the last clips may need the button you started with. [G]

Prestige is deliberately thin: a second run is nearly the same game, slightly faster. [G]

## Why it works
- **UI reveals:** the screen itself is the progress bar. New boxes create curiosity that a bigger number cannot. [G]
- **Phase shifts:** just when a loop is solved, it is removed and a new genre starts. Critics describe the slide from "oddly addictive" to "quietly horrifying". [2] [review](https://bayesingatthemoon.substack.com/p/game-review-universal-paperclips)
- **Tensions:** every currency has two uses, so there is always a small decision. Yomi: engine upgrades vs probe trust. Trust: speed vs capacity. [G]
- **Narrative through mechanics:** you do the harm yourself because it is optimal; trust is something you farm, then discard. Lantz wanted a concrete way to explore instrumental convergence and the orthogonality thesis. [2] [lantzq](https://amostagreeablepastime.com/2017/10/12/universal-paperclips-is-the-best-browser-game-since-cookie-clicker/)
- **A finite ending:** Lantz said most incremental games do not want to let you go, and he wanted this one to release the player. [2] [hey](https://www.hey.gg/blog/frank-lantz)
- **Minimal visuals:** unstyled text, default font, huge numbers [2] [reed](https://if50.substack.com/p/2017-universal-paperclips); silent. [2] [acs](https://www.aliencrashsite.org/transmissions/ep-003-frank-lantz-transcript) Cheap to build, readable, and the plainness makes the scale funny. [G]

## Lantz on the design
No GDC talk on this game was found. Interviews: he loved Kittens Game and wanted "lots of complex overlapping systems, only smaller and more focused", and saw AI safety as a perfect clicker theme. [2] [lantzq](https://amostagreeablepastime.com/2017/10/12/universal-paperclips-is-the-best-browser-game-since-cookie-clicker/) He aimed at the feeling of being absorbed, then released. [2] [hey](https://www.hey.gg/blog/frank-lantz) A research paper on idle design reads it as a classical three-act structure. [2] [idle](https://par.nsf.gov/servlets/purl/10174274) His book is *The Beauty of Games* (MIT Press, 2023). [2] [acs](https://www.aliencrashsite.org/transmissions/ep-003-frank-lantz-transcript) Longer talks: Mindscape episode 52, Jim Rutt episode 210, Alien Crash Site episode 3 (not read).

## Pacing
- Whole first game: about 6.6 h (HowLongToBeat, 90 players) [2] [ends](https://overbaked.studio/blog/idle-games-that-actually-end/); a tiny GameFAQs iOS sample says about 41 h [2] [gfaqq](https://gamefaqs.gamespot.com/iphone/227764-universal-paperclips/answers/1-how-long-does-it-take-to-beat-this-game).
- Speedruns: about 1.5 h in-game. [2] [src](https://www.speedrun.com/upc/stats) In one 1:41:47 run, phase 1 ended at 45:03. [2] [yt](https://www.youtube.com/watch?v=WaQcfuSY_44) A bot's phase 1 took about 5,900 s and its phase 3 honor grind about 4,100 s. [2] [bot](https://github.com/laszlovandenhoek/paperclips/pull/4)
- First-time split per phase was not found. My estimate for 6 to 8 h: phase 1 half, phase 2 a fifth, phase 3 the rest. [G]

## Mobile version
$1.99 once, no ads, no in-app purchases. [2] [appstore](https://apps.apple.com/us/app/universal-paperclips/id1300634274) iOS about 4.5 stars from roughly 320 ratings [2] [appbrain](https://www.appbrain.com/appstore/universal-paperclips%E2%84%A2/ios-1300634274); Android about 4.3 from roughly 2,000. [2] [play](https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest) Review complaints: crashes losing progress, no offline progress (runs only with the screen on), cramped desktop layout, white screen with no dark mode. [2] [play](https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest) Whether these are all fixed now is unconfirmed. Sales not found.

## Criticism
The last stage is called less balanced, with wishes to automate the minigames. [2] [hn](https://news.ycombinator.com/item?id=15474055) Thin evidence: two comments. My additions [G]: stretches of pure waiting; soft locks from bad spending (the game ships rescues such as Beg for More Wire); optimal play is opaque (which strategy, what probe mix); little replay value; no offline earnings.

## Translation to cooking
| Paperclips system | Cooking equivalent |
|---|---|
| First button | "Make a sandwich" by hand; the screen holds only a counter. |
| Price vs demand | A menu price slider per dish; the queue visibly grows or empties. |
| Wire market | Daily market prices for flour or tomatoes: buy crates on the dip; food spoils, so hoarding has a limit (Kitchen Inventory freshness). |
| Marketing | Flyers, chalkboard, food critic: each level doubles in cost and widens the queue. |
| AutoClipper / MegaClipper | Line cook, then conveyor oven that unlocks after enough cooks. |
| Trust | Stars or "the owner's confidence": milestones give a point for one more burner (speed) or pantry shelf (capacity). |
| Processors, memory, ops | Chef's focus refills per second; recipe book size caps it and gates big recipes. |
| Creativity | When focus is full, the chef "experiments" and earns inspiration for new dishes. |
| Projects | Recipe and upgrade cards with a one-line joke: "Sharper knives", "Cure Monday: free soup". |
| Quantum computing | Perfect-timing tap: burners pulse, tap while golden for bonus focus, lose a little if early. |
| Investment engine | Supplier contracts or a catering fund with safe, medium, bold risk, resolved over hours. |
| Tournaments and yomi | Cook-off: pick a chef temperament against rivals; winnings ("reputation") upgrade other systems. Could feed the guild war later. |
| HypnoDrones turn | "The Secret Sauce": customers can no longer stop ordering; money and marketing disappear. |
| Drones, factories, power | City phase: farm vans → mills and prep plants → mega-kitchens, limited by gas and electricity. |
| Swarm work/think | Brigade slider: cook or brainstorm; a bored brigade needs a staff meal, a muddled one a meeting. |
| Disassemble and refund | Free re-staffing: close stations for a full refund and rebalance. |
| Probe design | Design a franchise truck: points in speed, scouting, opening new trucks, food safety, kitchen, supply, rivalry. |
| Drift and combat | Franchises drift off-recipe and become copycats; food wars resolve automatically on a tiny map. |
| Honor and memorials | "Heritage" from won food fights; a plaque to closed kitchens. |
| Ending choice and restart | Accept a new planet of diners (+10% appetite or inspiration) or close up shop and cook one last meal by hand. |

## What would not survive on a free mobile idle game
1. **A hard ending.** No ending means no lifetime ad or bundle income otherwise. Keep a chapter finale that opens a new world with a lasting bonus and new content. [G]
2. **Foreground-only progress.** Mobile players expect offline earnings, capped, with a rewarded ad to double them. This was a real complaint. [2] [play](https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest), remedy [G]
3. **Text-only look.** It worked as a novelty from a known designer; store screenshots and a food theme need art, even small. [G]
4. **Full genre replacement early.** Players who liked running the shop may quit when it vanishes. Keep the old view as a tab that pays passively. [G]
5. **Soft locks and irreversible spending.** Add free respec and a safety net. [G]
6. **Constant manual clicking** (quantum, tournaments, re-buying). Make it optional with an auto unlock. [G]
7. **Opaque game theory** (payoff grid, strategy names). Show one plain line: "beats cautious rivals". [G]
8. **Walls of tiny numbers** (10^55) and a long single screen: use tabs and short suffixes. [G]
9. **Tearing the game down on reject** needs care: on a phone it could read as lost purchases. Keep paid items across worlds. [G]

## Unsure or not found
- No page was read directly; all figures are from search summaries of fan wikis and guides, which disagree (Coherent Extrapolated Volition 1,000 or 3,000 yomi; World Peace 5,000 or 15,000; Swarm Computing 36,000 or 12,000).
- The trust milestone formula, drift formula, momentum, factory/drone/solar/battery costs and power figures, and the exit cost of phase 2: not confirmed.
- Per-phase first-play times, player counts, mobile sales, current mobile price on Google Play: not found.
- No GDC talk or developer postmortem found.
- To verify exact formulas, read the game's script at decisionproblem.com/paperclips once that host is allowed.

## Sources
- stages: https://universalpaperclips.fandom.com/wiki/Stages
- demand: https://universalpaperclips.fandom.com/wiki/Public_Demand
- auto: https://universalpaperclips.fandom.com/wiki/AutoClippers
- mega: https://universalpaperclips.fandom.com/wiki/MegaClippers
- wire: https://universalpaperclips.fandom.com/wiki/Wire
- trust: https://universalpaperclips.fandom.com/wiki/Trust
- processors: https://universalpaperclips.fandom.com/wiki/Processors
- projects: https://universalpaperclips.fandom.com/wiki/Projects_(But_good)
- ops: https://universalpaperclips.fandom.com/wiki/Operations
- quantum: https://universalpaperclips.fandom.com/wiki/Quantum_Computing
- invest: https://universalpaperclips.miraheze.org/wiki/Investment
- lowrisk: https://universalpaperclips.fandom.com/wiki/Low_Risk
- strategy: https://universalpaperclips.fandom.com/wiki/Strategic_Modeling
- harvest: https://universalpaperclips.fandom.com/wiki/Harvester_Drones
- swarm: https://universalpaperclips.fandom.com/wiki/Swarm_Computing
- zurd: https://www.zurd.ca/universal-paperclips-a-guide-and-my-history-for-a-speedrun/
- guide: https://tabgameguide.com/games/universal-paperclips/
- tvt: https://tvtropes.org/pmwiki/pmwiki.php/VideoGame/UniversalPaperclips
- ptrust: https://universalpaperclips.fandom.com/wiki/Probe_Trust
- hull: https://universalpaperclips.fandom.com/wiki/Elliptic_Hull_Polytopes
- combat: https://universalpaperclips.fandom.com/wiki/Combat
- honor: https://universalpaperclips.miraheze.org/wiki/Honor
- emperor: https://universalpaperclips.fandom.com/wiki/Message_from_the_Emperor_of_Drift
- reject: https://universalpaperclips.fandom.com/wiki/Reject
- reed: https://if50.substack.com/p/2017-universal-paperclips
- review: https://bayesingatthemoon.substack.com/p/game-review-universal-paperclips
- lantzq: https://amostagreeablepastime.com/2017/10/12/universal-paperclips-is-the-best-browser-game-since-cookie-clicker/
- hey: https://www.hey.gg/blog/frank-lantz
- acs: https://www.aliencrashsite.org/transmissions/ep-003-frank-lantz-transcript
- idle: https://par.nsf.gov/servlets/purl/10174274
- moby: https://www.mobygames.com/game/97067/universal-paperclips/
- gfaq: https://gamefaqs.gamespot.com/iphone/227764-universal-paperclips/data
- gfaqq: https://gamefaqs.gamespot.com/iphone/227764-universal-paperclips/answers/1-how-long-does-it-take-to-beat-this-game
- ends: https://overbaked.studio/blog/idle-games-that-actually-end/
- src: https://www.speedrun.com/upc/stats
- yt: https://www.youtube.com/watch?v=WaQcfuSY_44
- bot: https://github.com/laszlovandenhoek/paperclips/pull/4
- appstore: https://apps.apple.com/us/app/universal-paperclips/id1300634274
- appbrain: https://www.appbrain.com/appstore/universal-paperclips%E2%84%A2/ios-1300634274
- play: https://play.google.com/store/apps/details?id=com.everybodyhouse.paperclipsuniquetest
- hn: https://news.ycombinator.com/item?id=15474055
