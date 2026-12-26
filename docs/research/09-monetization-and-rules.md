# Monetization, live events and rules (read 2026-12-25)

Marks: **[S]** page read, **[2]** search summary, **[G]** my guess or inference. **No page could be opened from this session** (the network blocked direct fetches), so nothing here is [S]. Re-read the official pages before launch. This is not legal or tax advice. Money is US$ unless marked.

## The ten things that matter for our game

1. **Opt-in rewarded ads only.** No banners, interstitials, app-open ads or "rewarded interstitials" (the latter play without opt-in [2]). Google exempts explicitly opted-in rewarded ads from its unexpected-ad rule [2].
2. **Sell one ad-free purchase (suggested US$7.99 [G])**: every ad button becomes "Claim", same rewards, same caps, forever, including placements added later.
3. **Sell nothing random**, and let nothing bought or ad-watched open a random chest. This avoids loot box bans, odds disclosure and a PEGI 16 default [2].
4. **Target 13+, and draw and market for teens and adults.** Québec bans commercial advertising aimed at under-13s, and cute cartoons can count as aimed at them [2]. This is the biggest design constraint.
5. **Personalized ads off until the player says yes**, everywhere (Québec privacy law [2], EU consent [2]).
6. "Offline" does not mean "no data": the ad and billing SDKs need a privacy policy, a data safety form and EEA consent.
7. **Events come from a calendar file inside the app**; remote config later.
8. **Paid boosts never count in guild war scores** (pay-to-win, proposed EU rules [2]).
9. **French (Québec) from day one**: app, store page, terms, privacy policy.
10. Expect small money at small size: about US$130 a month at 300 daily players (section 2).

## 1. Rewarded ads

### Placements and caps (all numbers [G], to tune in testing)

| Placement | Reward | Daily cap |
|---|---|---|
| Return after absence | 2x offline earnings | 4 |
| "Rush hour" button | 2x profit for 30 min, stacks to 2 h | 4 |
| Delivery truck passing by (tap it or ignore it) | cash or ingredients, fixed and shown | 4 |
| Research or upgrade timer | skip 1 h | 3 |
| Daily tip jar | small premium currency | 3 |
| Event kitchen | extra event tickets | 2 |

Global cap about 15 a day, 2 to 5 minutes between ads. Never open an offer by itself; a quiet button is enough. State the exact reward before the ad and always deliver it; no cash or cash-like rewards, and any random reward needs disclosed chances ([AdMob rewards policy](https://support.google.com/admob/answer/7313578?hl=en) [2]). Offline, hide ad buttons or show "needs connection"; ad-free owners claim offline.

One newer Play policy text says even rewarded ads must be closeable after 5 seconds, which conflicts with the older exemption ([policy](https://support.google.com/googleplay/android-developer/answer/18977446?hl=en) [2]). Read it before building.

### Opt-in and volume
- Vendor targets are 40 to 70% of players opting in; one casual figure is 25 to 30%, one idle title 42% ([gamigion](https://www.gamigion.com/idle/) [2]). No solid idle benchmark found.
- A report on US casual games gives idle about 73 rewarded videos per user over June 2024 to January 2025, not a per-day figure ([report](https://files.gameindustrylibrary.com/documents/mobile-casual-benchmarks-report-2025.pdf) [2]).

### Revenue per thousand views (eCPM), Android rewarded
| Region | eCPM | Basis |
|---|---|---|
| US | $16 to $30 | two benchmark tables, date unclear or Q4 2024 [2] |
| UK / Germany / Japan / Korea | $22 / $14 / $15 / $22 | same undated table ([appadrevenue](https://www.appadrevenue.com/guides/mobile-ad-ecpm-by-country)) [2] |
| Brazil / Mexico | $3.08 / $3.44 | Tenjin, Q2 2024 [2] |
| India | $2 to $4 | vendor estimate [2] |
| Tier 1 / 2 / 3 / 4 average | $7.59 / $3.45 / $1.60 / $0.61 | Appodeal, September 2024 ([spinx](http://spinx.io/blog/ecpm-by-country-in-2025-the-map-every-mobile-publisher-needs)) [2] |
| Canada, France | not found | assume $8 to $15 [G] |

Sources disagree by a factor of two or more. Only our own AdMob console will settle it. Non-personalized ads pay less (amount not found).

### The ad-free purchase
| Comparable | Price | What it gives |
|---|---|---|
| Droplet Idle | $9.99 (or earned by watching 200 ads) | bonus applied automatically ([support](https://dropletidle.com/pages/support/)) [2] |
| Idle Slayer | $7 or $9.99 (conflicting) | listed as Remove Ads [2] |
| Idle Cash | $4.99, and $14.99 "Mega" | not stated [2] |
| Miners Cove | $9.99 bundle | removes pop-ups [2] |
| Scrap Metal Factory | $29.99 | a reviewer calls it too expensive [2] |
| Eatventure | no permanent ad-free item found (checked 2026-12-26); permanent 2x profit $5.39 on the US App Store, $5.00 per the wiki ([wiki](https://eatventure-games.fandom.com/wiki/Cash)) | [S] |

Effect on revenue: no controlled study found. Vendors say a no-ads item is often a player's first purchase [2]. Break-even [G]: at $9 eCPM and 4 ads a day, one player earns $0.036 a day; a $7.99 sale nets $6.79, or about 189 days of that player's ads. So ad-free is clearly profitable even for heavy watchers who would not last six months.

Rules for buyers [G]: claim is instant; same daily caps; works offline; restored on reinstall (Play Billing purchase query); the purchase must be acknowledged within 3 days or Google refunds it ([Play Billing](https://developer.android.com/google/play/billing/lifecycle/one-time) [2]). Balance the game for someone who watches some ads, so buyers are not behind.

## 2. Purchases

### Catalogue (prices are [G] unless sourced)

| Item | Price | Content | When |
|---|---|---|---|
| Starter bundle | $2.99, once | premium currency, a chef skin, 2x profit 24 h | first release, offered after first prestige |
| **Golden Apron** (ad-free) | $7.99 | all ad rewards without ads | first release |
| **Grand Opening bundle** | $12.99 | ad-free + permanent 2x + exclusive kitchen theme | first release |
| Permanent profit boost | $4.99 | 2x, once (Eatventure about $5 [2]) | first release |
| Piggy bank | $3.99 to break | fills by playing; exact content always shown | release 2 |
| 30-day Chef's card | $4.99, no auto-renew | daily currency, one extra cap per placement | release 2 |
| Season "Recipe Book" pass | $4.99 per 6 weeks | free and paid tracks, all contents visible | only once retention justifies the art |
| Cosmetics (skins, decor) | $0.99 to $4.99 | looks only | ongoing |

A bundle must give the ad-free right to an existing owner at a lower price, or be hidden from them [G]. Selling items directly for real money is simpler than gem packs. If there is a premium currency: one only, show the real-money value, and sell amounts matching item prices. EU consumer authorities ask for this and a 14-day withdrawal right on unused currency ([principles](https://commission.europa.eu/document/download/8af13e88-6540-436c-b137-9853e7fe866a_en?filename=Key+principles+on+in-game+virtual+currencies.pdf), non-binding, March 2025) [2].

### Pay-to-win and alternatives to random chests
Complaints come from paid power in competition, paid walls and countdown pressure [G]. Instead of random chests: **pick-one-of-three** shown before buying; **fixed recipe boxes** with listed content; **collection shop** where duplicates never occur; **rotating stall** with visible items; free random drops only from play. Avoid fake timers and loss framing.

### Benchmarks
- Payer conversion: about 1.8% of players ever (Unity 2024), 2 to 5% in casual, with mixed definitions ([mistplay](https://business.mistplay.com/resources/app-conversion-rates)) [2].
- Battle pass: vendor claims of 12 to 18% of active players; treat as optimistic [2].
- Idle ARPDAU (revenue per daily active player): $0.05 to $0.25, unsourced ([game-ace](https://game-ace.com/blog/idle-game-development/)) [2]. All-genre median ad ARPDAU $0.032, October 2026 (GameAnalytics via [clearhop](https://clearhop.io/blog/arpdau)) [2].

### Three scenarios, per month

    AD  = DAU x (1 - r) x o x v x f x eCPM / 1000 x 30
    IAP = DAU x iap x 30 x (1 - fee)
    TOTAL = AD + IAP      (before income tax and marketing)

DAU = daily players; r = share owning ad-free; o = share watching at least one ad that day; v = ads per watcher per day; f = share of requests filled; iap = gross purchase revenue per DAU per day; fee = 0.15. All inputs [G].

| Input | Small | Medium | Good |
|---|---|---|---|
| DAU | 300 | 3,000 | 20,000 |
| r / o / v / f | 0.02 / 0.35 / 3 / 0.90 | 0.03 / 0.45 / 4 / 0.92 | 0.05 / 0.55 / 5 / 0.95 |
| eCPM | $6 | $9 | $12 |
| iap | $0.01 | $0.03 | $0.07 |
| **AD** | $50 | $1,301 | $17,869 |
| **IAP net** | $77 | $2,295 | $35,700 |
| **Total** | **about $130** | **about $3,600** | **about $53,600** |

Rough size [G]: DAU is new installs per day x average active days per install (perhaps 5), so 3,000 DAU needs about 600 installs every day. "Good" is rare for a solo developer. Ad-free revenue sits inside iap.

Play fee: Canada appears to remain at 15% on the first US$1M, while the US, UK and EEA moved to 10% plus 5% billing ([Google](https://support.google.com/paymentscenter/answer/112622?hl=en-uk)) [2].

## 3. Live events

| Type | Cadence | What happens | Reward |
|---|---|---|---|
| Weekend Rush | weekly, Fri to Sun | one ingredient or dish pays more | currency |
| Limited kitchen | 7 to 10 days, every 2 weeks | separate fresh economy, milestones (as in Eatventure [2]) | badge, skin, small permanent card |
| Season festival | 3 to 4 weeks, monthly | themed recipes and decor | exclusive cosmetic |
| Collaborative | later, online | guild or world orders | shared tiers |
| Partner collab | rare, much later | local food brand | needs contract; still no forced ads, not aimed at children |

For one developer [G]: one reusable event engine, 4 to 6 art sets a year, returning events rotate. Missed cosmetics come back the next year.

**Offline:** ship a data file (id, start, end, theme, modifiers, rewards) covering 12 to 18 months, plus weekly repeat rules. Use the device's local date, store the latest time seen and refuse rewinds; accept some clock cheating. Do not fake other players. **Later:** fetch the same format from a static file or Firebase Remote Config (free to 100,000 fetches a day, then paid or throttled ([pricing](https://firebase.google.com/docs/remote-config/pricing)) [2]); keep the shipped file as fallback. Fetch data only, never code.

### 12-month calendar (dates [G], verify each year)

| Month | Festival theme | Limited kitchens | Regions |
|---|---|---|---|
| Jan | Winter soups and hot pot | Galette des rois bakery | East Asia, France, Québec |
| Feb | Lunar New Year (from 6 Feb 2027) | Chocolate shop; Carnival beignets | China, Vietnam, Korea, Brazil |
| Mar | Sugar shack (maple) | Eid sweets (about 9 Mar 2027); Holi treats | Québec, Middle East, South Asia |
| Apr | Hanami bento | Songkran street food; spring brunch | Japan, Thailand, Europe |
| May | Taco fiesta | Mediterranean terrace | Mexico, southern Europe |
| Jun | Festa Junina | Midsummer picnic | Brazil, Nordics |
| Jul | Summer barbecue | Ice cream parlour | North America, Australia (winter: pies) |
| Aug | Night market | Jollof cook-off | Taiwan, West Africa |
| Sep | Mid-Autumn mooncakes (about 15 Sep 2027) | Pretzel and sausage fair | East Asia, Germany |
| Oct | Harvest and Thanksgiving | Diwali sweets (about 29 Oct 2027) | Canada, India |
| Nov | Día de Muertos bread | Ramen week | Mexico, Japan |
| Dec | World holiday feast | Bûche workshop | Global, Québec, France |

Use food and decoration, not religious symbols, and no fasting mechanics. Offer all events everywhere.

## 4. Rules that apply

### Google Play
| Topic | Rule | Effect on us |
|---|---|---|
| Ads | no unexpected full-screen ads; opted-in rewarded exempt ([Ads](https://support.google.com/googleplay/android-developer/answer/9857753?hl=en)) [2] | fine |
| Payments | digital goods through Play Billing; random paid items must show odds before purchase ([Payments](https://support.google.com/googleplay/android-developer/answer/9858738?hl=en)) [2] | sell nothing random |
| Target age | declare honestly. Mixed child/adult audience needs a neutral age screen, no personalized ads or ad ID for children, restricted formats; child-only needs certified ad SDKs ([Families](https://support.google.com/googleplay/android-developer/answer/9893335?hl=en)) [2] | choose 13+; avoid child-appealing art |
| User content (chat) | accepted terms, defined banned content, in-app report and block, ongoing moderation ([UGC](https://support.google.com/googleplay/android-developer/answer/9876937?hl=en)) [2] | online release only; start with preset phrases [G] |
| Data safety | form for every app, including what SDKs collect [G on SDKs] | first release |
| Account deletion | in-app path plus web link ([rule](https://support.google.com/googleplay/android-developer/answer/13327111?hl=en)) [2] | when accounts arrive |
| New personal account | closed test: 12 testers, 14 days in a row, before production ([rule](https://support.google.com/googleplay/android-developer/answer/14151465?hl=en)) [2] | **blocks launch**: plan 3 to 4 weeks |
| Age signals | US states such as Texas and Brazil; ratings for in-app items ([guide](https://developer.android.com/distribute/age-appropriate-experiences/regional-protections)) [2] | check before launch |
| Seller identity | monetized/trader developers may have address and phone shown publicly (community post) [2] | **owner decision**: which address |

### Consent and privacy
- **EEA, UK, Switzerland:** personalized ads need a Google-certified consent tool, such as Google's free UMP ([AdMob](https://support.google.com/admob/answer/13554116?hl=en)) [2].
- **GDPR:** children's consent age is 16, or lower by country down to 13 ([map](https://fra.europa.eu/en/publication/2017/mapping-minimum-age-requirements-concerning-rights-child-eu/consent-use-data-children), old) [2]. Also: legal basis, access and deletion, processor contracts [G].
- **UK Children's Code:** high privacy and profiling off by default, no nudging ([ICO](https://ico.org.uk/for-organisations/uk-gdpr-guidance-and-resources/childrens-information/childrens-code-guidance-and-resources/age-appropriate-design-a-code-of-practice-for-online-services/code-standards/)) [2].
- **Québec Law 25** ([statute](https://www.legisquebec.gouv.qc.ca/en/document/cs/p-39.1)) [2]: name a privacy officer (by default you) and publish a contact; privacy policy in clear terms; disclose identification or profiling technology and how to switch it on (the regulator reads this as off by default); highest privacy by default; parental consent under 14; **privacy impact assessment before data leaves Québec** (AdMob, any host); incident register [G].
- **COPPA (US):** amended rule compliance date 22 April 2026; parental consent before targeted ads to under-13s ([rule](https://www.federalregister.gov/documents/2025/04/22/2025-05904/childrens-online-privacy-protection-rule)) [2].

### Québec consumer and language law
- **Sections 248 and 249:** no commercial advertising to under-13s. Judged on what is promoted, how, and when and where; cartoons, animals and imaginary creatures are listed signals, none decisive alone ([OPC guide](https://cdn.opc.gouv.qc.ca/media/documents/consommateur/sujet/publicite-pratique-illegale/EN_Guide_publicite_moins_de_13_ans_vf.pdf)) [2]. It plausibly covers third-party ads, our shop pop-ups and our own marketing [G]. So: adult-leaning art, no child voices or kid mascots, no ads or offers in child-style marketing. **A short opinion from a Québec lawyer is worth it.**
- Show full prices, honour the offer, no misleading timers or "was" prices [G].
- **French:** French must be available for software and websites offered in Québec ([McCarthy](https://www.mccarthy.ca/en/insights/blogs/consumer-markets-perspectives/french-language-requirements-bill-96-and-june-1-2025-common-misconceptions)) [2]; standard-form terms should be presented in French first [G].

### Loot boxes, if the no-random rule were ever dropped [2]
Belgium: paid loot boxes treated as gambling. Netherlands: unsettled. Brazil: banned for minors' games since March 2026. PEGI: 16 minimum for paid random items since June 2026. Korea: mandatory odds since March 2024. EU Digital Fairness Act, **proposed** 11 November 2026: no loot boxes or pay-to-win for under-18s, paid currency off by default for minors, real-money prices shown ([analysis](https://www.pinsentmasons.com/out-law/analysis/digital-fairness-act-proposal-puts-video-game-monetisation-models-in-focus)). The proposal matters for guild wars even without loot boxes.

### Taxes (Canadian individual in Québec): check with an accountant
- Google collects and remits GST/HST (and, per one blog, QST) on sales to Canadians if you have not given it your GST number ([Google](https://support.google.com/googleplay/android-developer/answer/138000?hl=en)) [2].
- Small-supplier threshold CA$30,000 [2]; whether ad and foreign sales count, ask [G].
- Play and AdMob payouts are likely business income: form T2125 federally [2] and its Québec equivalent [G], with QPP contributions on self-employed income ([Revenu Québec](https://www.revenuquebec.ca/en/citizens/income-tax-return/paying-a-balance-due-or-receiving-a-refund/paying-contributions-and-premiums/contributions-and-premiums-payable-by-a-self-employed-person-or-a-member-of-a-partnership/qpp-contribution-payable-by-a-self-employed-person-or-a-member-of-a-partnership/)) [2], possibly instalments.

### Blocks or changes to the design
1. Closed test of 12 people for 14 days before launch.
2. Child-appealing art risks Québec's ban and Google's Families rules.
3. Public seller address for a monetized individual account.
4. Ads break "no data": consent, privacy policy, impact assessment in release 1.
5. Chat adds moderation work; accounts add deletion duties.
6. Guild wars: no paid advantage.
7. No rewarded interstitials, no paid randomness.

## Unsure or not found
- No page opened; no [S] facts.
- No dated, reliable eCPM for Canada or France, nor a 2026 per-country Android table in dollars.
- No solid idle benchmark for opt-in, ads per DAU, ARPDAU or conversion; no study on ad-free pricing.
- Eatventure's ad-free offer and prices (listings and wiki disagree).
- Whether the 5-second closeability rule applies to AdMob rewarded ads.
- Exact Canadian Play fee under the 2026 changes.
- How the Québec ban applies to a mobile game: no case or guidance found.
- Seller address rule and its date (community source only).
- Australia's classification of simulated or paid randomness: not found.
- Festival dates are from memory.

## Sources
Linked inline above. Also: [AdMob consent](https://developers.google.com/admob/android/privacy/gdpr), [PEGI change](https://www.reedsmith.com/articles/pegi-launches-interactive-risk-categories-overhauls-age-ratings-for-loot-boxes-in-game-spending-and-communication-features/), [loot box overview](https://gamedev.net/news/7822-loot-box-state-of-play-2026-from-mere-disclosures-to-far-stricter-restrictions/), [monetization guide](https://moonetix.com/academy/monetization/monetize-idle-clicker-game).
