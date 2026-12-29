# Six looks for the game

Written 2026-12-25. Every look shows the same three screens with the same content: the kitchen in play, the pantry, and the banquet war between brigades. The pictures are studies drawn in code; the real game would be animated. Each file `lookN.html` in [looks/](looks/) opens in a browser and moves a little.

**Chosen by the owner (2026-12-27): look 2, deeper, starting as a plain ink ticket.** The game opens in ink on plain paper, each station unlocked tears the ticket to coloured, raised paper, and the finished kitchen is the deeper look 2. These are the two versions in [Look 2, taken further](#look-2-taken-further-2026-12-26), used together. The other looks stay below for comparison. The January trial on a real phone still checks that it is smooth.

**Recommendation of 2026-12-25: start with look 1 and let it turn into look 2.** The game opens as a black and white kitchen ticket. Each station you unlock turns into coloured paper, until the whole kitchen is a small paper theatre. The change of look *is* the reward, the way Universal Paperclips rewards you with new panels. Both looks use the same composition, so it is one set of drawings in two states. If you want a single look from the first second, choose **look 2**.

## Look 2, taken further (2026-12-26)

Made after the owner's notes of 2026-12-25: look 2 with more of a 3D effect, a more animated idle scene but not like look 5, and the change from a plain ticket to colour. The original look 2 below stays as it was, for comparison.

### Deeper and livelier
![Look 2, deeper](looks/look2-depth.png)

- **Depth:** every paper piece has a visible edge, casts a soft shadow on the layer behind it, and catches light from the top left. A warm stage light falls on the back wall and the floor darkens under the counter.
- **Motion** ([open the moving version](looks/look2-depth.html)): the back wall drifts slowly against the cooks, so the layers separate. The prep cook chops, the cook rocks while stirring, the pot rattles, the server lifts the plate, a covered plate slides from Cook to Serve, the diners shift on their feet, the Soup card rises and falls, the coin turns, and the Slowest flag flutters.
- **Since 2026-12-27, more of it:** the stations hand over, help and react to each other, and speed up a little as they improve ([a living kitchen](GAME-DESIGN.md#a-living-kitchen)). Each place of the tour has its own scenery in the same paper.
- **Not look 5:** the cooks stay paper puppets in a theatre, seen from the front. Nobody walks around a cutaway room, so the motion stays ours.
- **Cost on a phone:** in the game these shadows would be drawn into the pictures in advance, not computed live.

### From a plain ticket to colour
![Look 2, from ticket to colour](looks/look2-transition.png)

- The game starts as the same kitchen printed in ink on plain paper, with no colour and no depth.
- Each station unlocked tears the ticket, and the coloured, raised paper shows underneath. The [moving version](looks/look2-transition.html) sweeps the tear across and back.
- When the kitchen is complete, the whole screen is the deeper look 2. New rooms in later chapters can start as ink again.

How these were made: [build notes](looks/build/README.md).

## Comparison
Scores from 1 to 5, 5 best, judged by the main session from the pictures and [file 06](research/06-art-and-ui.md). Look 1 + 2 is the combination recommended on 2026-12-25; the owner's choice of 2026-12-27 is look 2 deeper with the ink start, scored before it existed.

| Look | Beauty in the store | Original | Easy to extend | Smooth on cheap phones | Clear on a small screen | Total /25 |
|---|---|---|---|---|---|---|
| **1 + 2. Ticket becomes paper** | 4 | 5 | 4 | 4 | 5 | **22** |
| 2. Paper cut-out | 4 | 4 | 4 | 4 | 5 | 21 |
| 1. Order ticket | 2 | 5 | 5 | 5 | 4 | 21 |
| 3. Night market | 5 | 3 | 4 | 4 | 4 | 20 |
| 6. Tin and label | 4 | 5 | 3 | 5 | 3 | 20 |
| 4. Stained cookbook | 5 | 3 | 3 | 4 | 3 | 18 |
| 5. Cutaway kitchen | 5 | 2 | 2 | 3 | 4 | 16 |

---

## 1. The order ticket
![Look 1](looks/look1.png)

- **Feel:** dry, funny, precise. A receipt that keeps printing.
- **In play:** ink drawings on thermal paper. Colour enters one station at a time. Upgrades print as new lines, big moments are stamped, a clean-out tears the ticket off.
- **Menus:** tickets hanging from the rail; the open one hangs lower. The strip at the bottom repeats them within reach of the thumb. When built, the top rail would only mark the section, to leave more room for the kitchen.
- **Sound:** printer, bell, stamp.
- **Strength:** cheapest to make, unlike anything in the store. **Weakness:** too plain for a store picture on its own.

## 2. Paper cut-out kitchen
![Look 2](looks/look2.png)

- **Feel:** warm, handmade, a small theatre.
- **In play:** jointed paper cooks move at the elbows, steam is strips of paper, a new station folds up like a pop-up book.
- **Menus:** five folded tabs at the bottom. Each menu is a sheet that slides over the kitchen, which stays visible and keeps working. Swipe down to close.
- **Sound:** paper, scissors, soft wood.
- **Strength:** charming, consistent, and simple shapes can be recombined into hundreds of dishes. **Weakness:** shadows must be prepared in advance to stay smooth.

## 3. Night market
![Look 3](looks/look3.png)

- **Feel:** a street after rain, lights, hunger at midnight.
- **In play:** each step is a stall with its own light; the queue of guests is the crowd in the street. Rush hour turns every sign on.
- **Menus:** the street itself. Swipe from place to place, or tap the neon map at the bottom.
- **Sound:** sizzle, rain, distant music.
- **Strength:** the most striking store pictures, comfortable at night. **Weakness:** other neon games exist; long reading is tiring on dark violet. Ideal as the August event even if not chosen.

## 4. The stained cookbook
![Look 4](looks/look4.png)

- **Feel:** a family book that has lived.
- **In play:** the kitchen is an illustration that moves on the page. New dishes are inked, then painted. Notes appear in the margins.
- **Menus:** index tabs on the right edge; pages turn; the ribbon marks the goal.
- **Sound:** page, pen, pot lid.
- **Strength:** tells stories, fits the lost cookbook pages. **Weakness:** the sideways tabs are harder to read, the page edge takes width away from the kitchen, and loose watercolour is slower to draw and animate than flat shapes.

## 5. The cutaway kitchen
![Look 5](looks/look5.png)

- **Feel:** a clear, bright model you want to look into.
- **In play:** tiny cooks walk real routes, food travels along the line, and you *see* where it blocks.
- **Menus:** zoom. Cold room, kitchen, restaurant, street, city. The rail at the bottom jumps between them.
- **Sound:** busy kitchen, small and close.
- **Strength:** the easiest to understand, and what fans of the genre expect. **Weakness:** the most drawing work, since every object needs its angle and every cook must walk; closest to existing games.

## 6. Tin and label
![Look 6](looks/look6.png)

- **Feel:** a 1950s grocery shelf, bold and graphic.
- **In play:** dishes are tins and jars; leveling up changes the label; milestones add a gold medal.
- **Menus:** a cabinet with five drawers at the bottom; a drawer slides up over the scene.
- **Sound:** tin, drawer, cash register.
- **Strength:** very recognisable, and collecting labels is a mechanic in itself. **Weakness:** cooks are less alive; a lot of lettering, in two languages.

---

## Rules for all looks
- Portrait, one thumb: what is tapped often is in the bottom third.
- Five sections at most, appearing one by one as they are earned.
- One popup at a time; offers stay quiet in the page.
- Freshness is always a shape, a colour and a word.
- Buttons at least 48 px high; text can be enlarged; "less movement" setting.
- The Android back button closes the menu, then returns to the kitchen, then leaves.
- Adults in the drawings: no child mascot (see the plan, section 6).
- French needs about 30% more room than English: no text baked into drawings, except in look 6, where labels come in both languages.

## What the drawings do not settle
- They are studies, not working screens: tapping, page turning, zooming and swiping are not built.
- Cooks are small in looks 1, 3 and 5. In the real game the kitchen must take more of the screen than here.
- In look 1 the station lines are thinner than the 48 px rule, and in look 6 a cook's hat hides the word "Cook". Both are to be corrected when built.
- Contrast was judged by eye, not measured. Fonts will be chosen and packed with the game.
- Look 6's lettering has no French accents yet.
- The January trial on a real phone decides. If the chosen look is not smooth or not charming there, the owner is asked what to do; look 3 is the suggestion to put to them (written 2026-12-25 for look 1 + 2).
