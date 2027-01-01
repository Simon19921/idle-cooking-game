# The plan

**Adapted on 2026-12-27:** single player first, with an endless tour ([decisions](DECISIONS.md)).

Written 2026-12-25 by the main session, after reviewing [fourteen research files](research/). The dates and hours are estimates; facts about prices and store rules were checked on official pages on 2026-12-25 unless marked "to check". All money is in US dollars.

**In one paragraph:** build **Leftover Lane** ([design](GAME-DESIGN.md), first called Second Helping), an idle kitchen where food ages but nothing is wasted, and a tour of places that never ends. Release it offline, once that loop is done, at almost no running cost. Then keep adding to the single-player game, and look at real numbers 4 and 12 weeks after the worldwide launch. Only when the single-player game is complete, and only if players come back, build accounts, brigades, the banquet war and chat.

## Contents
1. [Release plan](#1-release-plan)
2. [Gates: continue, fix or stop](#2-gates-continue-fix-or-stop)
3. [Technology](#3-technology)
4. [What it costs](#4-what-it-costs)
5. [Patches and new versions](#5-patches-and-new-versions)
6. [Money: ads, bundles, events](#6-money-ads-bundles-events)
7. [Brigades, war, chat, regions](#7-brigades-war-chat-regions)
8. [Marketing and growth](#8-marketing-and-growth)
9. [Feedback: panel or Discord](#9-feedback-panel-or-discord)
10. [Claude: settings and when to split sessions](#10-claude-settings-and-when-to-split-sessions)
11. [Risks](#11-risks)
12. [Where the research disagreed](#12-where-the-research-disagreed)
13. [Your decisions](#13-your-decisions)

---

## 1. Release plan

Assumes a start on Monday, January 4, 2027 and 5 to 8 hours a week of your time (choosing, testing on the phone, finding testers). What sets the calendar is testing, Google's waiting times and learning from players, not writing the code. If you have less time, the dates slide but the order stays.

**The loop comes before the date** (your answer of 2026-12-27): May 31 is the target for the launch, and it moves if the endless tour is not good enough. Claude builds the versions one after the other without waiting for your tests; your remarks are handled first when they come.

| When (2027) | Version | What is in it | Done when |
|---|---|---|---|
| Done Dec 27, 2026, but the test purchase | **Trial** | Choices of section 13. A throwaway screen on your phone: 60 moving pictures, a fast list, one test ad, one test purchase | At least 50 images a second on your phone and on a cheap one, starts in under 3 s, ad and purchase work. Otherwise switch to Godot |
| Jan 18 to Feb 14 | **0.1 Taste** | The first ten minutes: toast, soup, roast, the line, freshness, the first leftover chain, and a kitchen that lives: stations that hand over, help and react. The testers' board. Plays in the browser, then on the phone | 5 to 10 people try it without help; at least half open it again the next day by themselves |
| Feb 15 to Mar 28 | **0.5 Kitchen** | The first place complete (six dishes), about 60 recipe cards, **the tour and its endless laps**, stars, away earnings, safe saves, sound, English and French | The robot player leaves the first place after 1.5 to 4 days, and its tenth lap takes about as long as its second; a save from every earlier build still opens |
| Mar 29 to Apr 25 | **0.8 Tour and shop** | **All six places**, each with its rule and scenery. Optional ads, purchases, one event kitchen, calendar, feedback panel, crash reports, privacy pages | Every mix of rules can be finished; a purchase, a refund and a reinstall all behave; airplane mode works everywhere |
| Apr 26 to May 16 | **0.9 Closed test** | 20 to 25 testers on Google Play (at least 12 must stay 14 days in a row) | 14 days reached, no lost save |
| May 17 to 30 | Google's review | Usually 7 days or less. Meanwhile: web demo, store page | Production access given |
| **May 31** | **1.0 Soft launch** | Canada, Australia, New Zealand, Philippines. With the kitchen garden: compost grows bonuses kept for good | Crash rate under 0.5% |
| **Jun 28** | **1.1 Worldwide**, "The Street" | Chapter 2 (finished places reopen as kitchens you delegate). The first lap lasts 8 days to 3 weeks, so something new must be ready | Live in all chosen countries |
| Jul 26 | Gate 1 | Small fixes in between | Section 2 |
| Aug 9 | **1.2 Regulars** | Eight guests with requests, second event kitchen, one new place | |
| Sep 13 | **1.3 Signature** | Signature dish, test kitchen, service rush with critics, one new place | |
| **Sep 20** | **Gate 2** | Do players come back? Continue, fix or stop | Section 2 |
| Oct 25 | **1.4 The city** | Chapter 3: supply lines and joke brands, one new place. The single-player game is complete | The tour, the street and the city play together without a wall |
| After 1.4 | **Multiplayer: yes or no** | Asked again to the owner, with gate 2's numbers | Section 2 |

**Small moments and long goals** (your answer of 2026-12-29, [design](GAME-DESIGN.md#small-moments-and-long-goals)) join these versions. **0.1:** tips on the counter. **0.5:** callers and parcels at the back door, perfect plates, certificates, dishes that grow up, hidden things, goals that say where they work, two night shift cards. **0.8:** today's specials. **1.0:** Full steam, the catering order, the inspector's visit, outfits from play. **1.1:** errand cooks and their taxi ad. **1.2:** house rules. A version is done only when the robot player plays these too.

**Only if gate 2 says "go", the single-player game is complete, and you say yes:** (dates are the earliest possible)

| When | Version | What is in it |
|---|---|---|
| Jan 2028 | **2.0 Account** | Optional account, save in the cloud, weekly personal challenge compared with others as a percentage |
| Apr 2028 | **2.1 Brigades** | Brigades, banquet war, preset phrases and stickers, reporting and blocking of names |
| Jul 2028 | **2.2 Inspector** | Weekly boss beaten together, leagues, war windows by region |
| Later, on demand | **2.3 Free chat** | Only if players ask and the legal checks of section 7 are done |
| Mid-2028 | iPhone decision | Same code; Apple's yearly fee and review |

**If gate 2 says "stop":** the game stays on sale, keeps its calendar events, costs nothing to run, and what was built (engine, saves, shop) serves the next idea of the list.

## 2. Gates: continue, fix or stop

Read 30 days after the worldwide launch and again at week 12. Thresholds are our proposal: published figures vary widely.

| | Go | Fix | Stop |
|---|---|---|---|
| Come back the next day | 35% or more | 25 to 35% | under 25% |
| Come back on day 7 | 12% or more | 7 to 12% | under 7% |
| Come back on day 30 | 4% or more | 2 to 4% | under 2% |
| Store rating (50 ratings or more) | 4.4 | 4.0 to 4.4 | under 4.0 |
| Players who watch an ad on a given day | 35% | 20 to 35% | under 20% |
| Players who buy something within 30 days | 1.5% | 0.5 to 1.5% | under 0.5% |

- **Go** needs the first two rows in "go" and nothing but money in "stop". Weak sales with players who return means: fix the shop.
- **Before anything multiplayer:** the single-player systems up to 1.4 are out (owner, 2026-12-27).
- **Before building brigades:** also 300 daily players, and 20 who ask for social features.
- **Fix** twice at most, 4 to 6 weeks each, changing one thing at a time.
- Judge on at least **500 new players who don't know you** (1,000 for day 30 and sales). With 100 players, "35%" could really be anything from 26% to 44%.

## 3. Technology

| Part | Choice | Why |
|---|---|---|
| Language and menus | TypeScript, React, Vite | Same as Kitchen Inventory. Claude can run and test nearly all of it without a screen |
| Kitchen scene | PixiJS 8 | Draws many moving pictures smoothly, maintained |
| Android app | Capacitor 9 | Turns it into a real Play Store app; ad, purchase, vibration, notification and review plugins exist for version 9 |
| Second choice | **Godot 4.8** | If the January trial is too slow on a cheap phone |
| Rejected | Unity | Its free licence excludes automatic runs by AI agents without the editor, which is how we work |
| Rules of the game | A separate package with no screen and no clock | The same code serves the game, away earnings, the robot player and later the server's checks |
| Numbers | Data files, plus a large-number library (break_eternity.js, still maintained) | Balance changes without touching code |
| Saves | On the phone, last 3 kept, numbered format with migrations, export code, Android backup | Lost saves are the second complaint of the genre |
| Ads | Google AdMob, rewarded only, with Google's consent form | |
| Purchases | Google Play Billing through RevenueCat, or a direct plugin | RevenueCat is free up to $2,500 of sales a month, then 1% |
| Crashes and statistics | Firebase Crashlytics and Analytics | Free. Works after an offline session |
| Remote settings and events | One file on Cloudflare | Free, unlimited reads |
| Game time | The phone's start-up clock, the server's time when online, the wall clock only as a held last resort ([rule](ARCHITECTURE.md#game-time)) | Changing the phone's time or time zone never moves the game forward or back (owner's rule) |
| Testers' board, from 0.1 | A small Cloudflare function and a D1 table ([decision](DECISIONS.md#2026-12-28--a-testers-board-from-version-01)) | Free within K-SERV-04 and K-SERV-25; works in the browser and on the phone; cleared at launch |
| Online part, later | Supabase, in its own organization, separate from Kitchen Inventory | Already known; suits brigades, scores and weekly resets |

**Weak point:** no Google Play Games sign-in plugin is proven on Capacitor 9. It is only needed for version 2.0; we would write a small one or use another sign-in.

## 4. What it costs

**To launch offline**

| Item | Cost |
|---|---|
| Google Play account | $25, once |
| Hosting, crash reports, statistics, build minutes (within free limits) | $0 |
| Art and sounds | $0 with our own drawings and free sounds; a small budget of $20 to $50 is useful |
| Web address | About $10 a year, optional (to check) |
| A cheap Android phone for tests | Only if you don't have an old one |
| Ad test after launch | $300, optional |
| Short advice from a lawyer and an accountant in Québec | To ask for a price; worth it before selling |

**Once online, per month** (assumptions and formulas in [file 14](research/14-verified-tech.md))

| Daily players | Supabase | Everything else | Total |
|---|---|---|---|
| 1,000 | $25 | $0 | **$25** |
| 10,000 | $30 | $0 | **$30** |
| 100,000 | about $1,185 | $0 | **about $1,185**, of which $975 is charged per account |

Free would work at 1,000 players, but without backups and with automatic pauses: not for a live game. Not counted: free text chat (moderation, translation, legal duties).

**The store's share:** 15% in Canada on the first $1 million a year, once enrolled in that tier; 10% plus 5% for billing in the US, UK and Europe. So plan on 15%. Canada's rules change on September 30, 2027.

**What it could bring in** (a formula with guessed inputs, not a forecast; [file 09](research/09-monetization-and-rules.md))

| Daily players | Ads | Purchases | Per month |
|---|---|---|---|
| 300 | $50 | $77 | about $130 |
| 3,000 | $1,300 | $2,300 | about $3,600 |
| 20,000 | $17,900 | $35,700 | about $53,600 |

3,000 daily players needs roughly 600 new installs *every day*. Most solo games never reach that. One AI-built idle game in the research earned $6 in two months. The plan is therefore built to learn cheaply.

## 5. Patches and new versions

1. **Every change** is tested in the session: rules, saves from every past version, the robot player's pace, screens at phone size.
2. **Merging** builds a signed app and sends it to the private test track. You have it on your phone within minutes.
3. **Releasing** is a button: 10% of players, then 50%, then 100% over 3 to 5 days, stopping if crashes rise. (Google doesn't allow this for the very first release, hence the soft launch in four countries.)
4. **There is no going back:** a phone can't return to an older version. A bad release is stopped, then corrected by a newer one.
5. **Without a new version:** balance, event dates, texts and on/off switches come from the remote file. Never code. The app keeps its own copy and works without it.
6. **Minimum version:** the remote file can ask very old versions to update. Offline players are never blocked.
7. **Later, the server:** add first, remove only when no supported version needs the old part.

Rhythm: a content update every 5 to 6 weeks, a fix whenever needed. Allow up to 7 days for Google's review.

**Dates that bind us:** apps must support Google's new memory page size from February 1, 2027; phone memory use affects store visibility from February 15, 2027. The January trial checks both.

The repo is public since Dec 27, 2026, so a GitHub branch rule could force checks before merging, but none is set yet. Until one is, the rule "no merge with a failing check" is kept by Claude, not by GitHub.

## 6. Money: ads, bundles, events

**Rule:** no ad ever starts by itself. No banner, no full-screen ad between screens.

| Ad the player may choose | Reward | Per day |
|---|---|---|
| On return | Away earnings x2 | 4 |
| Rush hour | Income x2 for 30 minutes. Each ad adds 30 more, so up to 2 hours in a row | 4 |
| Delivery truck | A crate, shown before | 3 |
| Event | A second try, tickets | 2 |
| Errand taxi, from 1.1 | Every errand cook home 3 hours early | 1 |

Ads can't be chosen by length, and a partly watched ad pays nothing (K-ADS-14, K-ADS-15). A bigger reward comes from more ads, each paying its own share (decision of 2026-12-28).

**Skip choice:** every ad button offers "Watch" for the full reward or "Skip" for 10% of it, and Skip plays no ad at all. It uses one of the day's tries, so the limits above hold. An ad closed before its end still pays nothing (K-ADS-15): the 10% comes only from Skip, chosen before anything plays. The Skip label only says what it gives (K-ADS-08). With the Golden Apron, Collect already pays in full, so Skip isn't shown.

| Ad | Skip gives |
|---|---|
| On return | Away earnings x1.1 |
| Rush hour | Income x2 for 3 minutes, which stacks like the ad |
| Delivery truck | A tenth of each item in the crate, at least one |
| Event | A tenth of the tickets, no second try |
| Errand taxi, from 1.1 | Every errand cook home 18 minutes early |

**Shop**

| Item | Price | Content |
|---|---|---|
| **Golden Apron** | $7.99 | **Removes all ads, forever.** Every ad button becomes "Collect": same reward, same limits, no video |
| **Grand Opening** bundle | $12.99 | Golden Apron, permanent income x2, a kitchen decor. Cheaper for those who already have the Apron |
| Starter bundle | $2.99, once | Spice, a chef outfit, x2 for 24 h |
| Permanent x2 | $4.99 | Income x2, once |
| Decor and outfits | $0.99 to $4.99 | Looks only |
| Later: piggy bank, 30-day card | $3.99, $4.99 | Contents always shown |
| Season pass | $4.99 | Only if players stay long enough to justify the drawing work |

**Never:** paid random boxes, fake countdowns, or anything bought that helps in a war. Selling nothing random also avoids the loot box bans and odds rules of several countries.

**Events** come from a calendar inside the app, so they work offline:

| Kind | Rhythm | Example |
|---|---|---|
| Weekend rush | Weekly | Soups pay double |
| Event kitchen | 7 to 10 days, every two or three weeks | One twisted rule, small separate economy, everyone can reach the main reward |
| Season | About monthly | Sugar shack in March, night market in August, world feast in December |
| Together | Online only | "Serve 1 million dishes" for all players |

The 12-month calendar is in [file 09](research/09-monetization-and-rules.md). Decor missed one year returns the next. The Everlasting Stew (idea 12) is the first event kitchen: one pot, little art.

**Legal points that shape the game** (not legal advice)
- **Your address and phone:** a personal Google account that earns money, ads probably included, shows the owner's full address; from March 1, 2027 it also shows a phone number everywhere. The alternative is an organization account with a registered business.
- **Audience:** declare 16 and over. Google warns that younger teens count as children in some places, and Québec bans advertising aimed at under-13s. The drawings must look made for adults.
- **French and English** from the first public version, legal pages included.
- **Privacy:** ads and statistics mean a privacy policy, Google's data form (needed before the closed test), consent in Europe, and a privacy assessment under Québec's Law 25. Personalized ads stay off until the player says yes.
- **AI-made store pictures** must be declared to Google and carry an "AI" label.

## 7. Brigades, war, chat, regions

**Last of all.** Nothing here is built before the single-player game is complete (section 1).

The rules are in [GAME-DESIGN.md](GAME-DESIGN.md#brigades-guilds-and-the-banquet-war). For planning:

- **War:** three small orders a day, five days, five brigades per table, scored by the server on a share of what is possible. No live play, so it is cheap and fits every time zone.
- **Fair by design:** everyone has the same basket; purchases, ads and offline progress don't count. This also solves cheating: an offline save can never be trusted, so it is never ranked. The one exception is the testers' board of 0.1 to 0.9, which gives no reward and is cleared at launch ([decision](DECISIONS.md#2026-12-28--a-testers-board-from-version-01)).
- **Chat in steps:** preset phrases first. Free text brings real duties: accepted terms, reporting, blocking, daily moderation, European and British rules (in Europe, a paid legal representative). A lawyer looks at it first.
- **Regions:** one world, three war windows. Separate servers per region would mean empty brigades. Revisit above 100,000 players.
- **Computer rivals** fill empty places and are always labelled as such.

## 8. Marketing and growth

| Phase | What | Cost |
|---|---|---|
| February on | One short clip every week or two from real play. Note what people react to | $0 |
| April | Page and playable web demo on itch.io | $0 |
| April to May | 20 to 25 testers: friends, family, r/incremental_games, a tester exchange group | $0 |
| May 31 | Soft launch: fix the first session before anyone else sees it | $0 |
| **June 28** | Worldwide: one honest post on r/incremental_games, personal mails to 15 to 30 small idle-game YouTubers, French-language press in Québec ("an idle game against food waste") | $0 |
| Weeks 2 to 6 | Test the store icon, then the pictures. Ad test: $150 in Canada and Australia, $150 in a cheaper country | up to $300 |
| Weeks 8 to 12 | Themed event, request to be featured, exchange with another small developer | $0 |

- **What to say:** "Nothing is wasted. No forced ads. Works offline." Forced ads are the loudest complaint about rival games.
- **Paid ads are for learning**, not growth: they pay off only when a player brings in more than an install costs, which is unlikely early on.
- Never buy or reward reviews. Google's rating card appears after a good moment, from day 3.
- Read each community's rules before posting; the sources disagreed about them.

The week-by-week version is in [file 10](research/10-marketing.md).

## 9. Feedback: panel or Discord

**Both, but not at the same time. The panel comes first, because every player has it.**

| Stage | Channels |
|---|---|
| Closed test | Panel in the game, email, a short monthly form |
| Offline release | Panel, email, answers to store reviews |
| About 500 active players, or when testers ask | Discord: announcements, ideas, bugs |
| Online | "Report a player" as well, kept separate |

**The panel** sends the category, the text, the game version, the phone model, and the save only if the player ticks a box. A small server function removes duplicates, sorts reports and creates GitHub issues that a Claude session can work from, in a separate private repo: the game's repo is public since Dec 27, 2026, so issues there would be public. Players see the state of their report ("fixed in 1.2"), and release notes thank them.

## 10. Claude: settings and when to split sessions

### What to take from Kitchen Inventory
| Take now | Take later | Leave |
|---|---|---|
| Opus plans and reviews, Sonnet does the work | Android build workflow (February) | ~~The automatic reviewer of every pull request: the most expensive piece~~ (the owner asked for it on 2026-12-26: a small set, shared with the kitchen app) |
| One milestone at a time, with "done when" | Bug hunter, fixer, screen reviewer (at 0.1) | "Keep improving" and "big pass": open-ended cost |
| Plain words, numbered steps, one-tap links | French and English text skill (at 0.5) | Session cleaning and approval skills: needed only with many sessions |
| Risk reviewer: saves, purchases, signing key | Content adder, release skill | Food, photo and price skills |
| Source reader for store rules | Supabase skills (at 2.0) | "Everything stays free" |

New for the game: a pacing simulator (first version already in [`balance/`](../balance/)), a guard that opens every old save, a content adder. A ready draft of the short instruction file is in [file 11](research/11-claude-setup.md), section 5. **Sharing between projects:** copy by hand for now; after the first release, one private plugin collection holds what both projects use.

### The team (owner, 2026-12-28)
Each work order has one lead, its main session, and up to eight specialists it calls when the order needs them: game designer, architect, engine, content, interface, art, testing and balance, release. Who owns which folders, what only the lead decides, and how the stages below match ChatGPT's waves are in [the team](TEAM.md). The limits stay the policy's: two sessions and four subagents at once.

### When to leave the main session
**Start a new session when any one of these is true:**
1. A milestone is finished.
2. The new subject has nothing to do with the current one.
3. The conversation was summarized because it became too long.
4. More than about 25 files were touched, or Claude re-reads files it already knew.
5. You come back after a day or more to start something new.

**Stay** for a correction, a question, or a small follow-up.

| Stage | Sessions |
|---|---|
| Plan (now) | This one. **It ends when you have made your choices** |
| Trial, 0.1 | One at a time: everything touches everything |
| **0.5: the first real split** | Two side by side: "rules and content", "screens and drawings" |
| 0.8 | One for shop and ads, alone, reviewed for risk |
| 0.9 to 1.0 | One for release; one for marketing texts |
| After 1.0 | One per feature, one for player reports |
| 2.0 on | One for the server, one for the app; never the same files |

**How you will be reminded:**
- Each milestone ends with a line: "Session check: continue" or "Session check: split, because…", with a ready message to paste.
- When a conversation gets summarized, a small automatic hook tells Claude to hand over at the next pause. It works only in sessions that have this repository alone.
- A one-page handover note lets the next session start without rereading everything.

## 11. Risks

| Risk | Answer |
|---|---|
| Nobody finds the game | Web demo and clips before launch; stop rule at week 12 |
| It is never finished | Version 0.1 is playable in February; anything not listed waits |
| Freshness feels like homework | Automatic from the first card; testers decide in February |
| Too slow on cheap phones | Trial in January, Godot ready as second choice |
| Players run out of content | The tour never ends; a new place with most updates, event kitchens in between |
| The laps feel the same | Rules that change how you play, mixed anew for eleven laps; testers decide |
| Six places are too much drawing before launch | Dishes and cooks are built from shared paper parts. If it is late, the date moves, not the loop |
| A lost save | Old saves tested at each change, three copies, export code |
| The animations slow down cheap phones, or tire the eye | At most about 150 moving pieces, a limit on speed, a "less movement" setting |
| Drawings look amateur | One style that code can draw well; see [LOOKS.md](LOOKS.md) |
| Rules change | Store rules read again before 0.8, 1.0 and 2.0 |
| Similar to its models | Own name, art, words and numbers; the ageing pantry is ours |

## 12. Where the research disagreed

| Subject | Conflict | Decision |
|---|---|---|
| Eatventure's clubs | One file found none, another described them (10 members, shared bonus, no war) | They exist. Our war is still a difference |
| Bonus per star | 2% proposed | 5%: the simulation showed 2% is too weak |
| Order of updates | Signature dish was second | Chapter 2 moves first, because content runs out after about four weeks |
| Audience | 13 and over | 16 and over, after reading Google's page |
| Large numbers | Plain numbers, or a library from the start | Library from the start: changing later means rewriting |
| Remote settings | Firebase | A plain file: Firebase's is no longer unlimited |
| Checks before merging | Forced by GitHub | Possible with a branch rule now that the repo is public (Dec 27, 2026); none set yet |
| Away earnings | Limit of 2, 4 or 8 to 12 hours | 4 hours at first, 12 with upgrades |

**Checked 2026-12-26:** the facts about the three games were checked against their store pages and fan wikis (see the notes at the top of research files 01 to 03). A few numbers were wrong (Eatventure's station caps, vault cost and permanent boost price; Steelborn's release date and the source of its gear slots); none changes a recommendation in this plan. Screen layouts, session length and some prices are still unconfirmed: play Eatventure and Steelborn for a few days to see them.

## 13. Your decisions

| # | Decision | Recommendation | Your answer |
|---|---|---|---|
| 1 | Which game | Idea 1, first called Second Helping | **Idea 1** (2026-12-25) |
| 2 | Which look | Look 1 that turns into look 2: a kitchen ticket that becomes a paper theatre ([the six looks](LOOKS.md)) | **Look 2, deeper, starting as a plain ink ticket that turns to colour station by station** (2026-12-27, [the two versions](LOOKS.md#look-2-taken-further-2026-12-26)) |
| 3 | Hours you have each week | The dates assume 5 to 8 | **8 hours**, with Claude doing most of the coding (2026-12-27) |
| 4 | Google account: personal or organization | Decide before creating it, because of the public address | **Personal** (2026-12-27), not created yet. Look at the public address again before anything is sold |
| 5 | Name | Check that it is free before any public page | **Leftover Lane** (2026-12-26, [name check](research/15-name-check.md)); a trademark lawyer should still clear it before launch |
| 6 | How the game loops | A world tour that loops with new mixes of rules | **Yes** (2026-12-27) |
| 7 | When to launch | With the endless loop done; May 31 as a target | **Yes** (2026-12-27) |
| 8 | Multiplayer | After the single-player game is complete | **Your request** (2026-12-27) |
| 9 | How much Claude does alone | Merging after the checks and the review, details of the game, no waiting for your tests | **Yes** (2026-12-27, [A-11](DECISIONS.md)) |
