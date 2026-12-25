# Art direction, screen design and game feel

Read 2026-12-25 (UTC). **[S]** read on the page, **[2]** search summary, **[G]** my guess or inference. The session's network blocked direct page opening (Google Help, kenney.nl, quaternius.com, copyright.gov), so **nothing here is [S]**: check licences and store rules on the official page before shipping.

## The ten things that matter for our game
1. The art budget is the real limit: pick a look that **code can draw** (SVG, CSS, shaders), not one that needs painting or 3D modelling. [G]
2. Best fit: **a kitchen order ticket (receipt minimalism) that grows into a colourful paper cut-out kitchen**. The art change is the progression reward, in the spirit of Universal Paperclips. [G]
3. Flat vector/cut-out: a few dozen shapes, recoloured and recombined, give hundreds of items. Painted, clay and voxel-diorama looks do not scale that way. [G]
4. Free CC0 assets exist (Kenney, Quaternius), but using them unchanged makes the game look like many others. [G]
5. Use one source of style. Mixed packs look cheap. [G]
6. Portrait layout: numbers top, scene middle, **every frequent action in the bottom third**, targets of 48 dp or more. [2]
7. Unlock tabs one at a time, never more than one popup at once, at most 5 tabs. [G]
8. Game feel (press squash, number pops, a few particles, pitch-varied sounds, rare haptics) is cheap and matters more than detailed art. [G]
9. AI art: purely generated art is weakly or not protected by copyright, store assets made with AI must be declared on Play, and many players dislike visible AI art. [2]
10. French from day one: longer strings, number formats, and Quebec law requires a French version of game software where one exists. [2]

## 1. Ten visual directions

Baseline asset set for all estimates: about 40 food icons, 10 stations, 6 characters with 2–3 movements, 4 backgrounds, UI kit, app icon. **Hours are owner + Claude, and all are [G]**; treat them as ±50%. "Code art" = how well Claude can produce it as SVG/CSS/shader. Phone = smoothness on a cheap Android.

| # | Direction | Comparable successes | Hours | Code art | Cheap phone | Icon in the store |
|---|---|---|---|---|---|---|
| 1 | Flat vector, top-down | Idle Miner Tycoon-type cartoon tycoons [G] | 30–60 | Excellent | Excellent | Clean, but crowded field |
| 2 | Paper cut-out | Tearaway, Paper Mario, Don't Starve (not idle) [2] | 40–70 | Very good (layers + drop shadow + grain) | Very good if shadows are pre-drawn | Distinct among glossy icons |
| 3 | Receipt/terminal → colour | Universal Paperclips, A Dark Room (start as text) [2] | 25–50 (+ colour stage) | Excellent | Excellent | Very distinct: torn ticket |
| 4 | Hand-drawn recipe book | Cats & Soup (hand-drawn, pastel; 60 M downloads) [2] | 60–120 | Medium: wobbly lines yes, charm no | Very good | Warm, needs a good character |
| 5 | Pixel art | Kairosoft-style shop sims [G] | 50–100 (20–40 with one bought pack) | Weak to medium | Excellent | Common in idle |
| 6 | Low-poly isometric diorama | 3D restaurant/hotel tycoons [G] | 80–160 | Medium (assets come from packs) | Fair; pre-render to sprites | Looks like many Kenney-based games |
| 7 | Voxel | Crossy Road (not idle) [G]; no voxel cooking hit found [2] | 80–150 | Good for single objects (voxels as data) | Fair; pre-render | Fairly distinct |
| 8 | Clay | Clay Jam, mobile, 2012 [2] | 150+ | Poor | Good as sprites | Very distinct |
| 9 | Neon night market | Niche titles only, no clear breakout [2] | 40–80 | Excellent (glow, gradients) | Good; live blur is costly | Pops on white store page |
| 10 | Chunky sticker cartoon | Eatventure ("cute graphics" in reviews) [2] | 60–100 | Good for objects, weaker for characters | Excellent | Blends in with the leaders |

### Notes per direction (assets and licences)
- **1 Flat vector.** Kenney 2D/UI packs (CC0, free; "All-in-1" 60,000+ assets for US$19.95 on itch.io) [2]. game-icons.net (CC BY 3.0, credit required) [G].
- **2 Cut-out.** Draw it ourselves: SVG shapes, torn edges by path noise, one paper texture, offset shadow. Animation is rotating joints, which suits code. [G]
- **3 Receipt.** Only fonts and CSS: IBM Plex Mono or VT323 (Google Fonts) [G]. Risk: a text start loses players who expect a cooking picture; show one tiny drawing (a pan) and colour within the first 5 minutes. [G]
- **4 Recipe book.** Rough.js (MIT) gives sketchy strokes [G]. Fonts: Patrick Hand, Caveat, for titles only [G].
- **5 Pixel.** itch.io: Pixel Foods Pack, 234 icons, US$1+; Pixelicious Pantry, 60 sprites, US$2+; Pixel Food (Henry Software), CC0; Unity Store mega pack US$49.99 [2]. Check that a Unity Store licence allows use outside Unity [G].
- **6 Low-poly.** Kenney Food Kit: CC0, 200 files, glTF/FBX/OBJ [2]. Quaternius food packs: CC0 per OpenGameArt listings [2]. Synty POLYGON Shops (kitchen appliances): US$199.99, seen at US$99.99; own licence [2]. A script can render the models to fixed-angle sprites once, so the phone never runs 3D. [G]
- **7 Voxel.** Claude can write voxel models as data and render them to sprites; characters stay stiff but that reads as style. [G]
- **8 Clay.** Needs physical modelling, skilled 3D or AI images. Not recommended. [G]
- **9 Neon.** Dark background, one glow colour per station. Fake glow with pre-made gradient sprites. [G]
- **10 Sticker.** Thick outline, white border. Paid UI: "Restaurant Game UI" US$1.99+ CC0; "Idle Restaurant Game UI" about US$3 [2].

**Licences in short.** CC0: free, no credit. CC BY: credit required. CC BY-SA / GPL: avoid in a closed game. "Free for personal use": not usable. [2] OpenGameArt mixes all of these, so check each item. Google Fonts are usable commercially and embeddable, mostly under the SIL OFL [2]; check each font's licence file. Keep a `CREDITS` file from the first asset. [G]

**Performance.** A peer-reviewed web animation benchmark found WebGL fastest and most stable, and SVG/CSS animation increasingly CPU-unstable with many objects [2]. So: **draw in SVG, rasterise once to a texture atlas, animate sprites** (a PixiJS-style or engine renderer batches one atlas into very few draw calls) [2]. SVG/DOM is fine for menus and under about 50 moving things [G]. Test on a real 3–4 GB phone for 10 minutes (heat, memory) [G].

**Store icon.** 512×512 PNG, sRGB, under 1 MB; Play adds corners and shadow; no ranking or promo text [2]. One big subject (a pan, a ticket with a flame, one cook), strong outline, test at 48 px and use Play's store listing experiments. [G]

## 2. The portrait screen

What top idle games commonly do (**[G]** from genre knowledge; no design source for Eatventure's layout was found):

```
┌───────────────────────────┐ status bar (safe area)
│ 💰 12.4K   ⭐ 35   💎 20  ⚙ │ currency bar, read-only  ~8%
│ goal: serve 50 soups ▓▓░  │ one current objective
│                           │
│        KITCHEN SCENE      │ ~50%: tap station, side buttons
│                      [🎁] │   for timed offers, right edge
├───────────────────────────┤
│ x1 x10 MAX                │ upgrade sheet ~30%,
│ Stove  Lv 12    [ 450 💰 ] │ scrolls, draggable taller
├───────────────────────────┤
│ Kitchen Menu Staff Shop ● │ bottom tabs ~8%
└───────────────────────────┘ gesture inset
```

- **One hand:** bottom centre is comfortable, top corners are hard to reach [2]. Nothing frequent above mid-screen. Buttons stay above the Android gesture bar [2].
- **Currency bar:** at most 3 currencies; each new one appears when first earned. Compact numbers, fixed-width digits so they don't jitter. [G]
- **Upgrade rows:** icon, level, gain ("+12/s"), price on the button; greyed when unaffordable with a fill bar. x1/x10/MAX is a common pattern [2]; hold to repeat. Milestones (10, 25, 50, 100) doubling output give rows a visible goal [2].
- **Badges:** a dot only when something can be claimed or newly unlocked; no badge for "shop has items"; clears on visit. [G]
- **Popups:** a queue, one at a time; only offline earnings at launch, with "Collect" (large) and "Watch ad ×2" (optional, clearly labelled, never pre-selected). Offers live in a side button, not a popup. A design guideline suggests at most one feature notification per session [2].
- **Progressive unlocking:** hide locked systems or show one "next unlock" hint; long grey lists overwhelm [2]. First purchase within 60 s, first automation within about 3 min (practitioner advice) [2].

| Navigation pattern | Good | Bad | Use for |
|---|---|---|---|
| Bottom tabs | Thumb reach, always visible | 5 max, costs height | Main areas |
| Bottom sheet over the scene | Keeps the kitchen visible | Small lists, drag conflicts | Upgrades, station detail |
| Side floating buttons | Room for events | Clutter magnet | 2–3 timed things |
| Full-screen page | Space, focus | Loses the scene | Prestige, collection, settings |
| Swipe between rooms | Feels like a place | Hidden; clashes with Android back | Later locations, with arrows too |
| Hub map | Theme, growth visible | Extra taps, art cost | Late game |
| Top-left hamburger | Saves space | Worst reach, hides features | Avoid |

Android **back** must close the sheet, then popup, then go to the kitchen, then exit. [G]

## 3. Cheap game feel

All numbers are starting values [G]; "juice" (flash, shake, particles, floating text, sound) is a well-known technique that only helps a loop that already works [2].

- **Squash and stretch:** on press scale to (1.08, 0.90), overshoot (0.96, 1.05), settle; about 150 ms. Dish pops in at 0 → 1.15 → 1.
- **Number pops:** rise 40 px and fade over 700 ms; pool of 20; merge rapid taps into one growing number; larger and another shape for criticals.
- **Particles:** 6–12 per burst, under 0.5 s, cap about 150 on screen: steam, flour, coin arcs flying into the currency bar (which bumps).
- **Big moments:** short shake, flash and confetti only on unlocks and prestige. No full-screen flashing.
- **Idle life:** bobbing cooks, bubbling pots, offset in time.
- **Haptics:** prefer Android's predefined constants (tick, click); less is more; avoid long legacy vibrations; design with sound and visuals together [2]. Buzz on purchases and milestones, not every tap; off switch. In a web wrapper `navigator.vibrate` is cruder than a native haptics plugin [G].
- **Sound:** 10–15 effects (tap, sizzle, chop, coin, bell, unlock); pitch varied ±5%, rising on combos, limit repeats; separate music and sound switches; never interrupt the player's own music; silent in background.
- **Sources:** Kenney audio packs, CC0 [2]. Freesound, per-file licence, filter to CC0 and skip NC [2]. Sonniss GDC bundles, royalty-free [2]. Pixabay, own licence, no credit [2]. Incompetech, CC BY 4.0, credit required [2]. Music: CC0 packs by Dylann Taylor on itch.io [2]; cooking-themed paid loops such as "Café Manouche" [2] (price not read). Claude can also synthesize blips in code (WebAudio/jsfxr style) [G].

## 4. AI-generated art

**Google Play (as summarised, verify).**
- The AI-Generated Content policy targets apps that generate content for users (chatbots, image generators); such apps need in-app flagging of offensive output [2]. A game shipping fixed art, generating nothing at run time, should not be in that group [G].
- Store listing and promotional images and videos made with AI must be **self-declared per asset**; declared assets are labelled as AI on Play [2] ([help page](https://support.google.com/googleplay/android-developer/answer/17262077)).
- No rule found requiring disclosure of AI art *inside* a game [2].
- Claude-written SVG is also generative AI output. Whether it, or screenshots of it, must be declared is unclear; the cautious choice is to declare. [G]

**Players.** Quantic Foundry: about 63% of respondents (summary cites 1.75 M gamers, a figure to verify) very negative; BCG 2025 (2,972): about 10% dislike AI art and animation; the questions differ, so not comparable [2]. GDC 2026: 52% of developers see a negative effect [2]. Backlash targets visible art, voices and story [2]. For us: avoid "AI-painterly" images, keep one hand-directed style, say honestly in credits how art was made. [G]

**Copyright.** US Copyright Office Part 2 (January 2025): prompts alone do not make an author; human selection, arrangement and modification can be protected [2] ([report](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf)). Supreme Court declined *Thaler v. Perlmutter* on 2 March 2026, leaving human authorship required [2]. Canada: no settled rule found; 2023 consultation and an April 2026 committee report [2]. Practically, others might legally copy purely generated images; the name, code and overall arrangement are better protected. Keep prompts, edits and versions as evidence. [G]

**Consistency limits.** Keeping one character the same across poses is still the hardest problem; reference images and custom-trained models help but do not lock design [2]. For image generators, expect sprite animation and matching icon sets to need heavy manual clean-up [G]. Code art avoids this: a shared palette, outline width and parts library (eyes, hats, pans) keep it consistent by construction, at the price of simpler shapes [G].

## 5. Accessibility and languages
- Touch targets ≥48×48 dp, about 8 dp apart [2].
- Text contrast ≥4.5:1, large text ≥3:1 [2]. Body 16 sp, never under 12 sp [G]. Offer a text-size setting and respect the system's (Android goes up to 200% on recent versions [G]); test layouts at 130% and 200%. A canvas-drawn UI does not do this by itself, one reason to keep menus in real UI widgets or DOM [G].
- Never use colour alone [2]: affordable = colour **and** icon or fill; rarity = shape **and** colour. Avoid red/green pairs; test in Android's colour-correction simulation. About 8% of men have a colour vision deficiency [G].
- Settings: reduce motion (no shake, fewer particles), haptics, sound, music. Playable with sound off and without fast tapping (hold to repeat). [G]
- **French:** the Charter of the French Language, s. 52.1, covers software including game software: a French version must be available unless none exists [2] ([official text](https://www.legisquebec.gouv.qc.ca/en/document/cs/c-11)). Ship EN + FR together, store listing included.
- Allow 30% longer French strings, let buttons wrap, no text baked into images [G]. Use locale formatting ("1,2 M", space before units); French *milliard/billion* differ from English billion/trillion, so beyond millions use neutral suffixes (aa, ab…) or scientific notation, explained once [G]. Check fonts for é è ê ç œ and « » [G].
- Easy-reading font: Atkinson Hyperlegible as an option; Fredoka or Baloo 2 for headings (verify each licence) [G].

## 6. Ranking
Scores 1–5, 5 = best (for cost, 5 = cheapest). All [G]. Total = appeal×2 + cost×2 + originality, because one person must finish it.

| Rank | Direction | Appeal | Cost | Originality | Total |
|---|---|---|---|---|---|
| 1 | Receipt → paper cut-out kitchen (3+2) | 4 | 4 | 5 | 21 |
| 2 | Paper cut-out (2) | 4 | 4 | 4 | 20 |
| 3 | Flat vector (1) | 3 | 5 | 2 | 18 |
| 3 | Receipt/terminal only (3) | 2 | 5 | 4 | 18 |
| 3 | Neon night market (9) | 4 | 4 | 2 | 18 |
| 6 | Chunky sticker (10) | 5 | 3 | 1 | 17 |
| 7 | Hand-drawn recipe book (4) | 5 | 2 | 3 | 17 |
| 8 | Pixel art (5) | 3 | 4 | 2 | 16 |
| 9 | Clay (8) | 5 | 1 | 4 | 16 |
| 10 | Voxel (7) | 3 | 2 | 3 | 13 |
| 11 | Low-poly diorama (6) | 4 | 2 | 1 | 13 |

(Row 1 is the hybrid, so there are 11 rows for 10 directions. Ties are ordered by judgement.)

**Suggested test before committing [G]:** in 1–2 days, mock one screen each of rank 1, neon and sticker with the same content, view them on the owner's phone, and show the three icons at small size to a few people.

## Unsure or not found
- No official page was opened directly (network block): all facts are [2] at best.
- No reliable source on Eatventure's, Steelborn's or other leaders' screen layouts; section 2 needs a hands-on look at 3–4 games on a phone.
- Production hours, scores and most success-to-style pairings are estimates.
- Whether in-game or code-written AI art must be declared on Play; effective dates of current AI rules.
- Whether Canada protects AI-assisted art; the Quantic Foundry sample size.
- Licences of Quaternius's specific packs, Sonniss, Pixabay, individual fonts, Rough.js.
- No benchmark for SVG vs sprites on low-end Android specifically.
- The engine or framework choice (web wrapper vs native engine) changes haptics, text scaling and performance; decide it with the tech-stack research.

## Sources
- Play: [AI-Generated Content policy](https://support.google.com/googleplay/android-developer/answer/14094294) · [Declaring AI content](https://support.google.com/googleplay/android-developer/answer/17262077) · [Developer Program Policy](https://support.google.com/googleplay/android-developer/answer/18977446) · [Icon spec](https://developer.android.com/distribute/google-play/resources/icon-design-specifications)
- Copyright: [USCO Part 2](https://www.copyright.gov/ai/Copyright-and-Artificial-Intelligence-Part-2-Copyrightability-Report.pdf) · [Thaler denial](https://www.mayerbrown.com/en/insights/publications/2026/03/supreme-court-denies-review-in-ai-authorship-case) · [Canada consultation](https://ised-isde.canada.ca/site/strategic-policy-sector/en/node/460)
- Players: [Gamers and AI](https://thegamereviewer.medium.com/do-gamers-really-hate-ai-it-depends-on-where-developers-use-it-2549aa4570e7) · [Gameslop backlash](https://technologytodaynews.com/gaming-entertainment/generative-ai-gameslop-2026) · [Consistency](https://mobidictum.com/how-fix-ai-art-keep-changing-your-characters/)
- Assets: [Kenney Food Kit](https://kenney.nl/assets/food-kit) · [Kenney on itch.io](https://kenney-assets.itch.io/food-kit) · [Quaternius CC0 list](https://opengameart.org/content/all-cc0-uploader-quaternius) · [Synty Shops](https://syntystore.com/products/polygon-shops-pack) · [Pixel Foods Pack](https://vuvuu-inc.itch.io/pixel-foods-pack) · [Pixelicious Pantry](https://xstrax69.itch.io/pixelicious-pantry-a-food-pixel-art-asset-pack) · [Restaurant Game UI](https://nielisson.itch.io/restaurant-ui) · [Idle Restaurant UI](https://thundermarkk.itch.io/idle-restaurant-game-ui) · [Google Fonts FAQ](https://developers.google.com/fonts/faq) · [OpenGameArt FAQ](https://opengameart.org/content/faq)
- Games: [Cats & Soup 60 M](https://www.pocketgamer.com/cats-soup/60m-downloads/) · [Universal Paperclips](https://gamesbeat.com/?p=147159) · [A Dark Room interface](https://informit.com/articles/article.aspx?p=2228802) · [Clay Jam](https://en.wikipedia.org/wiki/Clay_Jam) · [Tearaway](https://en.wikipedia.org/wiki/Tearaway_(video_game))
- UI and feel: [Thumb zones](https://h-idris.com/blog/mobile-game-ui-design.html) · [Progressive disclosure](https://github.com/Randroids-Dojo/GoDig/blob/main/Docs/research/progressive-disclosure-ux.md) · [Juice](https://www.gameanalytics.com/blog/squeezing-more-juice-out-of-your-game-design) · [Haptics](https://developer.android.com/develop/ui/views/haptics/haptics-principles) · [Sound guide](https://app.cinevva.com/guides/free-sound-effects-music)
- Performance and access: [Web animation benchmark](https://pmc.ncbi.nlm.nih.gov/articles/PMC12843483/) · [Touch targets](https://support.google.com/accessibility/android/answer/7101858) · [Contrast guidance](https://unity.com/blog/video-game-accessibility-basics) · [Game Accessibility Guidelines](https://gameaccessibilityguidelines.com/) · [French Charter](https://www.legisquebec.gouv.qc.ca/en/document/cs/c-11)
