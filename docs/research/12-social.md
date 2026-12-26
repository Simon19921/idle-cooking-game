# 12. Social: guilds, wars, chat, servers, feedback

Researched 2026-12-24/25. Tags: **[S]** page read, **[2]** search summary only, **[G]** my guess or design proposal. Most outside facts here are **[2]**: the research session could not open several official sites.

## The ten things that matter for our game

1. Guild wars must be **asynchronous and server-scored**. A score computed by an offline client cannot be trusted. [G]
2. Start with one war format, the **Banquet Order Board** (section 2): a few capped orders a day, five days, groups of guilds. [G]
3. **Paid and ad boosts never count in war.** War orders use a standard "war kitchen". [G]
4. Guilds of **up to 30**, war score = share of what the signed-up members could have made, so 6 active cooks can beat 30 sleepy ones. [G]
5. Ship **preset phrases and stickers first**. Free text is a legal and moderation project, not a feature toggle. [G]
6. Google Play requires terms acceptance, in-app report and block, and ongoing moderation for user content. [2]
7. **One world, one database.** Split by league group, language tag and war reset time, never by server. [G]
8. With few players, use **clearly labelled computer rival kitchens** and past-week "ghost" scores. Never fake people. [G]
9. Feedback: **in-game panel plus email** from the first release; Discord only when someone can tend it. [G]
10. Ask for store ratings only through Google's in-app review card, with no pre-question and no button that triggers it. [S]

## 1. How others do guilds

| Game | What we found |
|---|---|
| Clash Royale River Race | A clan boat advances with medals from River Tasks; medals set rank. Clans are matched on similar level and activity; thresholds were lowered in low leagues because clans were not finishing. No race in a season's last week. [2] [support](https://support.clashroyale.com/hc/en-us/articles/49484904148891-About-Clan-Wars), [Supercell](https://supercell.com/en/games/clashroyale/blog/release-notes/clan-wars-2-is-here/) |
| Clash of Clans | War matches clans of similar offence/defence strength and same size. League: group of 8 clans (some months 6), one war a day, stars then destruction % as tie-break, Bronze to Champion. Clan Games: tiered clan point goals, one clan per player per event, no leaving after taking a task. [2] [Supercell](https://supercell.com/en/games/clashofclans/blog/news/clan-wars-and-clan-war-leagues) |
| Hay Day derby | Tuesday 08:00 UTC to Monday 08:00 UTC; ties broken by speed; opt in/out only in the Monday cooldown; 5 leagues with 5, 6, 7, 8, 9 tasks each; one extra task for premium currency; leavers' points stay but they get no prize. [2] [derby](https://support.supercell.com/hay-day/en/articles/about-the-derby.html), [leagues](https://support.supercell.com/hay-day/en/articles/leagues.html) |
| Royal Match | Teams up to 50; tournament of 20 teams needs 10+ members and level 23; leaders can kick, kicked players cannot rejoin. No automatic inactivity rule found. [2] [FAQ](https://dreamgames.helpshift.com/hc/el/3-royal-match/faq/341-team-tournament-1713460042) |
| Egg, Inc. | Contracts are played in a co-op (even of one); eggs are pooled; a contribution score affects rewards; community groups add their own minimums. [2] [wiki](https://egg-inc.fandom.com/wiki/Contracts/Contract_Score) |
| Cookie Run: Kingdom | Guild battle gives 18 tickets per round; seasonal trophies reset. [2] [wiki](https://cookierun.wiki/w/Guild_Battle_(Kingdom)) |
| AFK Arena (idle RPG) | Daily guild boss attempts feed guild and personal rewards; guild levels add member slots. [2] [guild guide](https://theriagames.com/afk-arena/guides/guild) |
| Eatventure | **Corrected 2026-12-26:** clubs exist. They open at City 7, hold up to 10 members, and members salvage gear for club XP; each of 50 levels rewards everyone (profit up to x2), and levels reset each season. No club war. [S] [eatventuregear](https://www.eatventuregear.com/clubs/) (fan site), see file 01 |

**Why members return** [G]: a daily allowance that expires (3 to 5 actions), a visible shared bar, a fixed weekly end, a chest everyone can reach, a name on a list.

**What burns them out** [G, partly supported]: industry commentators blame daily obligations and guild check-in pressure [2] ([PocketGamer.biz](https://www.pocketgamer.biz/burnout-is-essentially-design-failure-the-mobile-mavens-weigh-in-on-player-burnout/)); one UCLA brief reports clan members play about 4% more [2] ([UCLA](https://anderson-review.ucla.edu/what-drives-engagement-in-116-billion-mobile-gaming-industry)). Toxicity sources to design out: public "who contributed nothing" shaming, kicks that destroy earned rewards, officers policing daily hours, mismatches that make a week hopeless.

### Proposed guild rules [G]

- **Name:** "Brigade". Size 30. Roles: Head Chef (leader), 3 Sous-chefs (accept, kick, start), Cooks.
- **Joining:** open, request, or invite code; language tags and a "casual / competitive" label. A new player is offered 3 guilds with free places and recent activity.
- **Contributions:** war orders only (later a weekly shared pantry). No currency donations at first (mule and trading abuse).
- **Inactivity:** opt in per war. 14 days absent = "on break" badge, does not count in divisors. Head Chef absent 14 days: most active Sous-chef takes over automatically.
- **Protection:** a kick or leave keeps the member's earned personal reward. Weekend-only players can do missed orders (bank up to 2 days).

## 2. Eight asynchronous war formats [G]

Shared rules: the server issues orders and computes points; war stats are standardised; rewards are cosmetics, titles, recipe cards and soft currency, not war power; matchmaking groups by league rating and number of fighters signed up.

| Format and scoring | Duration | Small/new guilds | Paying cannot win | Anti-cheat |
|---|---|---|---|---|
| **A. Banquet Order Board.** 3 orders per cook per day: pick 3 ingredients for a request; 50 to 150 points by match. Score = points / (150 × 3 × 5 × fighters, minimum 5). Highest % in a group of 5 wins. | 5 days + 2 rest | Percentage score, league groups, personal chest at 600 points whatever the rank | No extra or refilled orders for money; no boosts apply | Server seed and ticket count; client sends choices only |
| **B. Critic's Cook-off.** Each cook submits one 4-card menu per day; a daily critic theme scores it (tags, combos, freshness). Sum of best 10 menus. | 3 days | Only best 10 count; new-guild league | All cards available at war-standard level | Server scores; one submission per day |
| **C. Night Market Race.** Orders move a food truck; checkpoints every 100 portions × fighters give rewards. First to finish, or furthest. | 7 days | Checkpoints pay even to last place; portion target scales | Fixed daily tickets | Server counter, rate cap |
| **D. Health Inspector (guild boss).** 3 attempts a day; cleanliness "damage" from a task sequence. Rank = bosses cleared, then time. | 1 week | Boss level matched to past clears; co-operative, no loser | Gear normalised | Replay the input sequence on the server |
| **E. Stall Takeover.** 5 market stalls; guild secretly spreads its cooks' points; most points takes a stall; 3 of 5 wins. Revealed daily. | 3 days | Concentrating on 3 stalls beats a bigger, careless guild | Points capped per cook | Server holds hidden allocations |
| **F. Pantry Rescue.** Shared ingredients spoil on timers (as in Kitchen Inventory); combine them before expiry. Score = % rescued minus waste. | 48 h | Basket size scales with fighters | No item stops spoilage in war | Server clock only |
| **G. Recipe Relay.** A dish needs 5 steps by 5 different cooks; points = dishes finished × quality. | 4 days | Computer "kitchen helper" fills stuck steps at 50% value, labelled | No step skipping | One step per cook per dish |
| **H. Ghost Rival.** Beat the recorded score of a same-tier guild's last week (or your own). No live opponent. | 1 week | Works with 1 guild | Same as A | Ghosts come only from validated scores |

**Start with A.** It needs: guild and membership tables, an order generator from a daily seed, one scoring function, one weekly job (group, close, reward). H comes almost free and covers the cold start. D is the next candidate (co-operative, low toxicity).

**Cheating limits** [G]: never accept a client score or client time; unique key on (cook, war, day, order); one account signs for one guild per war; no war switching for 24 h after joining; flag perfect scores submitted in seconds. Google Play Integrity can attest the app, default 10,000 token requests a day [2] ([docs](https://developer.android.com/google/play/integrity/setup)); add only if abuse appears.

## 3. Chat

### Stages
1. **Phase 0 (first online release):** 30 to 60 preset phrases and food stickers in the guild feed. Translated by the app's own i18n, free, nothing to moderate except names.
2. **Phase 1:** free text in the guild only, age-gated, opt-in by the player.
3. **Phase 2 (only if wanted):** one opt-in public channel per language. **No private messages, no images, no voice, no links.**

Limits [G]: 200 characters; 1 message per 3 s in guild, 30 s slow mode in public; 20 per 10 min; new accounts 24 h presets only; load last 50.

**Filters:** per-language word lists (English and French first) with leetspeak and spacing normalisation; block links, phone numbers, emails; filter names of players and guilds too. OpenAI's moderation endpoint is free for its API users [2] ([help](https://help-lb.openai.com/en/articles/4936833-is-the-moderation-endpoint-free-to-use)); check its terms and limits before use. **Do not build on Google Perspective: it shuts down 31 December 2026** [2] ([notice summary](https://thenextweb.com/news/hindsight-ai-content-moderation-perspective-api-shutdown)).

**Report, block, mute:** long-press a message: report (reason list), block player (hides them everywhere), mute channel. Auto-hide after 3 reports from different accounts; strikes: warning, 24 h, 7 days, permanent text ban (presets stay), with a reason shown and an appeal email.

### Moderator workload, one person [G]
Assumptions: daily players = 20% of players, 15% of them write 10 messages, 1 report per 1,000 messages, 3 minutes a report.

| Players | Messages/day | Reports/day | Time/day |
|---|---|---|---|
| 1,000 | 300 | 0.3 | a few minutes, but checked every day |
| 10,000 | 3,000 | 3 | 10 min |
| 100,000 | 30,000 | 30 | 1.5 h plus appeals; needs help |

The hard part is coverage (holidays, nights), not minutes. Provide a kill switch that drops chat to presets.

### Legal duties and store rules (not legal advice)
- **Google Play user content** [2] ([policy](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en)): users accept terms before posting; robust, ongoing moderation; report and block for users and content.
- **Child Safety Standards** apply to Social and Dating category apps and anonymous/random chat [2] ([page](https://support.google.com/googleplay/android-developer/answer/14747720?hl=en)); a game is apparently not in scope (unconfirmed). Publishing a no-child-abuse standard and a safety contact costs little: do it anyway.
- **Target audience:** if children are included, Families rules add a safety reminder before free exchange and adult controls over social features [2] ([Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)). Recommendation: target 13+, neutral age question, **free text 16+**, presets for everyone else [G]. Google's Play Age Signals API can help where parents share an age range [2].
- **US:** amended COPPA compliance date was 22 April 2026; mixed-audience services must determine age before collecting personal data [2] ([Federal Register](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)).
- **Quebec Law 25** (if it applies): published privacy officer; parental consent under 14; privacy impact assessment for a new system and before moving data outside Quebec [2] ([CFIB](https://cfib-fcei.ca/quebec-law-25)).
- **EU Digital Services Act:** a hosting service of any size needs a contact point, terms, notice-and-action and a statement of reasons; micro firms are spared only the extra "platform" duties. A provider outside the EU must appoint an **EU legal representative** (a paid service) [2] ([Art. 13](https://www.springlex.eu/en/packages/dsa/dsa-regulation/article-13/), [exemptions](https://limenia.eu/en/guides/dsa-small-business-exemptions/)).
- **UK Online Safety Act:** games with chat are in scope; a written illegal-content risk assessment is required, reviewed yearly [2] ([Ofcom](https://www.ofcom.org.uk/online-safety/illegal-and-harmful-content/the-online-safety-act-and-gaming-know-the-risks-know-the-rules-know-how-to-comply)).
- **Canada:** child abuse material must be reported; pending amendments would widen "Internet service" to interpersonal communication [2] ([Act](https://laws-lois.justice.gc.ca/eng/acts/i-20.7/page-1.html)).
- **Account deletion:** any account needs deletion in the app and by a web link [2] ([policy](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en)).

Offline releases have none of the chat duties.

### Translation
- Presets: free. Free text: show original plus a "translate" tap; never translate automatically.
- ML Kit on-device translation, 50+ languages, models downloaded on demand, non-English pairs go through English, attribution rules apply [2] ([ML Kit](https://developers.google.com/ml-kit/language/translation)). Best choice if the app can call native Android code.
- Cloud Translation: 500,000 characters a month free, then US$20 per million [2] ([pricing](https://cloud.google.com/products/translate/pricing)). At 10,000 players, translating every message once (3,000 × 60 characters × 30 = 5.4 M) is about **US$98 a month** [G from those prices].

### Storage
Keep messages 30 days (or last 200 per guild), then delete. Keep reported messages with 10 lines of context and the decision for 6 to 12 months. Longer only where law requires. Delete on account deletion except open cases. [G]

## 4. Regions and servers

Separate servers give several "number one" spots and a fresh start, but split a small population: Diablo Immortal players complained of too many empty servers until merges [2] ([GamesRadar](https://www.gamesradar.com/diablo-immortal-players-call-for-server-merges-to-stop-the-action-rpg-from-going-stale)). Merges then bring imbalance complaints, renamed guilds and recalculated rankings [2] ([Illusion Connect](https://www.pocketgamer.com/illusion-connect/illusion-connects-first-ever-server-merge-brings-huge-changes-and-compensation-r)). We have no real-time play, so latency is no reason to split. [G]

| Players | Set-up [G] |
|---|---|
| 1,000 | One world, one database, one war reset (e.g. Monday 12:00 UTC), groups of 5 guilds, computer rivals to fill. About 30 guilds if 40% join with 15 per guild. |
| 10,000 | One world; leagues (3 to 5); guild chooses 1 of 3 reset windows (Americas, Europe/Africa, Asia/Pacific); language tags; public channels per language. |
| 100,000 | Still one world: leagues plus groups ("shards" of 20 to 100 guilds) formed per season; leaderboards by group and country; bigger database and read cache. Separate regional databases only if a country's law demands it. |

**Time zones:** a five-day war makes start time matter little; end each window at local midday or evening, never 4 a.m. Show a countdown, not a clock time.

**Data residency:** pick one database region near most players (or in Canada if the publisher is in Quebec), say where in the privacy notice, do the transfer assessment. [G]

**Capacity check:** Supabase Realtime free: 200 concurrent connections, 100 messages/s, 2 M messages a month; Pro: 500 included connections, 5 M messages; extra US$10 per 1,000 peak connections and US$2.50 per M messages [2] ([pricing](https://supabase.com/docs/guides/realtime/pricing), [limits](https://supabase.com/docs/guides/realtime/limits)). Connect only while the guild screen is open; poll otherwise. [G]

## 5. Cold start: 100 players

At 100 players, perhaps 30 to 40 will join a guild: 2 to 4 guilds. [G]
1. Release wars only after a sign-up threshold, or run them as events ("War weekend").
2. Put newcomers in an auto-created starter guild with others who started that week.
3. **Rival kitchens:** named computer guilds with a robot-chef badge and the words "Computer rival" on every screen. Never give them player-like names, chat lines, or a place mixed silently into a leaderboard.
4. **Ghost scores** labelled "last week's result of ...".
5. A **server-wide goal** ("serve 1 million dishes together"): 100 players can feel it.
6. Percentile and personal best instead of a thin ranking.
7. Founder badge for early guilds; invite code with a cosmetic reward for both.

Labelling matters: a court let a claim proceed that a mobile game implied players were human when some opponents were bots (Skillz v. Papaya, private suit, cash games) [2] ([Kelley Drye](https://www.kelleydrye.com/viewpoints/blogs/ad-law-access/bots-and-false-advertising)).

## 6. Feedback

| Channel | Effort | Quality | Privacy and age | Use |
|---|---|---|---|---|
| In-game panel | 2 to 4 days to build | High: context attached | We control it; works for all ages if no contact is required | **From release 1** |
| Email | minutes | Medium | Exposes addresses; fine for deletion and appeals | From release 1 |
| Store reviews | reply only | Low detail, public | Google handles | From release 1 |
| Discord | daily upkeep | Fast talk, loud minority | 13+; teen-by-default settings rolling out [2] ([Discord](https://discord.com/press-releases/discord-launches-teen-by-default-settings-globally)) | About 500+ active players or when a test group asks |
| Subreddit | upkeep, low traffic early | Public, searchable | 13+ [G] | After about 10,000 |

**Answer to "Discord or panel?":** panel first, Discord later, never Discord only. Sizes and build time are [G].

**Stages** [G]: closed test: panel + email + a short monthly form. Offline public: panel, email, replies to reviews. Growth: add Discord (bug forum, ideas, announcements). Online: add report player/message (kept separate from product feedback).

### What the panel sends [G]
- Category (bug, idea, balance, other), text (1,000 characters), optional rating of the feature.
- Automatic, shown to the player before sending: app version and build, Android version, device model, language, screen size, save-format version, last 20 non-personal log lines, random report ID.
- **Save snapshot: unticked box**, "Attach my game progress to help fix this"; stripped of names; deleted after 90 days or when fixed.
- Optional reply contact, adults only. No advertising ID, location or account email by default.
- Offline: queue and send when connected; fallback "share as email". The panel is the one online call of an offline game: say so in the privacy notice and Data safety form.

### Automatic sorting into GitHub issues [G]
1. App posts to one small server function (rate limit, size limit, no GitHub token in the app).
2. Stored in a database; save and contact stay there.
3. Fingerprint (category + screen + error text + version). Duplicate: add a counter and comment weekly, no new issue.
4. Rules, then optionally a small AI model, set labels (`bug`, `idea`, `balance`, `crash`, `priority`). Player text is **untrusted**: the model gets no tools and can only choose labels and a title.
5. Create the issue in a **private** repo with text, device facts and report ID. No personal data.
6. Batch hourly: GitHub caps content creation at about 80 a minute and 500 an hour [2] ([docs](https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api)).

Crashes should come from Android vitals in Play Console or a crash tool, not from players. [G]

### Closing the loop [G]
"My reports" in the panel with status (received, planned, fixed in 1.3, not planned + reason), fetched by report ID; patch notes on first launch naming fixed requests; "you asked, we did" monthly; a small cosmetic thank-you for a confirmed bug (never for a rating).

### Store rating
- Use the In-App Review API; ask after the player has used enough of the game; no question before or with the card ("Do you like the game?" is forbidden); do not alter or overlay the card; Google applies an unpublished, changeable quota, so calls may show nothing; do not wire it to a button, link to the store page instead. Android 5.0+. [S] ([Android docs](https://developer.android.com/guide/playcore/in-app-review))
- Trigger [G]: day 3 or later, just after a kitchen milestone, no crash or lost war that session, not right after an ad or purchase; our own limit once per 60 days, 3 times ever. Never reward a rating (I believe Play forbids it; not checked here).

## Unsure or not found

- Eatventure clubs: found and checked on 2026-12-26 (see file 01, section 8).
- Exact current Clash Royale matchmaking, Clash of Clans war sizes and timing, Egg, Inc. co-op size limits and kick rules: not confirmed.
- Official pages not opened (blocked in this session): support.google.com, developers.google.com, supercell.com, support.supercell.com, support.clashroyale.com, egg-inc.fandom.com, supabase.com. Recheck Google Play policies, Supabase limits and prices before deciding.
- Which laws apply depends on where the publisher is and which countries the game is offered in. A lawyer should check before free-text chat, especially the DSA representative, UK assessment and children's rules.
- All workload, size, capacity and build-time numbers are estimates to replace with real data.
- Whether OpenAI's free moderation may be used for text unrelated to OpenAI models.

## Sources

Linked beside each claim. Only the Android in-app review page was read in full; the rest were seen as search summaries.
